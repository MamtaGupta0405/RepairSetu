import React, { useState } from "react";
import {
  MapPin,
  Navigation,
  ArrowRight,
  UserRound,
  Wrench,
  IndianRupee,
  BriefcaseBusiness,
  Star,
  ShieldCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export const NearbyMechanicCard = ({ mechanic, address, distance }) => {
  const user = mechanic?.user;
  const navigate = useNavigate();

  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

  const profilePhoto = user?.profilePhoto;
  const mechanicName = user?.name || "Mechanic";
  const rating = mechanic?.reviews?.averageRating ?? mechanic?.rating;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y, active: true });
  };

  const handleMouseLeave = () => {
    setSpotlight((prev) => ({ ...prev, active: false }));
  };

  const formatDistance = (dist) => {
    if (dist == null) return "Distance unavailable";

    return dist < 1000
      ? `${Math.round(dist)} m away`
      : `${(dist / 1000).toFixed(1)} km away`;
  };

  const formatPrice = (price) => {
    if (price == null || price === "") return "Not specified";

    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  const services = mechanic?.services || [];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes nmcShimmer {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .nmc-card {
          font-family: 'Sora', sans-serif;
        }

        /* Luxury Pill CTA (Forest Teal -> Metallic Gold Sweep + Shimmer) */
        .nmc-luxury-btn {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1px solid rgba(234, 179, 8, 0.5);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }

        .nmc-luxury-btn::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.48s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }

        .nmc-luxury-btn:hover::before {
          transform: translateX(0);
        }

        .nmc-luxury-btn:hover {
          color: #141413;
          box-shadow: 0 14px 28px -8px rgba(217, 119, 6, 0.45);
        }

        .nmc-luxury-btn::after {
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
          animation: nmcShimmer 3.2s infinite;
          z-index: 1;
          pointer-events: none;
        }

        .nmc-luxury-btn > * {
          position: relative;
          z-index: 2;
        }
      `}</style>

      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="nmc-card group relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] border border-[#0D3B38]/14 bg-white shadow-[0_14px_35px_-12px_rgba(13,59,56,0.1)] transition-all duration-300 ease-out hover:-translate-y-2 hover:border-[#EAB308]/70 hover:shadow-[0_26px_55px_-14px_rgba(13,59,56,0.22)]"
      >
        {/* Top Metallic Gold Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#0D3B38] via-[#EAB308] to-[#0D3B38]" />

        {/* Cursor Spotlight Glow */}
        <div
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            opacity: spotlight.active ? 1 : 0,
            background: `radial-gradient(290px circle at ${spotlight.x}% ${spotlight.y}%, rgba(234, 179, 8, 0.11), transparent 70%)`,
          }}
        />

        <div className="relative z-20">
          {/* PROFILE HEADER (Deep Forest Teal) */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] px-5 pb-5 pt-4 text-white">
            {/* Subtle Gold Dot Pattern */}
            <div
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(234, 179, 8, 0.28) 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            />

            {/* Decorative Animated Gold Orbit Ring */}
            <div className="pointer-events-none absolute -bottom-12 -right-12 h-32 w-32 rounded-full border border-dashed border-[#EAB308]/35 transition-transform duration-700 ease-out group-hover:rotate-90 group-hover:scale-110" />

            {/* Top Row: Status + Rating */}
            <div className="relative z-10 mb-3.5 flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold tracking-wider backdrop-blur-sm ${
                  mechanic?.isAvailable
                    ? "border-[#10B981]/40 bg-[#10B981]/15 text-[#A7F3D0]"
                    : "border-[#EAB308]/40 bg-[#EAB308]/15 text-[#FEF08A]"
                }`}
              >
                <span className="relative flex h-2 w-2">
                  {mechanic?.isAvailable && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75" />
                  )}
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full ${
                      mechanic?.isAvailable ? "bg-[#10B981]" : "bg-[#EAB308]"
                    }`}
                  />
                </span>
                {mechanic?.isAvailable ? "AVAILABLE" : "UNAVAILABLE"}
              </span>

              {rating != null && Number(rating) > 0 && (
                <div className="inline-flex items-center gap-1 rounded-full border border-[#EAB308]/50 bg-[#EAB308]/15 px-2.5 py-1 text-[11px] font-extrabold text-[#FEF08A] backdrop-blur-sm">
                  <Star size={12} fill="#EAB308" className="text-[#EAB308]" />
                  <span>{Number(rating).toFixed(1)}</span>
                </div>
              )}
            </div>

            {/* Avatar + Name + Shop */}
            <div className="relative z-10 flex items-center gap-3.5">
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt={mechanicName}
                  className="h-16 w-16 shrink-0 rounded-2xl border-2 border-[#EAB308]/70 bg-[#FAF9F6] object-cover shadow-[0_10px_22px_rgba(0,0,0,0.28)] transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    if (e.currentTarget.nextElementSibling) {
                      e.currentTarget.nextElementSibling.style.display = "flex";
                    }
                  }}
                />
              ) : null}

              <div
                style={{ display: profilePhoto ? "none" : "flex" }}
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-[#EAB308]/60 bg-[#FAF9F6] text-[#0D3B38] shadow-[0_10px_22px_rgba(0,0,0,0.25)] transition-transform duration-300 group-hover:scale-105"
              >
                <UserRound size={29} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="truncate text-base font-extrabold text-white transition-colors duration-200 group-hover:text-[#FEF08A] sm:text-lg">
                    {mechanicName}
                  </h3>
                  {mechanic?.isApproved && (
                    <ShieldCheck
                      size={16}
                      className="shrink-0 text-[#EAB308]"
                      title="Verified Mechanic"
                    />
                  )}
                </div>

                <p className="mt-0.5 truncate text-xs font-bold text-[#FEF08A]/90">
                  {mechanic?.shopName || "Repair Service"}
                </p>

                <div className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-white/75">
                  <MapPin size={13} className="shrink-0 text-[#EAB308]" />
                  <span className="truncate">
                    {address?.city || "Location unavailable"}
                    {address?.state ? `, ${address.state}` : ""}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* MAIN DETAILS */}
          <div className="p-5">
            {/* SERVICES */}
            <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0D3B38]">
              <Wrench
                size={13}
                className="text-[#D97706] transition-transform duration-300 group-hover:-rotate-12"
              />
              Services Offered
            </div>

            <div className="flex min-h-[30px] flex-wrap gap-1.5">
              {services.length > 0 ? (
                <>
                  {services.slice(0, 2).map((service, index) => (
                    <span
                      key={index}
                      className="rounded-full border border-[#0D3B38]/16 bg-[#0D3B38]/6 px-3 py-1 text-[11px] font-bold text-[#0D3B38] transition-colors duration-200 group-hover:border-[#0D3B38]/30 group-hover:bg-[#0D3B38]/10"
                    >
                      {service}
                    </span>
                  ))}

                  {services.length > 2 && (
                    <span className="rounded-full border border-[#EAB308]/45 bg-[#FEFCE8] px-2.5 py-1 text-[11px] font-extrabold text-[#B45309]">
                      +{services.length - 2} more
                    </span>
                  )}
                </>
              ) : (
                <span className="text-xs text-[#71717A]">
                  Services not specified
                </span>
              )}
            </div>

            {/* PRICE AND EXPERIENCE */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3 transition-all duration-250 group-hover:border-[#EAB308]/50 group-hover:bg-white">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#71717A]">
                  <IndianRupee size={13} className="text-[#0D3B38]" />
                  Service Charges
                </div>

                <div className="text-base font-extrabold text-[#141413]">
                  {formatPrice(mechanic?.serviceCharges)}
                </div>
              </div>

              <div className="rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3 transition-all duration-250 group-hover:border-[#EAB308]/50 group-hover:bg-white">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#71717A]">
                  <BriefcaseBusiness size={13} className="text-[#D97706]" />
                  Experience
                </div>

                <div className="text-base font-extrabold text-[#141413]">
                  {mechanic?.experience != null
                    ? `${mechanic.experience} years`
                    : "Not specified"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="relative z-20 flex items-center justify-between gap-3 border-t border-[#0D3B38]/10 bg-[#FAF9F6] px-5 py-3.5">
          <div className="flex items-center gap-1.5 rounded-full border border-[#0D3B38]/14 bg-white px-3 py-1.5 text-xs font-bold text-[#3F3F46] shadow-2xs">
            <Navigation size={13} className="shrink-0 text-[#D97706]" />
            <span>{formatDistance(distance)}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              navigate(`/mechanic-detail/${mechanic?._id}`);
            }}
            className="nmc-luxury-btn inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4.5 py-2.5 text-xs font-bold shadow-[0_10px_20px_-6px_rgba(13,59,56,0.35)] hover:-translate-y-0.5 active:scale-95"
          >
            <span>View Details</span>
            <ArrowRight
              size={14}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </button>
        </div>
      </div>
    </>
  );
};
