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
        style={{
          fontFamily: "'Sora', sans-serif",
          background:
            "radial-gradient(circle at 15% 15%, #F0F5F3 0%, #FAF9F6 55%, #F5F2EA 100%)",
        }}
        className="flex min-h-screen items-center justify-center px-4"
      >
        <div className="rounded-[28px] border border-[#0D3B38]/15 bg-white/95 px-10 py-9 text-center shadow-[0_24px_55px_-15px_rgba(13,59,56,0.16)]">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-lg">
            <Loader2 size={30} className="animate-spin" />
          </div>

          <p className="text-base font-extrabold text-[#141413]">
            Loading mechanic profile...
          </p>
          <p className="mt-1 text-xs text-[#71717A]">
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
        style={{
          fontFamily: "'Sora', sans-serif",
          background:
            "radial-gradient(circle at 15% 15%, #F0F5F3 0%, #FAF9F6 55%, #F5F2EA 100%)",
        }}
        className="flex min-h-screen items-center justify-center px-4"
      >
        <div className="w-full max-w-sm rounded-[28px] border border-[#0D3B38]/15 bg-white p-8 text-center shadow-[0_24px_55px_-15px_rgba(13,59,56,0.14)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308]">
            <Wrench size={28} />
          </div>

          <h2 className="mt-4 text-xl font-extrabold text-[#141413]">
            Mechanic Not Found
          </h2>

          <p className="mt-2 text-sm text-[#71717A]">{errorMessage}</p>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#EAB308]/45 bg-[#0D3B38] px-7 py-3 text-sm font-bold text-white shadow-[0_12px_26px_-8px_rgba(13,59,56,0.4)] transition hover:-translate-y-0.5 hover:bg-[#EAB308] hover:text-[#141413]"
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
    },
    {
      label: "Service Charges",
      value: formatPrice(mechanic.serviceCharges),
      icon: IndianRupee,
    },
    {
      label: "Customer Rating",
      value: `${averageRating} / 5`,
      icon: Star,
    },
    {
      label: "Repairs Done",
      value: mechanic.completedRepairs ?? 0,
      icon: CheckCircle,
    },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes mdSpringUp {
          0% {
            opacity: 0;
            transform: translateY(28px) scale(0.97);
          }
          70% {
            opacity: 1;
            transform: translateY(-3px) scale(1.003);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes mdFadeSlide {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes mdFloatSlow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }

        @keyframes mdShineSweep {
          0% { left: -120%; }
          55%, 100% { left: 150%; }
        }

        .md-shell {
          font-family: 'Sora', sans-serif;
          background: radial-gradient(circle at 12% 10%, #F0F5F3 0%, #FAF9F6 50%, #F5F2EA 100%);
          color: #141413;
        }

        .md-dots {
          background-image: radial-gradient(rgba(13, 59, 56, 0.09) 1px, transparent 1px);
          background-size: 26px 26px;
        }

        .md-card-enter {
          animation: mdSpringUp 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .md-stagger-1 { opacity: 0; animation: mdFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.1s forwards; }
        .md-stagger-2 { opacity: 0; animation: mdFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards; }
        .md-stagger-3 { opacity: 0; animation: mdFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.3s forwards; }
        .md-stagger-4 { opacity: 0; animation: mdFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.4s forwards; }

        .md-rating-float {
          animation: mdFloatSlow 3.8s ease-in-out infinite;
        }

        /* Stat Card Gold Underline Draw */
        .md-stat-tile {
          position: relative;
          overflow: hidden;
        }

        .md-stat-tile::after {
          content: "";
          position: absolute;
          left: 16px;
          right: 16px;
          bottom: 0;
          height: 2.5px;
          border-radius: 2px 2px 0 0;
          background: linear-gradient(90deg, #0D3B38, #EAB308);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .md-stat-tile:hover::after {
          transform: scaleX(1);
        }

        /* Luxury Pill CTA (Forest Teal -> Gold Sweep + Shimmer) */
        .md-cta-luxury {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1.5px solid rgba(234, 179, 8, 0.55);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }

        .md-cta-luxury::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }

        .md-cta-luxury:hover:not(:disabled)::before {
          transform: translateX(0);
        }

        .md-cta-luxury:hover:not(:disabled) {
          color: #141413;
          box-shadow: 0 18px 36px -10px rgba(217, 119, 6, 0.5);
        }

        .md-cta-luxury::after {
          content: "";
          position: absolute;
          top: 0;
          left: -120%;
          width: 60%;
          height: 100%;
          background: linear-gradient(
            120deg,
            transparent,
            rgba(255, 255, 255, 0.35),
            transparent
          );
          animation: mdShineSweep 3.4s infinite;
          z-index: 1;
          pointer-events: none;
        }

        .md-cta-luxury > * {
          position: relative;
          z-index: 2;
        }
      `}</style>

      <NavBar />

      <div className="md-shell relative min-h-screen overflow-x-hidden px-4 py-6 sm:py-8">
        <div className="md-dots pointer-events-none fixed inset-0 z-0" />

        <div className="relative z-10 mx-auto max-w-5xl">
          {/* Top Bar */}
          <div className="md-stagger-1 mb-5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="group inline-flex items-center gap-2 rounded-full border border-[#0D3B38]/18 bg-white/95 px-4 py-2 text-sm font-bold text-[#0D3B38] shadow-xs transition-all duration-250 hover:-translate-x-1 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-white hover:shadow-md"
            >
              <ArrowLeft
                size={16}
                strokeWidth={2.5}
                className="transition-transform duration-250 group-hover:-translate-x-0.5 group-hover:text-[#EAB308]"
              />
              Back to Mechanics
            </button>

            <span className="hidden items-center gap-2 rounded-full border border-[#EAB308]/45 bg-[#0D3B38] px-4 py-1.5 text-xs font-bold text-white shadow-xs sm:inline-flex">
              <ShieldCheck size={14} className="text-[#EAB308]" />
              Verified FixNear Specialist
            </span>
          </div>

          {/* Main Profile Card */}
          <div
            onMouseMove={handleHeroMouseMove}
            onMouseLeave={handleHeroMouseLeave}
            className="md-card-enter overflow-hidden rounded-[30px] border border-[#0D3B38]/14 bg-white shadow-[0_26px_65px_-16px_rgba(13,59,56,0.16)]"
          >
            {/* Slim Top Accent Line */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#0D3B38] via-[#EAB308] to-[#0D3B38]" />

            {/* Profile Header Content */}
            <div className="px-5 pb-6 pt-6 sm:px-8 sm:pt-8">
              <div
                style={{
                  transform: `perspective(1000px) rotateY(${heroTilt.x * 0.35}deg) rotateX(${heroTilt.y * 0.35}deg)`,
                  transition: "transform 0.2s ease-out",
                }}
                className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  {/* Avatar */}
                  <div className="shrink-0">
                    {user.profilePhoto ? (
                      <img
                        src={user.profilePhoto}
                        alt={user.name || "Mechanic"}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="h-24 w-24 rounded-3xl border-2 border-[#EAB308]/70 bg-[#FAF9F6] object-cover shadow-[0_12px_28px_-6px_rgba(13,59,56,0.2)] transition-transform duration-300 hover:scale-105 sm:h-28 sm:w-28"
                      />
                    ) : (
                      <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-2 border-[#EAB308]/70 bg-[#0D3B38] text-[#EAB308] shadow-[0_12px_28px_-6px_rgba(13,59,56,0.2)] transition-transform duration-300 hover:scale-105 sm:h-28 sm:w-28">
                        <UserRound size={42} />
                      </div>
                    )}
                  </div>

                  {/* Badges, Name & Shop */}
                  <div className="min-w-0">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      {mechanic.isApproved && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#EAB308]/50 bg-[#0D3B38] px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#FEF08A]">
                          <ShieldCheck size={12} className="text-[#EAB308]" />
                          VERIFIED
                        </span>
                      )}

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-extrabold tracking-wider ${
                          mechanic.isAvailable
                            ? "border border-[#10B981]/30 bg-[#10B981]/10 text-[#059669]"
                            : "border border-[#D97706]/30 bg-[#FEF3C7] text-[#B45309]"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            mechanic.isAvailable
                              ? "animate-ping bg-[#10B981]"
                              : "bg-[#D97706]"
                          }`}
                        />
                        {mechanic.isAvailable ? "AVAILABLE NOW" : "UNAVAILABLE"}
                      </span>
                    </div>

                    <h1 className="truncate text-2xl font-extrabold tracking-tight text-[#141413] sm:text-3xl">
                      {user.name || "Mechanic"}
                    </h1>

                    <p className="mt-0.5 text-sm font-bold text-[#0D3B38]">
                      {mechanic.shopName || "Authorized Repair Service"}
                    </p>

                    <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#71717A]">
                      <MapPin size={14} className="text-[#D97706]" />
                      {address.city || "Location not available"}
                      {address.state ? `, ${address.state}` : ""}
                    </div>
                  </div>
                </div>

                {/* Floating Gold Rating Pill */}
                <div className="md-rating-float flex items-center gap-3 self-start rounded-2xl border border-[#EAB308]/50 bg-[#FAF9F6] px-4 py-3 shadow-[0_12px_26px_-8px_rgba(217,119,6,0.22)] sm:self-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                    <Star size={19} fill="#EAB308" />
                  </div>

                  <div>
                    <p className="text-base font-extrabold leading-none text-[#141413]">
                      {averageRating}
                      <span className="text-xs font-semibold text-[#71717A]">
                        /5
                      </span>
                    </p>

                    <p className="mt-1 text-[11px] font-bold text-[#3F3F46]">
                      {totalReviews} Reviews
                    </p>
                  </div>
                </div>
              </div>

              {/* About */}
              <div className="md-stagger-1 mt-6 rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-4 sm:p-5">
                <h2 className="mb-1.5 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[1.6px] text-[#D97706]">
                  <Sparkles size={13} />
                  About Specialist
                </h2>

                <p className="text-sm leading-6 text-[#3F3F46]">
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
                      className="md-stat-tile group rounded-2xl border border-[#0D3B38]/12 bg-white p-4 shadow-[0_6px_18px_rgba(13,59,56,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0D3B38]/35 hover:shadow-[0_16px_30px_-10px_rgba(13,59,56,0.16)]"
                    >
                      <div className="mb-2.5 flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D3B38]/8 text-[#0D3B38] transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]">
                          <Icon size={17} />
                        </div>

                        <span className="text-xs font-semibold text-[#71717A]">
                          {stat.label}
                        </span>
                      </div>

                      <p className="break-words text-lg font-extrabold text-[#141413]">
                        {stat.value}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Details Grid */}
            <div className="md-stagger-3 grid gap-8 border-t border-[#0D3B38]/10 px-5 py-7 sm:px-8 md:grid-cols-2">
              {/* Left Column */}
              <div>
                {/* Services */}
                <div>
                  <div className="mb-3.5 flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                      <Wrench size={16} />
                    </div>

                    <h2 className="text-base font-extrabold text-[#141413]">
                      Services Offered
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {mechanic.services?.length > 0 ? (
                      mechanic.services.map((service, index) => (
                        <span
                          key={index}
                          className="rounded-full border border-[#0D3B38]/20 bg-[#0D3B38]/6 px-3.5 py-2 text-xs font-bold text-[#0D3B38] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308] hover:shadow-sm"
                        >
                          {service}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-[#71717A]">
                        No services listed.
                      </p>
                    )}
                  </div>
                </div>

                {/* Skills */}
                <div className="mt-7">
                  <div className="mb-3.5 flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAB308]/45 bg-[#FEFCE8] text-[#D97706]">
                      <Award size={16} />
                    </div>

                    <h2 className="text-base font-extrabold text-[#141413]">
                      Skills & Expertise
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {mechanic.skills?.length > 0 ? (
                      mechanic.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="rounded-full border border-[#0D3B38]/14 bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-[#3F3F46] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#EAB308] hover:bg-[#FEFCE8] hover:text-[#141413]"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-[#71717A]">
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
                  <h2 className="mb-3.5 text-base font-extrabold text-[#141413]">
                    Contact Information
                  </h2>

                  <div className="space-y-3">
                    <div className="group flex items-center gap-3.5 rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3.5 transition-all duration-250 hover:border-[#0D3B38]/35 hover:bg-white">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308] shadow-xs transition-transform duration-250 group-hover:scale-110">
                        <Phone size={16} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#71717A]">
                          Phone Number
                        </p>

                        <p className="break-all text-sm font-bold text-[#141413]">
                          {user.phone || "Not available"}
                        </p>
                      </div>
                    </div>

                    <div className="group flex items-center gap-3.5 rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3.5 transition-all duration-250 hover:border-[#0D3B38]/35 hover:bg-white">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308] shadow-xs transition-transform duration-250 group-hover:scale-110">
                        <Mail size={16} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#71717A]">
                          Email Address
                        </p>

                        <p className="break-all text-sm font-bold text-[#141413]">
                          {user.email || "Not available"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Address */}
                <div className="mt-6">
                  <h2 className="mb-3.5 text-base font-extrabold text-[#141413]">
                    Shop Address
                  </h2>

                  <div className="group flex items-start gap-3.5 rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3.5 transition-all duration-250 hover:border-[#0D3B38]/35 hover:bg-white">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308] shadow-xs transition-transform duration-250 group-hover:scale-110">
                      <MapPin size={17} />
                    </div>

                    <div>
                      <p className="text-sm font-medium leading-6 text-[#3F3F46]">
                        {fullAddress || "Address not available"}
                      </p>

                      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-bold text-[#0D3B38]">
                        <Navigation size={12} className="text-[#D97706]" />
                        Registered workshop location
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Reviews & Ratings */}
            <div className="md-stagger-4 border-t border-[#0D3B38]/10 px-5 py-7 sm:px-8">
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                  <MessageSquare size={16} />
                </div>

                <h2 className="text-base font-extrabold text-[#141413]">
                  Reviews & Ratings
                </h2>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {/* Rating Summary */}
                <div className="flex flex-col justify-center rounded-2xl border border-[#EAB308]/40 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] p-6 text-white shadow-[0_14px_30px_-10px_rgba(13,59,56,0.35)]">
                  <div className="flex items-center gap-4">
                    <h3 className="text-4xl font-extrabold text-[#EAB308]">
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
                                ? "#EAB308"
                                : "none"
                            }
                            className="text-[#EAB308] transition-transform duration-200 hover:scale-125"
                          />
                        ))}
                      </div>

                      <p className="mt-1 text-xs font-semibold text-white/70">
                        Out of 5 stars
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm font-bold text-[#FEF08A]">
                    Based on {totalReviews} Customer Reviews
                  </p>
                </div>

                {/* Customer Feedback */}
                <div className="rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-5">
                  <h3 className="mb-3 text-sm font-extrabold text-[#141413]">
                    Customer Feedback
                  </h3>

                  {reviewItems.length > 0 ? (
                    <div className="space-y-4">
                      {reviewItems.map((review, index) => (
                        <div
                          key={review._id || index}
                          className="border-b border-[#0D3B38]/10 pb-3 last:border-0 last:pb-0"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-[#141413]">
                              {review.user?.name || "Customer"}
                            </p>

                            <div className="inline-flex items-center gap-1 rounded-full bg-[#0D3B38] px-2.5 py-0.5">
                              <Star
                                size={11}
                                fill="#EAB308"
                                className="text-[#EAB308]"
                              />

                              <span className="text-xs font-bold text-[#FEF08A]">
                                {review.rating}/5
                              </span>
                            </div>
                          </div>

                          <p className="mt-2 text-xs leading-5 text-[#3F3F46]">
                            {review.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-6 text-center">
                      <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#0D3B38]/12 bg-white text-[#71717A]">
                        <MessageSquare size={21} />
                      </div>

                      <p className="text-sm font-bold text-[#141413]">
                        No reviews yet
                      </p>

                      <p className="mt-1 text-xs text-[#71717A]">
                        Customer feedback will appear here after completed jobs.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Luxury Booking Footer */}
            <div className="border-t border-[#0D3B38]/12 bg-gradient-to-r from-[#FAF9F6] via-[#F0F5F3] to-[#FAF9F6] px-5 py-5 sm:px-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-extrabold text-[#141413]">
                    Need a quick doorstep repair?
                  </h2>

                  <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                    Book {user.name || "this mechanic"} now for fast inspection
                    and service.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleBookService}
                  disabled={!mechanic.isAvailable}
                  className="md-cta-luxury group inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 text-sm font-bold shadow-[0_14px_30px_-8px_rgba(13,59,56,0.4)] hover:-translate-y-1 active:scale-98 disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0"
                >
                  <CalendarCheck
                    size={18}
                    className="transition-transform duration-300 group-hover:scale-110"
                  />

                  <span>
                    {mechanic.isAvailable
                      ? "Book Service Now"
                      : "Currently Unavailable"}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <p className="mt-4 text-center text-xs font-medium text-[#71717A]">
            Final service charges may depend on repair requirements and on-site
            inspection.
          </p>
        </div>
      </div>
    </>
  );
};
