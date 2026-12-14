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

const Required = () => <span className="ml-1 text-[#D97706]">*</span>;

const FieldLabel = ({ children, required = false }) => (
  <label className="mb-2 block text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#0D3B38]">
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
    "w-full rounded-2xl border border-[#0D3B38]/15 bg-[#FAF9F6] px-4 py-3 text-sm font-medium text-[#141413] outline-none transition-all duration-200 placeholder:text-[#71717A] focus:border-[#0D3B38] focus:bg-white focus:ring-4 focus:ring-[#EAB308]/25";

  const selectClass =
    "w-full rounded-2xl border border-[#0D3B38]/15 bg-[#FAF9F6] px-4 py-3 text-sm font-bold text-[#141413] outline-none transition-all duration-200 focus:border-[#0D3B38] focus:bg-white focus:ring-4 focus:ring-[#EAB308]/25";

  // ======================================
  // UI
  // ======================================

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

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

        .bs-shell {
          font-family: 'Sora', sans-serif;
          background: radial-gradient(circle at 12% 10%, #F0F5F3 0%, #FAF9F6 50%, #F5F2EA 100%);
          color: #141413;
        }

        .bs-dots {
          background-image: radial-gradient(rgba(13, 59, 56, 0.085) 1px, transparent 1px);
          background-size: 26px 26px;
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

        /* Luxury Pill Submit CTA (Forest Teal -> Metallic Gold Sweep + Shimmer) */
        .bs-luxury-btn {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1.5px solid rgba(234, 179, 8, 0.55);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }

        .bs-luxury-btn::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }

        .bs-luxury-btn:hover:not(:disabled)::before {
          transform: translateX(0);
        }

        .bs-luxury-btn:hover:not(:disabled) {
          color: #141413;
          box-shadow: 0 18px 36px -10px rgba(217, 119, 6, 0.48);
        }

        .bs-luxury-btn::after {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.35),
            transparent
          );
          animation: bsBtnShine 3.2s infinite;
          z-index: 1;
          pointer-events: none;
        }

        .bs-luxury-btn > * {
          position: relative;
          z-index: 2;
        }
      `}</style>

      <div className="bs-shell relative min-h-screen overflow-x-hidden pb-12">
        <div className="bs-dots pointer-events-none fixed inset-0 z-0" />

        {/* TOP BAR */}
        <div className="sticky top-0 z-30 border-b border-[#0D3B38]/12 bg-[#FAF9F6]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="group inline-flex items-center gap-2 rounded-full border border-[#0D3B38]/18 bg-white px-4 py-2 text-sm font-bold text-[#0D3B38] shadow-2xs transition-all duration-250 hover:-translate-x-1 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-white"
            >
              <ArrowLeft
                size={16}
                strokeWidth={2.5}
                className="transition-transform duration-250 group-hover:-translate-x-0.5 group-hover:text-[#EAB308]"
              />
              Back
            </button>

            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#EAB308]/50 bg-[#0D3B38] text-[#EAB308] shadow-xs">
                <Wrench size={15} />
              </span>
              <span className="text-sm font-extrabold tracking-wider text-[#141413]">
                FIX<span className="text-[#D97706]">NEAR</span>
              </span>
            </div>
          </div>
        </div>

        {/* MAIN CONTAINER */}
        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          {/* HERO BANNER */}
          <div className="bs-hero-anim relative mb-6 overflow-hidden rounded-[30px] border border-[#EAB308]/40 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] px-6 py-6 text-white shadow-[0_24px_60px_-16px_rgba(13,59,56,0.38)] sm:px-8">
            <div
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(234, 179, 8, 0.28) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />
            <div className="bs-orbit-cw pointer-events-none absolute -bottom-24 -right-14 h-60 w-60 rounded-full border-2 border-dashed border-[#EAB308]/30" />
            <div className="bs-orbit-ccw pointer-events-none absolute -bottom-14 -right-4 h-40 w-40 rounded-full border border-white/15" />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#EAB308]/45 bg-[#EAB308]/14 px-3.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[1.6px] text-[#FEF08A] backdrop-blur-xs">
                  <Sparkles size={12} className="text-[#EAB308]" />
                  Doorstep Repair Request
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Book Repair Service
                </h1>

                <p className="mt-1 text-xs font-medium text-white/75 sm:text-sm">
                  Share your appliance issue, name your initial offer, and
                  confirm your address.
                </p>
              </div>

              <div className="hidden items-center gap-2 rounded-full border border-[#EAB308]/45 bg-white/10 px-4 py-2 text-xs font-extrabold text-[#FEF08A] backdrop-blur-xs sm:inline-flex">
                <ShieldCheck size={16} className="text-[#EAB308]" />
                Zero Upfront Payment
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
              {/* LEFT FORM */}
              <div className="space-y-6 lg:col-span-2">
                {/* SECTION 1: SERVICE DETAILS */}
                <section className="bs-card-1 overflow-hidden rounded-[28px] border border-[#0D3B38]/12 bg-white shadow-[0_14px_35px_-12px_rgba(13,59,56,0.08)] transition-all duration-300 hover:border-[#0D3B38]/28">
                  <div className="flex items-center gap-3.5 border-b border-[#0D3B38]/10 bg-gradient-to-r from-[#FAF9F6] via-[#F0F5F3]/60 to-white px-6 py-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308] shadow-xs">
                      <ClipboardList size={18} />
                    </div>

                    <div>
                      <h2 className="text-base font-extrabold text-[#141413]">
                        Service Details
                      </h2>
                      <p className="text-xs font-medium text-[#71717A]">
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
                              className={`rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition-all duration-200 ${
                                active
                                  ? "border-[#EAB308] bg-[#0D3B38] text-[#FEF08A] shadow-xs"
                                  : "border-[#0D3B38]/15 bg-[#FAF9F6] text-[#3F3F46] hover:border-[#0D3B38] hover:bg-[#0D3B38]/6 hover:text-[#0D3B38]"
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
                        <label className="text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#0D3B38]">
                          Describe Your Problem
                          <Required />
                        </label>

                        <span
                          className={`text-[11px] font-bold ${
                            formData.description.length > 900
                              ? "text-[#D97706]"
                              : "text-[#71717A]"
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

                      <p className="mt-1.5 text-[11px] font-medium text-[#71717A]">
                        Minimum 10 characters required for clear diagnosis
                      </p>
                    </div>

                    <div>
                      <FieldLabel required>Your Initial Offer</FieldLabel>

                      <div className="relative">
                        <div className="pointer-events-none absolute left-3.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg bg-[#0D3B38] text-[#EAB308]">
                          <IndianRupee size={14} />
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

                      <p className="mt-1.5 text-xs font-medium text-[#71717A]">
                        The mechanic will review your offer and confirm or send
                        a final quote.
                      </p>
                    </div>
                  </div>
                </section>

                {/* SECTION 2: SERVICE LOCATION */}
                <section className="bs-card-2 overflow-hidden rounded-[28px] border border-[#0D3B38]/12 bg-white shadow-[0_14px_35px_-12px_rgba(13,59,56,0.08)] transition-all duration-300 hover:border-[#0D3B38]/28">
                  <div className="flex items-center gap-3.5 border-b border-[#0D3B38]/10 bg-gradient-to-r from-[#FAF9F6] via-[#F0F5F3]/60 to-white px-6 py-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308] shadow-xs">
                      <MapPin size={18} />
                    </div>

                    <div>
                      <h2 className="text-base font-extrabold text-[#141413]">
                        Service Location
                      </h2>
                      <p className="text-xs font-medium text-[#71717A]">
                        Where should the mechanic visit for repair?
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5 p-6">
                    {/* GPS AUTO-DETECT CARD */}
                    <div className="flex flex-col gap-3.5 rounded-2xl border border-[#0D3B38]/16 bg-[#FAF9F6] p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3.5">
                        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308] shadow-xs">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-2xl bg-[#EAB308] opacity-20" />
                          <LocateFixed size={20} className="relative" />
                        </div>

                        <div>
                          <p className="text-sm font-extrabold text-[#141413]">
                            Auto-Detect Current Location
                            <Required />
                          </p>

                          <p className="text-xs font-medium text-[#71717A]">
                            Fill address fields automatically via GPS
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={getCurrentLocation}
                        disabled={locationLoading || actionLoading}
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-[#EAB308]/50 bg-[#0D3B38] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(13,59,56,0.22)] transition-all duration-250 hover:-translate-y-0.5 hover:bg-[#EAB308] hover:text-[#141413] disabled:opacity-60"
                      >
                        {locationLoading ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <LocateFixed size={15} />
                        )}

                        {locationLoading ? "Detecting..." : "Detect Location"}
                      </button>

                      {coordinates && (
                        <div className="flex w-full items-center gap-1.5 rounded-xl border border-[#10B981]/30 bg-[#ECFDF5] px-3 py-2 text-xs font-bold text-[#059669] sm:basis-full">
                          <CheckCircle2
                            size={15}
                            className="shrink-0 text-[#10B981]"
                          />
                          <span>GPS coordinates captured and locked!</span>
                        </div>
                      )}
                    </div>

                    <div className="relative flex items-center py-1">
                      <div className="flex-grow border-t border-[#0D3B38]/12" />
                      <span className="mx-3 shrink text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#71717A]">
                        Or enter address manually
                      </span>
                      <div className="flex-grow border-t border-[#0D3B38]/12" />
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
                                  ? "border-[#EAB308] bg-[#0D3B38] text-[#FEF08A] shadow-[0_8px_18px_rgba(13,59,56,0.22)]"
                                  : "border-[#0D3B38]/15 bg-[#FAF9F6] text-[#3F3F46] hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-white hover:text-[#0D3B38]"
                              }`}
                            >
                              <Icon
                                size={17}
                                className={`transition-transform duration-200 group-hover:scale-110 ${
                                  isSelected
                                    ? "text-[#EAB308]"
                                    : "text-[#0D3B38]"
                                }`}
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
                <section className="bs-side-1 overflow-hidden rounded-[28px] border border-[#0D3B38]/14 bg-white shadow-[0_16px_40px_-14px_rgba(13,59,56,0.12)]">
                  <div className="h-1.5 w-full bg-gradient-to-r from-[#0D3B38] via-[#EAB308] to-[#0D3B38]" />

                  <div className="p-5">
                    <div className="mb-3.5 flex items-center justify-between">
                      <p className="text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#0D3B38]">
                        Selected Specialist
                      </p>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#EAB308]/50 bg-[#0D3B38] px-2.5 py-0.5 text-[10px] font-extrabold text-[#FEF08A]">
                        <ShieldCheck size={12} className="text-[#EAB308]" />
                        Verified
                      </span>
                    </div>

                    {detailsLoading ? (
                      <div className="flex items-center gap-2.5 py-4 text-sm font-semibold text-[#71717A]">
                        <Loader2
                          size={18}
                          className="animate-spin text-[#0D3B38]"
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
                              className="h-14 w-14 shrink-0 rounded-2xl border-2 border-[#EAB308]/70 bg-[#FAF9F6] object-cover shadow-xs"
                            />
                          ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#EAB308]/60 bg-[#0D3B38] text-[#EAB308]">
                              <User size={25} />
                            </div>
                          )}

                          <div className="min-w-0">
                            <h3 className="truncate text-base font-extrabold text-[#141413]">
                              {mechanicName}
                            </h3>

                            <p className="mt-0.5 truncate text-xs font-bold text-[#0D3B38]">
                              {mechanicShop}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
                            Base Service Charges
                          </p>

                          <p className="mt-1 break-words text-sm font-extrabold text-[#141413]">
                            {mechanicCharges}
                          </p>
                        </div>

                        {mechanicAddressText && (
                          <div className="mt-3 flex items-start gap-2 pt-1">
                            <MapPin
                              size={15}
                              className="mt-0.5 shrink-0 text-[#D97706]"
                            />

                            <p className="text-xs font-medium leading-5 text-[#71717A]">
                              {mechanicAddressText}
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </section>

                {/* BOOKING SUMMARY CARD */}
                <section className="bs-side-2 overflow-hidden rounded-[28px] border border-[#0D3B38]/14 bg-white shadow-[0_16px_40px_-14px_rgba(13,59,56,0.12)]">
                  <div className="border-b border-[#0D3B38]/10 bg-gradient-to-r from-[#FAF9F6] to-white px-5 py-4">
                    <h2 className="text-base font-extrabold text-[#141413]">
                      Booking Summary
                    </h2>
                    <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                      Live preview of your request
                    </p>
                  </div>

                  <div className="space-y-3.5 p-5">
                    {/* SERVICE */}
                    <div className="flex items-start gap-3 rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308] shadow-2xs">
                        <Wrench size={15} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#71717A]">
                          Selected Service
                        </p>

                        <p className="mt-0.5 break-words text-sm font-extrabold text-[#141413]">
                          {formData.service || "Not selected"}
                        </p>
                      </div>
                    </div>

                    {/* OFFER */}
                    <div className="flex items-start gap-3 rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308] shadow-2xs">
                        <IndianRupee size={15} />
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold text-[#71717A]">
                          Your Initial Offer
                        </p>

                        <p className="mt-0.5 text-sm font-extrabold text-[#141413]">
                          {formData.userOffer
                            ? `₹${Number(formData.userOffer).toLocaleString("en-IN")}`
                            : "Not entered"}
                        </p>
                      </div>
                    </div>

                    {/* LOCATION */}
                    <div className="flex items-start gap-3 rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308] shadow-2xs">
                        <Navigation size={15} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#71717A]">
                          Service Area
                        </p>

                        <p className="mt-0.5 break-words text-sm font-extrabold text-[#141413]">
                          {formData.city
                            ? `${formData.city}${formData.pincode ? ` - ${formData.pincode}` : ""}`
                            : "Not entered"}
                        </p>
                      </div>
                    </div>

                    {/* TOTAL & SUBMIT */}
                    <div className="border-t border-[#0D3B38]/10 pt-4">
                      <div className="mb-4 flex items-center justify-between rounded-2xl border border-[#EAB308]/45 bg-gradient-to-r from-[#072422] via-[#0D3B38] to-[#134E4A] px-4 py-3.5 text-white">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#FEF08A]">
                          Initial Offer
                        </span>

                        <span className="text-2xl font-extrabold text-[#EAB308]">
                          ₹
                          {formData.userOffer
                            ? Number(formData.userOffer).toLocaleString("en-IN")
                            : "0"}
                        </span>
                      </div>

                      <button
                        type="submit"
                        disabled={actionLoading || locationLoading}
                        className="bs-luxury-btn group flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-extrabold shadow-[0_14px_30px_-8px_rgba(13,59,56,0.42)] hover:-translate-y-0.5 active:scale-98 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                      >
                        {actionLoading || locationLoading ? (
                          <>
                            <Loader2 size={18} className="animate-spin" />
                            <span>
                              {locationLoading
                                ? "Finding Location..."
                                : "Creating Booking..."}
                            </span>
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

                      <p className="mt-3 text-center text-[11px] font-medium leading-5 text-[#71717A]">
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
