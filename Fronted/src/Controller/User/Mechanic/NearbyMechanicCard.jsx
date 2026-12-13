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
        @keyframes nmcShimmer {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .nmc-btn-shine::before {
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
          animation: nmcShimmer 3.2s infinite;
        }
      `}</style>

      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_10px_30px_rgba(37,99,235,0.06)] transition-all duration-300 ease-out hover:-translate-y-2 hover:border-blue-300 hover:shadow-[0_24px_50px_rgba(37,99,235,0.16)]"
      >
        {/* Top Gradient Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400" />

        {/* Cursor Spotlight Glow */}
        <div
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            opacity: spotlight.active ? 1 : 0,
            background: `radial-gradient(280px circle at ${spotlight.x}% ${spotlight.y}%, rgba(37, 99, 235, 0.08), transparent 70%)`,
          }}
        />

        <div className="relative z-20">
          {/* PROFILE HEADER */}
          <div className="relative overflow-hidden bg-gradient-to-br from-blue-50/95 via-sky-50/80 to-indigo-50/60 px-5 pb-5 pt-4">
            {/* Decorative Animated Orbit Ring */}
            <div className="pointer-events-none absolute -bottom-12 -right-12 h-32 w-32 rounded-full border border-dashed border-blue-300/50 transition-transform duration-700 ease-out group-hover:rotate-90 group-hover:scale-110" />

            {/* Top Row: Status + Rating */}
            <div className="mb-3.5 flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border bg-white/95 px-2.5 py-1 text-[10px] font-extrabold tracking-wide shadow-2xs ${
                  mechanic?.isAvailable
                    ? "border-emerald-200 text-emerald-700"
                    : "border-amber-200 text-amber-700"
                }`}
              >
                <span className="relative flex h-2 w-2">
                  {mechanic?.isAvailable && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  )}
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full ${
                      mechanic?.isAvailable ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                </span>
                {mechanic?.isAvailable ? "AVAILABLE" : "UNAVAILABLE"}
              </span>

              {rating != null && Number(rating) > 0 && (
                <div className="inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-slate-800 shadow-2xs">
                  <Star size={12} fill="#f59e0b" className="text-amber-500" />
                  <span>{Number(rating).toFixed(1)}</span>
                </div>
              )}
            </div>

            {/* Avatar + Name + Shop */}
            <div className="flex items-center gap-3.5">
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt={mechanicName}
                  className="h-16 w-16 shrink-0 rounded-2xl border-2 border-white object-cover shadow-[0_8px_20px_rgba(37,99,235,0.18)] transition-transform duration-300 group-hover:scale-105"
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
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-white bg-white text-blue-600 shadow-[0_8px_20px_rgba(37,99,235,0.15)] transition-transform duration-300 group-hover:scale-105"
              >
                <UserRound size={30} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="truncate text-base font-extrabold text-slate-900 transition-colors duration-200 group-hover:text-blue-700 sm:text-lg">
                    {mechanicName}
                  </h3>
                  {mechanic?.isApproved && (
                    <ShieldCheck
                      size={16}
                      className="shrink-0 text-blue-600"
                      title="Verified Mechanic"
                    />
                  )}
                </div>

                <p className="mt-0.5 truncate text-xs font-bold text-blue-600">
                  {mechanic?.shopName || "Repair Service"}
                </p>

                <div className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <MapPin size={13} className="shrink-0 text-blue-600" />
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
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
              <Wrench
                size={14}
                className="text-blue-600 transition-transform duration-300 group-hover:-rotate-12"
              />
              Services Offered
            </div>

            <div className="flex min-h-[30px] flex-wrap gap-1.5">
              {services.length > 0 ? (
                <>
                  {services.slice(0, 2).map((service, index) => (
                    <span
                      key={index}
                      className="rounded-lg border border-blue-100 bg-blue-50/80 px-2.5 py-1 text-[11px] font-bold text-blue-700 transition-colors duration-200 group-hover:border-blue-200 group-hover:bg-blue-50"
                    >
                      {service}
                    </span>
                  ))}

                  {services.length > 2 && (
                    <span className="rounded-lg border border-sky-100 bg-sky-50 px-2.5 py-1 text-[11px] font-extrabold text-sky-700">
                      +{services.length - 2} more
                    </span>
                  )}
                </>
              ) : (
                <span className="text-xs text-slate-400">
                  Services not specified
                </span>
              )}
            </div>

            {/* PRICE AND EXPERIENCE */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3 transition-all duration-250 group-hover:border-blue-100 group-hover:bg-blue-50/35">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <IndianRupee size={13} className="text-blue-600" />
                  Service Charges
                </div>

                <div className="text-base font-extrabold text-slate-900">
                  {formatPrice(mechanic?.serviceCharges)}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3 transition-all duration-250 group-hover:border-blue-100 group-hover:bg-blue-50/35">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <BriefcaseBusiness size={13} className="text-sky-600" />
                  Experience
                </div>

                <div className="text-base font-extrabold text-slate-900">
                  {mechanic?.experience != null
                    ? `${mechanic.experience} years`
                    : "Not specified"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="relative z-20 flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-3.5">
          <div className="flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 shadow-2xs">
            <Navigation size={13} className="shrink-0 text-blue-600" />
            <span>{formatDistance(distance)}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              navigate(`/mechanic-detail/${mechanic?._id}`);
            }}
            className="nmc-btn-shine relative inline-flex items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-xs font-bold text-white shadow-[0_8px_18px_rgba(37,99,235,0.26)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_26px_rgba(37,99,235,0.38)] active:scale-95"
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
