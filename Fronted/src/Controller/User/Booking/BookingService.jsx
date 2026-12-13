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
  ShieldCheck,
  Sparkles,
  Navigation,
} from "lucide-react";

// ======================================
// CONSTANTS & INITIAL FORM
// ======================================

const SERVICE_OPTIONS = [
  { value: "Refrigerator", label: "Refrigerator" },
  { value: "Washing Machine", label: "Washing Machine" },
  { value: "AC", label: "Air Conditioner" },
  { value: "TV", label: "Television" },
  { value: "Microwave", label: "Microwave" },
  { value: "Water Purifier", label: "Water Purifier" },
  { value: "Electrician", label: "Electrician" },
  { value: "Other Electronics", label: "Other Electronics" },
];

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
// REQUIRED FIELD & LABEL
// ======================================

const Required = () => <span className="ml-1 text-red-500">*</span>;

const FieldLabel = ({ children, required = false }) => (
  <label className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-slate-700">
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

  const { mechanicDetails, detailsLoading } = useSelector(
    (state) => state.mechanicReducer,
  );

  const { isAuthorized } = useSelector((state) => state.userReducer);

  const { actionLoading } = useSelector((state) => state.UserBookingReducer);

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
        break;
      }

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

    if (!mechanic_id) {
      toast.error("Mechanic ID is missing");
      return;
    }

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

    if (!formData.service) {
      toast.error("Please select a service");
      return;
    }

    if (formData.description.trim().length < 10) {
      toast.error("Description must be at least 10 characters");
      return;
    }

    if (formData.description.trim().length > 1000) {
      toast.error("Description cannot exceed 1000 characters");
      return;
    }

    const offer = Number(formData.userOffer);

    if (!formData.userOffer || !Number.isFinite(offer) || offer < 1) {
      toast.error("Please enter a valid offer amount");
      return;
    }

    try {
      let serviceLocation = coordinates;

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

      if (!isValidLocation(serviceLocation)) {
        throw new Error("Invalid location coordinates. Please try again.");
      }

      const [longitude, latitude] = serviceLocation.coordinates;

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

      const response = await dispatch(createBookingThunk(bookingData)).unwrap();

      toast.success(response?.message || "Booking created successfully!");

      setFormData(initialForm);
      setCoordinates(null);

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
    "w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm font-medium text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/15";

  const selectClass =
    "w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition-all duration-200 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/15";

  // ======================================
  // UI
  // ======================================

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        @keyframes bsHeroIn {
          0% {
            opacity: 0;
            transform: translateY(24px) scale(0.97);
          }
          75% {
            opacity: 1;
            transform: translateY(-3px) scale(1.003);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes bsFadeSlide {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes bsOrbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes bsBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .bs-hero-anim {
          animation: bsHeroIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .bs-card-1 { opacity: 0; animation: bsFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.12s forwards; }
        .bs-card-2 { opacity: 0; animation: bsFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.24s forwards; }
        .bs-side-1 { opacity: 0; animation: bsFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.18s forwards; }
        .bs-side-2 { opacity: 0; animation: bsFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.3s forwards; }

        .bs-orbit-cw {
          animation: bsOrbitSpin 24s linear infinite;
        }

        .bs-orbit-ccw {
          animation: bsOrbitSpin 16s linear infinite reverse;
        }

        .bs-btn-shine::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.42),
            transparent
          );
          animation: bsBtnShine 3.2s infinite;
        }
      `}</style>

      <div
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#eef6ff] via-white to-[#f0f7ff] pb-12"
      >
        {/* Ambient Glow Orbs */}
        <div className="pointer-events-none fixed -left-24 -top-24 h-96 w-96 animate-pulse rounded-full bg-blue-400/15 blur-3xl" />
        <div className="pointer-events-none fixed -bottom-24 -right-24 h-96 w-96 animate-pulse rounded-full bg-sky-400/15 blur-3xl" />

        {/* TOP BAR */}
        <div className="sticky top-0 z-30 border-b border-blue-100/80 bg-white/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="group inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 shadow-2xs transition-all duration-250 hover:-translate-x-1 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
            >
              <ArrowLeft
                size={16}
                className="transition-transform duration-250 group-hover:-translate-x-1"
              />
              Back
            </button>

            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-xs">
                <Wrench size={15} />
              </span>
              <span className="text-sm font-extrabold tracking-wider text-slate-900">
                FIX<span className="text-blue-600">NEAR</span>
              </span>
            </div>
          </div>
        </div>

        {/* MAIN CONTAINER */}
        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          {/* HERO BANNER */}
          <div className="bs-hero-anim relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 px-6 py-6 text-white shadow-[0_20px_48px_rgba(37,99,235,0.22)] sm:px-8">
            <div className="bs-orbit-cw pointer-events-none absolute -bottom-24 -right-14 h-60 w-60 rounded-full border-2 border-dashed border-white/25" />
            <div className="bs-orbit-ccw pointer-events-none absolute -bottom-14 -right-4 h-40 w-40 rounded-full border border-white/25" />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-blue-50 backdrop-blur-xs">
                  <Sparkles size={12} />
                  Doorstep Repair Request
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Book Repair Service
                </h1>

                <p className="mt-1 text-xs font-medium text-blue-100 sm:text-sm">
                  Share your appliance issue, name your initial offer, and
                  confirm your address.
                </p>
              </div>

              <div className="hidden items-center gap-2 rounded-2xl border border-white/25 bg-white/15 px-4 py-2.5 text-xs font-extrabold text-white backdrop-blur-xs sm:inline-flex">
                <ShieldCheck size={16} />
                Zero Upfront Payment
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
              {/* LEFT FORM */}
              <div className="space-y-6 lg:col-span-2">
                {/* SECTION 1: SERVICE DETAILS */}
                <section className="bs-card-1 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_12px_32px_rgba(37,99,235,0.05)] transition-all duration-300 hover:border-blue-200">
                  <div className="flex items-center gap-3.5 border-b border-slate-100 bg-gradient-to-r from-blue-50/70 via-sky-50/30 to-white px-6 py-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-xs">
                      <ClipboardList size={19} />
                    </div>

                    <div>
                      <h2 className="text-base font-extrabold text-slate-900">
                        Service Details
                      </h2>
                      <p className="text-xs font-medium text-slate-500">
                        Select appliance type and describe the issue
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5 p-6">
                    <div>
                      <FieldLabel required>Select Service</FieldLabel>

                      <select
                        name="service"
                        value={formData.service}
                        onChange={handleChange}
                        required
                        className={selectClass}
                      >
                        <option value="">Choose service category</option>
                        {SERVICE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      {/* QUICK SERVICE PILLS */}
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {SERVICE_OPTIONS.slice(0, 5).map((opt) => {
                          const active = formData.service === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                setFormData((prev) => ({
                                  ...prev,
                                  service: opt.value,
                                }))
                              }
                              className={`rounded-full border px-3 py-1 text-[11px] font-bold transition-all duration-200 ${
                                active
                                  ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                                  : "border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                          Describe Your Problem
                          <Required />
                        </label>

                        <span
                          className={`text-[11px] font-bold ${
                            formData.description.length > 900
                              ? "text-amber-600"
                              : "text-slate-400"
                          }`}
                        >
                          {formData.description.length}/1000
                        </span>
                      </div>

                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        minLength={10}
                        maxLength={1000}
                        rows={4}
                        placeholder="Explain what went wrong (e.g., AC not cooling, unusual noise, water leakage)..."
                        className={`${inputClass} resize-none`}
                      />

                      <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                        Minimum 10 characters required for clear diagnosis
                      </p>
                    </div>

                    <div>
                      <FieldLabel required>Your Initial Offer</FieldLabel>

                      <div className="relative">
                        <div className="pointer-events-none absolute left-3.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                          <IndianRupee size={15} />
                        </div>

                        <input
                          type="number"
                          name="userOffer"
                          value={formData.userOffer}
                          onChange={handleChange}
                          min="1"
                          step="1"
                          required
                          placeholder="Enter your offered amount (e.g., 500)"
                          className={`${inputClass} pl-13 font-bold`}
                        />
                      </div>

                      <p className="mt-1.5 text-xs font-medium text-slate-400">
                        The mechanic will review your offer and confirm or send
                        a final quote.
                      </p>
                    </div>
                  </div>
                </section>

                {/* SECTION 2: SERVICE LOCATION */}
                <section className="bs-card-2 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_12px_32px_rgba(37,99,235,0.05)] transition-all duration-300 hover:border-blue-200">
                  <div className="flex items-center gap-3.5 border-b border-slate-100 bg-gradient-to-r from-sky-50/70 via-blue-50/30 to-white px-6 py-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-xs">
                      <MapPin size={19} />
                    </div>

                    <div>
                      <h2 className="text-base font-extrabold text-slate-900">
                        Service Location
                      </h2>
                      <p className="text-xs font-medium text-slate-500">
                        Where should the mechanic visit for repair?
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5 p-6">
                    {/* GPS AUTO-DETECT CARD */}
                    <div className="flex flex-col gap-3.5 rounded-2xl border border-blue-200/80 bg-gradient-to-r from-blue-50/90 via-sky-50/60 to-white p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3.5">
                        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-xs">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-2xl bg-blue-400 opacity-20" />
                          <LocateFixed size={20} className="relative" />
                        </div>

                        <div>
                          <p className="text-sm font-extrabold text-slate-900">
                            Auto-Detect Current Location
                            <Required />
                          </p>

                          <p className="text-xs font-medium text-slate-500">
                            Fill address fields automatically via GPS
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={getCurrentLocation}
                        disabled={locationLoading || actionLoading}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(37,99,235,0.25)] transition-all duration-250 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(37,99,235,0.35)] disabled:opacity-60"
                      >
                        {locationLoading ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <LocateFixed size={15} />
                        )}

                        {locationLoading ? "Detecting..." : "Detect Location"}
                      </button>

                      {coordinates && (
                        <div className="flex w-full items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/90 px-3 py-2 text-xs font-bold text-emerald-700 sm:basis-full">
                          <CheckCircle2
                            size={15}
                            className="shrink-0 text-emerald-600"
                          />
                          <span>GPS coordinates captured and locked!</span>
                        </div>
                      )}
                    </div>

                    <div className="relative flex items-center py-1">
                      <div className="flex-grow border-t border-slate-200" />
                      <span className="mx-3 shrink text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                        Or enter address manually
                      </span>
                      <div className="flex-grow border-t border-slate-200" />
                    </div>

                    {/* ADDRESS TYPE */}
                    <div>
                      <FieldLabel required>Address Type</FieldLabel>

                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { value: "Home", icon: Home },
                          { value: "Office", icon: Building2 },
                          { value: "Other", icon: MapPin },
                        ].map(({ value, icon: Icon }) => {
                          const isSelected = formData.addressType === value;
                          return (
                            <button
                              key={value}
                              type="button"
                              onClick={() =>
                                setFormData((prev) => ({
                                  ...prev,
                                  addressType: value,
                                }))
                              }
                              className={`group flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-sm font-extrabold transition-all duration-200 ${
                                isSelected
                                  ? "border-blue-600 bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-[0_8px_18px_rgba(37,99,235,0.24)]"
                                  : "border-slate-200 bg-slate-50/60 text-slate-600 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
                              }`}
                            >
                              <Icon
                                size={17}
                                className="transition-transform duration-200 group-hover:scale-110"
                              />
                              {value}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* ADDRESS INPUTS */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <FieldLabel required>
                          Flat / Building / Street
                        </FieldLabel>

                        <input
                          type="text"
                          name="addressLine"
                          value={formData.addressLine}
                          onChange={handleChange}
                          required
                          placeholder="House/Flat No., Building Name, Street"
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
                          placeholder="Near temple, station, etc."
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

              {/* RIGHT STICKY SIDEBAR */}
              <aside className="space-y-5 lg:sticky lg:top-20">
                {/* SELECTED MECHANIC CARD */}
                <section className="bs-side-1 overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-[0_14px_34px_rgba(37,99,235,0.07)]">
                  <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400" />

                  <div className="p-5">
                    <div className="mb-3.5 flex items-center justify-between">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600">
                        Selected Specialist
                      </p>
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-extrabold text-blue-700">
                        <ShieldCheck size={12} />
                        Verified
                      </span>
                    </div>

                    {detailsLoading ? (
                      <div className="flex items-center gap-2.5 py-4 text-sm font-semibold text-slate-400">
                        <Loader2
                          size={18}
                          className="animate-spin text-blue-600"
                        />
                        Loading mechanic details...
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-3.5">
                          {mechanicPhoto ? (
                            <img
                              src={mechanicPhoto}
                              alt={mechanicName}
                              className="h-14 w-14 shrink-0 rounded-2xl border-2 border-blue-50 object-cover shadow-xs"
                            />
                          ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-sky-100 text-blue-600">
                              <User size={25} />
                            </div>
                          )}

                          <div className="min-w-0">
                            <h3 className="truncate text-base font-extrabold text-slate-900">
                              {mechanicName}
                            </h3>

                            <p className="mt-0.5 truncate text-xs font-bold text-blue-600">
                              {mechanicShop}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                            Base Service Charges
                          </p>

                          <p className="mt-1 break-words text-sm font-extrabold text-slate-800">
                            {mechanicCharges}
                          </p>
                        </div>

                        {mechanicAddressText && (
                          <div className="mt-3 flex items-start gap-2 pt-1">
                            <MapPin
                              size={15}
                              className="mt-0.5 shrink-0 text-blue-600"
                            />

                            <p className="text-xs font-medium leading-5 text-slate-500">
                              {mechanicAddressText}
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </section>

                {/* BOOKING SUMMARY CARD */}
                <section className="bs-side-2 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_14px_34px_rgba(37,99,235,0.06)]">
                  <div className="border-b border-slate-100 bg-gradient-to-r from-blue-50/70 to-white px-5 py-4">
                    <h2 className="text-base font-extrabold text-slate-900">
                      Booking Summary
                    </h2>
                    <p className="mt-0.5 text-xs font-medium text-slate-500">
                      Live preview of your request
                    </p>
                  </div>

                  <div className="space-y-3.5 p-5">
                    {/* SERVICE */}
                    <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-2xs">
                        <Wrench size={16} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-slate-400">
                          Selected Service
                        </p>

                        <p className="mt-0.5 break-words text-sm font-extrabold text-slate-800">
                          {formData.service || "Not selected"}
                        </p>
                      </div>
                    </div>

                    {/* OFFER */}
                    <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-2xs">
                        <IndianRupee size={16} />
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold text-slate-400">
                          Your Initial Offer
                        </p>

                        <p className="mt-0.5 text-sm font-extrabold text-slate-800">
                          {formData.userOffer
                            ? `₹${Number(formData.userOffer).toLocaleString("en-IN")}`
                            : "Not entered"}
                        </p>
                      </div>
                    </div>

                    {/* LOCATION */}
                    <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-sky-600 shadow-2xs">
                        <Navigation size={16} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-slate-400">
                          Service Area
                        </p>

                        <p className="mt-0.5 break-words text-sm font-extrabold text-slate-800">
                          {formData.city
                            ? `${formData.city}${formData.pincode ? ` - ${formData.pincode}` : ""}`
                            : "Not entered"}
                        </p>
                      </div>
                    </div>

                    {/* TOTAL & SUBMIT */}
                    <div className="border-t border-slate-100 pt-4">
                      <div className="mb-4 flex items-center justify-between rounded-2xl bg-blue-50/70 px-4 py-3">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-blue-800">
                          Initial Offer
                        </span>

                        <span className="text-2xl font-extrabold text-blue-700">
                          ₹
                          {formData.userOffer
                            ? Number(formData.userOffer).toLocaleString("en-IN")
                            : "0"}
                        </span>
                      </div>

                      <button
                        type="submit"
                        disabled={actionLoading || locationLoading}
                        className="bs-btn-shine group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_12px_26px_rgba(37,99,235,0.32)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(37,99,235,0.42)] active:scale-98 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                      >
                        {actionLoading || locationLoading ? (
                          <>
                            <Loader2 size={18} className="animate-spin" />
                            {locationLoading
                              ? "Finding Location..."
                              : "Creating Booking..."}
                          </>
                        ) : (
                          <>
                            <span>Confirm Booking</span>
                            <ChevronRight
                              size={18}
                              className="transition-transform duration-300 group-hover:translate-x-1"
                            />
                          </>
                        )}
                      </button>

                      <p className="mt-3 text-center text-[11px] font-medium leading-5 text-slate-400">
                        No online payment is charged until service completion.
                      </p>
                    </div>
                  </div>
                </section>
              </aside>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default BookingService;
