import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { GetNearbyMechanicDetailsThunk } from "../../../Store/Mechanic/MechanicApi";
import { NavBar } from "../../Navbar/NavBar";

import {
  UserRound,
  MapPin,
  Phone,
  Mail,
  Wrench,
  BriefcaseBusiness,
  IndianRupee,
  Star,
  CheckCircle,
  CalendarCheck,
  ArrowLeft,
  Loader2,
  ShieldCheck,
  Award,
  Navigation,
  MessageSquare,
  Sparkles,
} from "lucide-react";

import toast from "react-hot-toast";

export const MechanicDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [heroTilt, setHeroTilt] = useState({ x: 0, y: 0 });

  const { mechanicDetails, detailsLoading, detailsError } = useSelector(
    (state) => state.mechanicReducer,
  );

  const { isAuthorized } = useSelector((state) => state.userReducer);

  useEffect(() => {
    if (id) {
      dispatch(GetNearbyMechanicDetailsThunk(id));
    }
  }, [dispatch, id]);

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -6;
    setHeroTilt({ x, y });
  };

  const handleHeroMouseLeave = () => {
    setHeroTilt({ x: 0, y: 0 });
  };

  // Book Service
  const handleBookService = () => {
    if (!isAuthorized) {
      toast.error("Please Login First");
      return;
    }

    navigate(`/book-service/${id}`);
  };

  // Format Price
  const formatPrice = (price) => {
    if (price == null || price === "") return "Not specified";

    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  const errorMessage =
    typeof detailsError === "string"
      ? detailsError
      : detailsError?.message || "Mechanic details not found";

  // Loading
  if (detailsLoading) {
    return (
      <div
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#eef6ff] via-white to-[#f0f7ff]"
      >
        <div className="animate-bounce rounded-3xl border border-blue-100 bg-white px-10 py-8 text-center shadow-[0_20px_50px_rgba(37,99,235,0.12)]">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-md">
            <Loader2 size={28} className="animate-spin" />
          </div>

          <p className="text-sm font-extrabold text-slate-800">
            Loading mechanic profile...
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Fetching verified credentials and reviews
          </p>
        </div>
      </div>
    );
  }

  // Error
  if (detailsError || !mechanicDetails) {
    return (
      <div
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#eef6ff] via-white to-[#f0f7ff] px-4"
      >
        <div className="w-full max-w-sm rounded-3xl border border-blue-100 bg-white p-8 text-center shadow-[0_18px_45px_rgba(37,99,235,0.08)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Wrench size={28} />
          </div>

          <h2 className="mt-4 text-xl font-extrabold text-slate-900">
            Mechanic Not Found
          </h2>

          <p className="mt-2 text-sm text-slate-500">{errorMessage}</p>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-2.5 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5"
          >
            <ArrowLeft size={16} />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const mechanic = mechanicDetails;
  const user = mechanic.user || {};
  const address = mechanic.address || {};

  const reviews = mechanic.reviews || {};

  const averageRating = reviews.averageRating ?? mechanic.rating ?? 0;
  const totalReviews = reviews.totalReviews ?? mechanic.totalReviews ?? 0;
  const reviewItems = reviews.items || [];

  // Full Address
  const fullAddress = [
    address.addressLine,
    address.landmark,
    address.city,
    address.state,
    address.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  // Mechanic Stats
  const stats = [
    {
      label: "Experience",
      value: `${mechanic.experience ?? "N/A"} Years`,
      icon: BriefcaseBusiness,
      accent:
        "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white",
    },
    {
      label: "Service Charges",
      value: formatPrice(mechanic.serviceCharges),
      icon: IndianRupee,
      accent:
        "bg-sky-50 text-sky-600 group-hover:bg-sky-500 group-hover:text-white",
    },
    {
      label: "Customer Rating",
      value: `${averageRating} / 5`,
      icon: Star,
      accent:
        "bg-amber-50 text-amber-500 group-hover:bg-amber-500 group-hover:text-white",
    },
    {
      label: "Repairs Done",
      value: mechanic.completedRepairs ?? 0,
      icon: CheckCircle,
      accent:
        "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white",
    },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        @keyframes mdSpringUp {
          0% {
            opacity: 0;
            transform: translateY(32px) scale(0.96);
          }
          70% {
            opacity: 1;
            transform: translateY(-4px) scale(1.004);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes mdFadeSlide {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes mdOrbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes mdFloatSlow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }

        @keyframes mdShineSweep {
          0% { left: -120%; }
          55%, 100% { left: 150%; }
        }

        .md-card-enter {
          animation: mdSpringUp 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .md-stagger-1 { opacity: 0; animation: mdFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.12s forwards; }
        .md-stagger-2 { opacity: 0; animation: mdFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.22s forwards; }
        .md-stagger-3 { opacity: 0; animation: mdFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.32s forwards; }
        .md-stagger-4 { opacity: 0; animation: mdFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.42s forwards; }

        .md-orbit-cw {
          animation: mdOrbitSpin 24s linear infinite;
        }

        .md-orbit-ccw {
          animation: mdOrbitSpin 16s linear infinite reverse;
        }

        .md-rating-float {
          animation: mdFloatSlow 3.6s ease-in-out infinite;
        }

        .md-cta-shimmer {
          position: relative;
          overflow: hidden;
        }

        .md-cta-shimmer::after {
          content: "";
          position: absolute;
          top: 0;
          left: -120%;
          width: 60%;
          height: 100%;
          background: linear-gradient(
            120deg,
            transparent,
            rgba(255, 255, 255, 0.45),
            transparent
          );
          animation: mdShineSweep 3.4s infinite;
        }
      `}</style>

      <NavBar />

      <div
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#eef6ff] via-white to-[#f0f7ff] px-4 py-6 sm:py-8"
      >
        {/* Ambient Glow */}
        <div className="pointer-events-none fixed -left-24 -top-24 h-96 w-96 animate-pulse rounded-full bg-blue-400/15 blur-3xl" />
        <div className="pointer-events-none fixed -bottom-24 -right-24 h-96 w-96 animate-pulse rounded-full bg-sky-400/15 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-5xl">
          {/* Top Bar */}
          <div className="md-stagger-1 mb-5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="group inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-xs transition-all duration-250 hover:-translate-x-1 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 hover:shadow-md"
            >
              <ArrowLeft
                size={17}
                strokeWidth={2.4}
                className="transition-transform duration-250 group-hover:-translate-x-1"
              />
              Back to Mechanics
            </button>

            <span className="hidden items-center gap-1.5 rounded-full border border-blue-100 bg-white px-3.5 py-1.5 text-xs font-bold text-blue-700 shadow-xs sm:inline-flex">
              <ShieldCheck size={15} className="text-blue-600" />
              Verified FixNear Specialist
            </span>
          </div>

          {/* Main Profile Card */}
          <div
            onMouseMove={handleHeroMouseMove}
            onMouseLeave={handleHeroMouseLeave}
            className="md-card-enter overflow-hidden rounded-3xl border border-blue-100/90 bg-white shadow-[0_24px_60px_rgba(37,99,235,0.1)]"
          >
            {/* Hero Gradient Top Strip with Rotating Orbits */}
            <div className="relative h-32 overflow-hidden bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 sm:h-36">
              <div className="md-orbit-cw pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full border-2 border-dashed border-white/25" />
              <div className="md-orbit-ccw pointer-events-none absolute -bottom-14 -right-6 h-44 w-44 rounded-full border border-white/25" />
              <div className="pointer-events-none absolute left-10 top-6 h-24 w-24 rounded-full bg-white/10 blur-xl" />
            </div>

            {/* Profile Header Content */}
            <div className="px-5 pb-6 sm:px-8">
              <div
                style={{
                  transform: `perspective(1000px) rotateY(${heroTilt.x * 0.35}deg) rotateX(${heroTilt.y * 0.35}deg)`,
                  transition: "transform 0.2s ease-out",
                }}
                className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                  {user.profilePhoto ? (
                    <img
                      src={user.profilePhoto}
                      alt={user.name || "Mechanic"}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="h-24 w-24 rounded-3xl border-4 border-white bg-slate-50 object-cover shadow-[0_12px_28px_rgba(37,99,235,0.22)] transition-transform duration-300 hover:scale-105 sm:h-28 sm:w-28"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-4 border-white bg-gradient-to-br from-blue-50 to-sky-100 text-blue-600 shadow-[0_12px_28px_rgba(37,99,235,0.2)] transition-transform duration-300 hover:scale-105 sm:h-28 sm:w-28">
                      <UserRound size={42} />
                    </div>
                  )}

                  <div className="min-w-0 pt-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      {mechanic.isApproved && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-blue-700">
                          <ShieldCheck size={12} />
                          VERIFIED
                        </span>
                      )}

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold tracking-wide ${
                          mechanic.isAvailable
                            ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border border-amber-200 bg-amber-50 text-amber-700"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            mechanic.isAvailable
                              ? "animate-ping bg-emerald-500"
                              : "bg-amber-500"
                          }`}
                        />
                        {mechanic.isAvailable ? "AVAILABLE NOW" : "UNAVAILABLE"}
                      </span>
                    </div>

                    <h1 className="truncate text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                      {user.name || "Mechanic"}
                    </h1>

                    <p className="mt-0.5 text-sm font-bold text-blue-600">
                      {mechanic.shopName || "Authorized Repair Service"}
                    </p>

                    <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <MapPin size={14} className="text-blue-600" />
                      {address.city || "Location not available"}
                      {address.state ? `, ${address.state}` : ""}
                    </div>
                  </div>
                </div>

                {/* Floating Rating Pill */}
                <div className="md-rating-float flex items-center gap-3 self-start rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50 to-orange-50/70 px-4 py-3 shadow-[0_8px_20px_rgba(245,158,11,0.12)] sm:self-end">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/20 text-amber-500">
                    <Star size={20} fill="#f59e0b" />
                  </div>

                  <div>
                    <p className="text-base font-extrabold leading-none text-slate-900">
                      {averageRating}
                      <span className="text-xs font-semibold text-slate-500">
                        /5
                      </span>
                    </p>

                    <p className="mt-1 text-[11px] font-bold text-slate-500">
                      {totalReviews} Reviews
                    </p>
                  </div>
                </div>
              </div>

              {/* About */}
              <div className="md-stagger-1 mt-6 rounded-2xl border border-blue-100/70 bg-gradient-to-r from-slate-50/90 to-blue-50/40 p-4 sm:p-5">
                <h2 className="mb-1.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-600">
                  <Sparkles size={13} />
                  About Specialist
                </h2>

                <p className="text-sm leading-6 text-slate-600">
                  {mechanic.bio ||
                    "Experienced repair specialist committed to reliable, transparent, and timely doorstep service."}
                </p>
              </div>
            </div>

            {/* Interactive Stats Grid */}
            <div className="md-stagger-2 px-5 pb-7 sm:px-8">
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                {stats.map((stat, index) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={index}
                      className="group rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_4px_15px_rgba(15,23,42,0.03)] transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-300 hover:shadow-[0_14px_28px_rgba(37,99,235,0.12)]"
                    >
                      <div className="mb-2.5 flex items-center gap-2.5">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 ${stat.accent}`}
                        >
                          <Icon size={17} />
                        </div>

                        <span className="text-xs font-semibold text-slate-500">
                          {stat.label}
                        </span>
                      </div>

                      <p className="break-words text-lg font-extrabold text-slate-900">
                        {stat.value}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Details Grid */}
            <div className="md-stagger-3 grid gap-8 border-t border-slate-100 px-5 py-7 sm:px-8 md:grid-cols-2">
              {/* Left Column */}
              <div>
                {/* Services */}
                <div>
                  <div className="mb-3.5 flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Wrench size={16} />
                    </div>

                    <h2 className="text-base font-extrabold text-slate-900">
                      Services Offered
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {mechanic.services?.length > 0 ? (
                      mechanic.services.map((service, index) => (
                        <span
                          key={index}
                          className="rounded-xl border border-blue-200/80 bg-blue-50/80 px-3.5 py-2 text-xs font-bold text-blue-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-600 hover:text-white hover:shadow-sm"
                        >
                          {service}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-slate-400">
                        No services listed.
                      </p>
                    )}
                  </div>
                </div>

                {/* Skills */}
                <div className="mt-7">
                  <div className="mb-3.5 flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                      <Award size={16} />
                    </div>

                    <h2 className="text-base font-extrabold text-slate-900">
                      Skills & Expertise
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {mechanic.skills?.length > 0 ? (
                      mechanic.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-slate-400">
                        No skills listed.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div>
                {/* Contact */}
                <div>
                  <h2 className="mb-3.5 text-base font-extrabold text-slate-900">
                    Contact Information
                  </h2>

                  <div className="space-y-3">
                    <div className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition-all duration-250 hover:border-blue-200 hover:bg-blue-50/40">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-xs transition-transform duration-250 group-hover:scale-110">
                        <Phone size={17} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-slate-400">
                          Phone Number
                        </p>

                        <p className="break-all text-sm font-bold text-slate-800">
                          {user.phone || "Not available"}
                        </p>
                      </div>
                    </div>

                    <div className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition-all duration-250 hover:border-blue-200 hover:bg-blue-50/40">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-xs transition-transform duration-250 group-hover:scale-110">
                        <Mail size={17} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-slate-400">
                          Email Address
                        </p>

                        <p className="break-all text-sm font-bold text-slate-800">
                          {user.email || "Not available"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Address */}
                <div className="mt-6">
                  <h2 className="mb-3.5 text-base font-extrabold text-slate-900">
                    Shop Address
                  </h2>

                  <div className="group flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition-all duration-250 hover:border-blue-200 hover:bg-blue-50/40">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-xs transition-transform duration-250 group-hover:scale-110">
                      <MapPin size={18} />
                    </div>

                    <div>
                      <p className="text-sm font-medium leading-6 text-slate-700">
                        {fullAddress || "Address not available"}
                      </p>

                      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-blue-600">
                        <Navigation size={12} />
                        Registered workshop location
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Reviews & Ratings */}
            <div className="md-stagger-4 border-t border-slate-100 px-5 py-7 sm:px-8">
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <MessageSquare size={17} />
                </div>

                <h2 className="text-base font-extrabold text-slate-900">
                  Reviews & Ratings
                </h2>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {/* Rating Summary */}
                <div className="flex flex-col justify-center rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/70 via-sky-50/40 to-white p-6">
                  <div className="flex items-center gap-4">
                    <h3 className="text-4xl font-extrabold text-slate-900">
                      {averageRating}
                    </h3>

                    <div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={17}
                            fill={
                              star <= Math.round(averageRating)
                                ? "#f59e0b"
                                : "none"
                            }
                            className="text-amber-500 transition-transform duration-200 hover:scale-125"
                          />
                        ))}
                      </div>

                      <p className="mt-1 text-xs font-semibold text-slate-500">
                        Out of 5 stars
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm font-bold text-slate-700">
                    Based on {totalReviews} Customer Reviews
                  </p>
                </div>

                {/* Customer Feedback */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                  <h3 className="mb-3 text-sm font-extrabold text-slate-800">
                    Customer Feedback
                  </h3>

                  {reviewItems.length > 0 ? (
                    <div className="space-y-4">
                      {reviewItems.map((review, index) => (
                        <div
                          key={review._id || index}
                          className="border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-slate-800">
                              {review.user?.name || "Customer"}
                            </p>

                            <div className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5">
                              <Star
                                size={12}
                                fill="#f59e0b"
                                className="text-amber-500"
                              />

                              <span className="text-xs font-bold text-amber-800">
                                {review.rating}/5
                              </span>
                            </div>
                          </div>

                          <p className="mt-2 text-xs leading-5 text-slate-600">
                            {review.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-6 text-center">
                      <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
                        <MessageSquare size={22} />
                      </div>

                      <p className="text-sm font-bold text-slate-700">
                        No reviews yet
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Customer feedback will appear here after completed jobs.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Liquid Shimmer Booking Footer */}
            <div className="border-t border-blue-100/80 bg-gradient-to-r from-blue-50/80 via-sky-50/50 to-white px-5 py-5 sm:px-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Need a quick doorstep repair?
                  </h2>

                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    Book {user.name || "this mechanic"} now for fast inspection
                    and service.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleBookService}
                  disabled={!mechanic.isAvailable}
                  className="md-cta-shimmer group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_26px_rgba(37,99,235,0.32)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(37,99,235,0.42)] active:scale-98 disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0"
                >
                  <CalendarCheck
                    size={18}
                    className="transition-transform duration-300 group-hover:scale-110"
                  />

                  {mechanic.isAvailable
                    ? "Book Service Now"
                    : "Currently Unavailable"}
                </button>
              </div>
            </div>
          </div>

          <p className="mt-4 text-center text-xs font-medium text-slate-400">
            Final service charges may depend on repair requirements and on-site
            inspection.
          </p>
        </div>
      </div>
    </>
  );
};
