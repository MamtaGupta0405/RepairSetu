import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useNavigate, useParams } from "react-router-dom";

import { createBookingThunk } from "../../../Store/Booking/UserBooking/UserBookingApi";

import { GetNearbyMechanicDetailsThunk } from "../../../Store/Mechanic/MechanicApi";

import toast from "react-hot-toast";

import {
  ArrowLeft,
  Wrench,
  MapPin,
  LocateFixed,
  Loader2,
  IndianRupee,
  Home,
  Building2,
  CheckCircle2,
  ChevronRight,
  User,
  ClipboardList,
} from "lucide-react";

// ======================================
// INITIAL FORM
// ======================================

const initialForm = {
  service: "",
  description: "",
  userOffer: "",
  addressType: "Home",
  addressLine: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
};

// ======================================
// REQUIRED FIELD
// ======================================

const Required = () => <span className="ml-1 text-red-500">*</span>;

// ======================================
// FIELD LABEL
// ======================================

const FieldLabel = ({ children, required = false }) => (
  <label className="mb-2 block text-sm font-semibold text-slate-700">
    {children}
    {required && <Required />}
  </label>
);

// ======================================
// FORMAT MECHANIC SERVICE CHARGES
// ======================================

const formatMechanicCharges = (charges) => {
  if (charges == null || charges === "") {
    return "Price on request";
  }

  if (typeof charges === "number") {
    return `₹${charges.toLocaleString("en-IN")}`;
  }

  if (typeof charges === "string") {
    return charges;
  }

  if (Array.isArray(charges)) {
    if (charges.length === 0) {
      return "Price on request";
    }

    return charges
      .map((item) => {
        if (typeof item === "string") {
          return item;
        }

        const service = item.service || item.name || "Service";

        const price = item.price ?? item.amount ?? item.charges;

        return price != null
          ? `${service}: ₹${Number(price).toLocaleString("en-IN")}`
          : service;
      })
      .join(" • ");
  }

  if (typeof charges === "object") {
    return (
      Object.entries(charges)
        .map(([name, price]) => {
          if (price == null) {
            return null;
          }

          return `${name}: ₹${Number(price).toLocaleString("en-IN")}`;
        })
        .filter(Boolean)
        .join(" • ") || "Price on request"
    );
  }

  return "Price on request";
};

// ======================================
// VALIDATE GEOJSON LOCATION
// ======================================

const isValidLocation = (location) => {
  if (!location || location.type !== "Point") {
    return false;
  }

  const coordinates = location.coordinates;

  if (!Array.isArray(coordinates) || coordinates.length !== 2) {
    return false;
  }

  const [longitude, latitude] = coordinates;

  return (
    Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    longitude >= -180 &&
    longitude <= 180 &&
    latitude >= -90 &&
    latitude <= 90
  );
};

// ======================================
// BOOKING SERVICE COMPONENT
// ======================================

export const BookingService = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { mechanic_id } = useParams();

  // REDUX DATA

  const { mechanicDetails, detailsLoading } = useSelector(
    (state) => state.mechanicReducer,
  );

  const { isAuthorized } = useSelector((state) => state.userReducer);

  const { actionLoading } = useSelector((state) => state.UserBookingReducer);

  // LOCAL STATE

  const [formData, setFormData] = useState(initialForm);

  const [coordinates, setCoordinates] = useState(null);

  const [locationLoading, setLocationLoading] = useState(false);

  // ======================================
  // GET MECHANIC DETAILS
  // ======================================

  useEffect(() => {
    if (mechanic_id) {
      dispatch(GetNearbyMechanicDetailsThunk(mechanic_id));
    }
  }, [dispatch, mechanic_id]);

  // ======================================
  // MECHANIC DATA
  // ======================================

  const mechanicUser = mechanicDetails?.user || {};

  const mechanicName =
    mechanicUser?.name ||
    mechanicDetails?.name ||
    mechanicDetails?.shopName ||
    "Selected Mechanic";

  const mechanicPhoto =
    mechanicUser?.profilePhoto || mechanicDetails?.profilePhoto;

  const mechanicShop = mechanicDetails?.shopName || "Repair Professional";

  const mechanicCharges = formatMechanicCharges(
    mechanicDetails?.serviceCharges,
  );

  const mechanicAddress =
    mechanicDetails?.address || mechanicDetails?.mechanicAddress || {};

  const mechanicAddressText = [
    mechanicAddress?.addressLine,
    mechanicAddress?.landmark,
    mechanicAddress?.city,
    mechanicAddress?.state,
    mechanicAddress?.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  // ======================================
  // AUTHORIZATION
  // ======================================

  if (!isAuthorized) {
    return <Navigate to="/login" replace />;
  }

  // ======================================
  // INPUT CHANGE
  // ======================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Address change hone par old coordinates invalid ho sakte hain.

    if (
      ["addressLine", "landmark", "city", "state", "pincode"].includes(name)
    ) {
      setCoordinates(null);
    }
  };

  // ======================================
  // GEOCODING HELPER
  // ======================================

  const searchAddressCoordinates = async (query) => {
    const params = new URLSearchParams({
      format: "jsonv2",
      limit: "1",
      countrycodes: "in",
      addressdetails: "1",
      q: query,
    });

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?${params.toString()}`,
      {
        headers: {
          Accept: "application/json",
        },
      },
    );

    if (!response.ok) {
      throw new Error(`Location service error: ${response.status}`);
    }

    const results = await response.json();

    if (!Array.isArray(results) || results.length === 0) {
      return null;
    }

    const latitude = Number(results[0].lat);

    const longitude = Number(results[0].lon);

    const location = {
      type: "Point",
      coordinates: [longitude, latitude],
    };

    if (!isValidLocation(location)) {
      return null;
    }

    return location;
  };

  // ======================================
  // GET COORDINATES FROM MANUAL ADDRESS
  // ======================================

  const getCoordinatesFromAddress = async () => {
    const fullAddress = [
      formData.addressLine,
      formData.landmark,
      formData.city,
      formData.state,
      formData.pincode,
      "India",
    ]
      .filter(Boolean)
      .join(", ");

    // First try full address.
    // Second try pincode area.
    // Third try city and state.

    const searchQueries = [
      fullAddress,

      `${formData.pincode}, ${formData.city}, ${formData.state}, India`,

      `${formData.city}, ${formData.state}, India`,
    ];

    let serviceError = null;

    for (let i = 0; i < searchQueries.length; i++) {
      try {
        const location = await searchAddressCoordinates(searchQueries[i]);

        if (location) {
          return location;
        }
      } catch (error) {
        console.error(`Geocoding attempt ${i + 1} failed:`, error);

        serviceError = error;

        // If service itself is unavailable, do not keep retrying.

        break;
      }

      // Public Nominatim service rate limiting.

      if (i < searchQueries.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 1100));
      }
    }

    if (serviceError) {
      throw new Error(
        "Address location service is temporarily unavailable. Please try again.",
      );
    }

    throw new Error(
      "Location not found. Please check your pincode, city and state.",
    );
  };

  // ======================================
  // GET CURRENT LOCATION
  // ======================================

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    if (locationLoading || actionLoading) {
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const latitude = position.coords.latitude;

          const longitude = position.coords.longitude;

          const location = {
            type: "Point",
            coordinates: [longitude, latitude],
          };

          if (!isValidLocation(location)) {
            throw new Error("Invalid GPS coordinates");
          }

          setCoordinates(location);

          // Reverse geocoding

          const params = new URLSearchParams({
            format: "jsonv2",
            lat: String(latitude),
            lon: String(longitude),
            addressdetails: "1",
          });

          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?${params.toString()}`,
            {
              headers: {
                Accept: "application/json",
              },
            },
          );

          if (!response.ok) {
            throw new Error("Address lookup failed");
          }

          const result = await response.json();

          const address = result.address || {};

          setFormData((prev) => ({
            ...prev,

            addressLine:
              [address.house_number, address.road, address.building]
                .filter(Boolean)
                .join(", ") || prev.addressLine,

            landmark: address.neighbourhood || address.suburb || prev.landmark,

            city:
              address.city ||
              address.town ||
              address.village ||
              address.suburb ||
              prev.city,

            state: address.state || prev.state,

            pincode: address.postcode || prev.pincode,
          }));

          toast.success("Location and address filled successfully!");
        } catch (error) {
          console.error("Location address error:", error);

          // GPS coordinates are already captured.
          // User can manually complete address fields.

          toast.error(
            "Location captured, but address lookup failed. Please complete your address manually.",
          );
        } finally {
          setLocationLoading(false);
        }
      },

      (error) => {
        setLocationLoading(false);

        if (error.code === error.PERMISSION_DENIED) {
          toast.error("Please allow location permission");
        } else if (error.code === error.TIMEOUT) {
          toast.error("Location request timed out. Try again.");
        } else {
          toast.error("Unable to fetch your location");
        }
      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  };

  // ======================================
  // CREATE BOOKING
  // ======================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (actionLoading || locationLoading) {
      return;
    }

    // MECHANIC ID VALIDATION

    if (!mechanic_id) {
      toast.error("Mechanic ID is missing");
      return;
    }

    // ADDRESS VALIDATION

    if (!formData.addressLine.trim()) {
      toast.error("Please enter your full address");
      return;
    }

    if (!formData.city.trim()) {
      toast.error("Please enter your city");
      return;
    }

    if (!formData.state.trim()) {
      toast.error("Please enter your state");
      return;
    }

    if (!/^\d{6}$/.test(formData.pincode.trim())) {
      toast.error("Please enter a valid 6-digit pincode");
      return;
    }

    if (!["Home", "Office", "Other"].includes(formData.addressType)) {
      toast.error("Please select a valid address type");
      return;
    }

    // SERVICE VALIDATION

    if (!formData.service) {
      toast.error("Please select a service");
      return;
    }

    // DESCRIPTION VALIDATION

    if (formData.description.trim().length < 10) {
      toast.error("Description must be at least 10 characters");
      return;
    }

    if (formData.description.trim().length > 1000) {
      toast.error("Description cannot exceed 1000 characters");
      return;
    }

    // OFFER VALIDATION

    const offer = Number(formData.userOffer);

    if (!formData.userOffer || !Number.isFinite(offer) || offer < 1) {
      toast.error("Please enter a valid offer amount");
      return;
    }

    try {
      let serviceLocation = coordinates;

      // ======================================
      // MANUAL ADDRESS GEOCODING
      // ======================================

      if (!serviceLocation) {
        setLocationLoading(true);

        toast.loading("Finding your address location...", {
          id: "address-location",
        });

        serviceLocation = await getCoordinatesFromAddress();

        setCoordinates(serviceLocation);

        toast.success("Address location found!", {
          id: "address-location",
        });
      }

      // ======================================
      // FINAL LOCATION VALIDATION
      // ======================================

      if (!isValidLocation(serviceLocation)) {
        throw new Error("Invalid location coordinates. Please try again.");
      }

      const [longitude, latitude] = serviceLocation.coordinates;

      // ======================================
      // BOOKING PAYLOAD
      // ======================================

      const bookingData = {
        mechanicId: mechanic_id,

        service: formData.service.trim(),

        description: formData.description.trim(),

        userOffer: offer,

        userAddress: {
          addressType: formData.addressType,

          addressLine: formData.addressLine.trim(),

          landmark: formData.landmark.trim(),

          city: formData.city.trim(),

          state: formData.state.trim(),

          pincode: formData.pincode.trim(),

          location: {
            type: "Point",
            coordinates: [longitude, latitude],
          },
        },
      };

      console.log("Booking Payload:", bookingData);

      // ======================================
      // DISPATCH BOOKING THUNK
      // ======================================

      const response = await dispatch(createBookingThunk(bookingData)).unwrap();

      toast.success(response?.message || "Booking created successfully!");

      // RESET FORM

      setFormData(initialForm);

      setCoordinates(null);

      // NAVIGATE

      navigate("/my-bookings");
    } catch (error) {
      console.error("Booking creation error:", error);

      let errorMessage = "Booking creation failed!";

      if (typeof error === "string") {
        errorMessage = error;
      } else if (error?.message) {
        errorMessage = error.message;
      } else if (error?.data?.message) {
        errorMessage = error.data.message;
      } else if (error?.payload?.message) {
        errorMessage = error.payload.message;
      }

      toast.error(errorMessage);
    } finally {
      setLocationLoading(false);

      toast.dismiss("address-location");
    }
  };

  // ======================================
  // INPUT STYLES
  // ======================================

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  const selectClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  // ======================================
  // UI
  // ======================================

  return (
    <div className="min-h-screen bg-slate-50 pb-10">
      {/* HEADER */}

      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back
          </button>

          <span className="text-sm font-extrabold tracking-wide text-blue-600">
            FIXNEAR
          </span>
        </div>
      </div>

      {/* MAIN */}

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* PAGE TITLE */}

        <div className="mb-6">
          <p className="text-xs font-bold tracking-widest text-blue-600">
            FIXNEAR / BOOKING
          </p>

          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Book Repair Service
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Enter your repair details and service location.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
            {/* LEFT FORM */}

            <div className="space-y-5 lg:col-span-2">
              {/* SERVICE DETAILS */}

              <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <ClipboardList size={19} />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold text-slate-800">
                      Service Details
                    </h2>

                    <p className="text-xs text-slate-400">
                      Tell us about your repair
                    </p>
                  </div>
                </div>

                <div className="space-y-4 p-5">
                  <div>
                    <FieldLabel required>Select Service</FieldLabel>

                    <select
                      name="service"
                      value={formData.service}
                      onChange={handleChange}
                      required
                      className={selectClass}
                    >
                      <option value="">Choose service</option>

                      <option value="Refrigerator">Refrigerator</option>

                      <option value="Washing Machine">Washing Machine</option>

                      <option value="AC">Air Conditioner</option>

                      <option value="TV">Television</option>

                      <option value="Microwave">Microwave</option>

                      <option value="Water Purifier">Water Purifier</option>

                      <option value="Electrician">Electrician</option>

                      <option value="Other Electronics">
                        Other Electronics
                      </option>
                    </select>
                  </div>

                  <div>
                    <FieldLabel required>Describe Your Problem</FieldLabel>

                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      required
                      minLength={10}
                      maxLength={1000}
                      rows={4}
                      placeholder="Describe your repair problem..."
                      className={`${inputClass} resize-none`}
                    />

                    <div className="mt-1 flex justify-between text-xs text-slate-400">
                      <span>Minimum 10 characters</span>

                      <span>{formData.description.length}/1000</span>
                    </div>
                  </div>

                  <div>
                    <FieldLabel required>Your Initial Offer</FieldLabel>

                    <div className="relative">
                      <IndianRupee
                        size={17}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="number"
                        name="userOffer"
                        value={formData.userOffer}
                        onChange={handleChange}
                        min="1"
                        step="1"
                        required
                        placeholder="Enter amount"
                        className={`${inputClass} pl-10`}
                      />
                    </div>

                    <p className="mt-1.5 text-xs text-slate-400">
                      Mechanic can review your offer and send a quotation.
                    </p>
                  </div>
                </div>
              </section>

              {/* LOCATION */}

              <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                    <MapPin size={19} />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold text-slate-800">
                      Service Location
                    </h2>

                    <p className="text-xs text-slate-400">
                      Where should the mechanic visit?
                    </p>
                  </div>
                </div>

                <div className="space-y-5 p-5">
                  {/* GPS */}

                  <div className="flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-blue-600">
                        <LocateFixed size={20} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Current Location
                          <Required />
                        </p>

                        <p className="text-xs text-slate-500">
                          Automatically detect your address
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={getCurrentLocation}
                      disabled={locationLoading || actionLoading}
                      className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                    >
                      {locationLoading ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <LocateFixed size={15} />
                      )}

                      {locationLoading ? "Fetching..." : "Detect Location"}
                    </button>

                    {coordinates && (
                      <p className="w-full text-xs font-medium text-green-700 sm:basis-full">
                        <CheckCircle2 size={14} className="mr-1 inline" />
                        Location coordinates captured successfully
                      </p>
                    )}
                  </div>

                  <p className="text-center text-xs font-medium text-slate-400">
                    OR ENTER YOUR ADDRESS MANUALLY
                  </p>

                  {/* ADDRESS TYPE */}

                  <div>
                    <FieldLabel required>Address Type</FieldLabel>

                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { value: "Home", icon: Home },
                        { value: "Office", icon: Building2 },
                        { value: "Other", icon: MapPin },
                      ].map(({ value, icon: Icon }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              addressType: value,
                            }))
                          }
                          className={`flex items-center justify-center gap-2 rounded-xl border px-2 py-3 text-sm font-semibold transition ${
                            formData.addressType === value
                              ? "border-blue-500 bg-blue-50 text-blue-700"
                              : "border-slate-200 text-slate-500 hover:border-blue-300"
                          }`}
                        >
                          <Icon size={17} />
                          {value}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* ADDRESS INPUTS */}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <FieldLabel required>Flat / Building / Street</FieldLabel>

                      <input
                        type="text"
                        name="addressLine"
                        value={formData.addressLine}
                        onChange={handleChange}
                        required
                        placeholder="Enter your full address"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <FieldLabel>Landmark</FieldLabel>

                      <input
                        type="text"
                        name="landmark"
                        value={formData.landmark}
                        onChange={handleChange}
                        placeholder="Nearby landmark"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <FieldLabel required>City</FieldLabel>

                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        required
                        placeholder="Enter city"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <FieldLabel required>State</FieldLabel>

                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
                        required
                        placeholder="Enter state"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <FieldLabel required>Pincode</FieldLabel>

                      <input
                        type="text"
                        name="pincode"
                        value={formData.pincode}
                        onChange={handleChange}
                        required
                        maxLength={6}
                        pattern="[0-9]{6}"
                        placeholder="6-digit pincode"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* RIGHT SIDEBAR */}

            <aside className="space-y-4 lg:sticky lg:top-5">
              {/* MECHANIC CARD */}

              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Selected Mechanic
                </p>

                {detailsLoading ? (
                  <div className="flex items-center gap-2 py-3 text-sm text-slate-400">
                    <Loader2 size={17} className="animate-spin" />
                    Loading mechanic details...
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      {mechanicPhoto ? (
                        <img
                          src={mechanicPhoto}
                          alt={mechanicName}
                          className="h-12 w-12 shrink-0 rounded-xl border border-slate-100 object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <User size={23} />
                        </div>
                      )}

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-800">
                          {mechanicName}
                        </h3>

                        <p className="mt-1 truncate text-xs text-slate-500">
                          {mechanicShop}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <p className="text-xs text-slate-400">Service Charges</p>

                      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                        {mechanicCharges}
                      </p>
                    </div>

                    {mechanicAddressText && (
                      <div className="mt-3 flex items-start gap-2 border-t border-slate-100 pt-3">
                        <MapPin
                          size={15}
                          className="mt-0.5 shrink-0 text-blue-500"
                        />

                        <p className="text-xs leading-5 text-slate-500">
                          {mechanicAddressText}
                        </p>
                      </div>
                    )}
                  </>
                )}
              </section>

              {/* BOOKING SUMMARY */}

              <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-4 py-4">
                  <h2 className="text-sm font-bold text-slate-800">
                    Booking Summary
                  </h2>

                  <p className="mt-1 text-xs text-slate-400">
                    Review your service request
                  </p>
                </div>

                <div className="space-y-4 p-4">
                  {/* SERVICE */}

                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                      <Wrench size={17} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">Selected Service</p>

                      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                        {formData.service || "Not selected"}
                      </p>
                    </div>
                  </div>

                  {/* OFFER */}

                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-green-50 p-2.5 text-green-600">
                      <IndianRupee size={17} />
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">
                        Your Initial Offer
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {formData.userOffer
                          ? `₹${Number(formData.userOffer).toLocaleString("en-IN")}`
                          : "Not entered"}
                      </p>
                    </div>
                  </div>

                  {/* LOCATION */}

                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-purple-50 p-2.5 text-purple-600">
                      <MapPin size={17} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">Service Location</p>

                      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                        {formData.city || "Not selected"}
                      </p>
                    </div>
                  </div>

                  {/* CONFIRM BOOKING */}

                  <div className="border-t border-slate-100 pt-4">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-500">
                        Initial Offer
                      </span>

                      <span className="text-xl font-extrabold text-slate-900">
                        ₹
                        {formData.userOffer
                          ? Number(formData.userOffer).toLocaleString("en-IN")
                          : "0"}
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={actionLoading || locationLoading}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {actionLoading || locationLoading ? (
                        <>
                          <Loader2 size={17} className="animate-spin" />

                          {locationLoading
                            ? "Finding Location..."
                            : "Creating Booking..."}
                        </>
                      ) : (
                        <>
                          Confirm Booking
                          <ChevronRight size={18} />
                        </>
                      )}
                    </button>

                    <p className="mt-3 text-center text-xs leading-5 text-slate-400">
                      No payment is collected through this booking request.
                    </p>
                  </div>
                </div>
              </section>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingService;
