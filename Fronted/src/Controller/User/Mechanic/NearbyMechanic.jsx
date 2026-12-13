import React from "react";

import { NearbyMechanicCard } from "./NearbyMechanicCard";

import { getNearbyMechanicsThunks } from "../../../Store/Mechanic/MechanicApi";

import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";

import {
  Loader2,
  Wrench,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
  MapPin,
  Sparkles,
} from "lucide-react";

export const NearbyMechanic = () => {
  const dispatch = useDispatch();

  const {
    mechanics = [],
    count = 0,
    loading = false,
    error = null,
  } = useSelector((state) => state.mechanicReducer);

  const errorMessage =
    typeof error === "string" ? error : error?.message || null;

  const handleRetry = async () => {
    try {
      const savedLocation = sessionStorage.getItem("fixnear_user_location");

      if (!savedLocation) {
        toast.error("Please select your location from the map first.");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const location = JSON.parse(savedLocation);

      if (
        !Array.isArray(location.position) ||
        location.position.length !== 2 ||
        !location.position.every(Number.isFinite)
      ) {
        toast.error("Invalid location. Please select your location again.");
        return;
      }

      const [latitude, longitude] = location.position;

      const result = await dispatch(
        getNearbyMechanicsThunks({
          latitude,
          longitude,
          radius: 3000,
        }),
      );

      if (getNearbyMechanicsThunks.fulfilled.match(result)) {
        const mechanicCount = result.payload?.count ?? 0;

        if (mechanicCount > 0) {
          toast.success(`${mechanicCount} mechanics found!`);
        } else {
          toast("No mechanics found within 3 KM.", {
            icon: "📍",
          });
        }
      } else {
        toast.error(
          result.payload ||
            result.error?.message ||
            "Unable to fetch mechanics.",
        );
      }
    } catch (error) {
      console.error("Retry mechanics error:", error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  const handleChangeLocation = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <section
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      className="w-full bg-gradient-to-b from-[#f4f9ff] via-white to-[#f8fbff] px-4 py-8 sm:px-6 lg:px-8"
    >
      <style>{`
        @keyframes nmHeaderIn {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes nmCardCascade {
          0% {
            opacity: 0;
            transform: translateY(28px) scale(0.96);
          }
          70% {
            opacity: 1;
            transform: translateY(-3px) scale(1.005);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .nm-header-anim {
          animation: nmHeaderIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .nm-card-anim {
          opacity: 0;
          animation: nmCardCascade 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <div className="mx-auto w-full max-w-[1350px]">
        {/* HEADER */}
        <div className="nm-header-anim mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-blue-600">
              <Sparkles size={13} className="animate-pulse" />
              Doorstep Experts
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Nearby Mechanics
            </h2>

            <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
              {loading
                ? "Scanning for verified technicians near your pin..."
                : "Choose a trusted, background-verified mechanic for your repair needs."}
            </p>
          </div>

          <div className="inline-flex items-center gap-2.5 rounded-2xl border border-blue-100 bg-white px-4 py-2.5 shadow-[0_8px_22px_rgba(37,99,235,0.08)] transition-transform duration-300 hover:-translate-y-0.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-white">
              <ShieldCheck size={16} />
            </div>
            <div>
              <p className="text-sm font-extrabold leading-none text-slate-900">
                {count} Found
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                Within 3 KM
              </p>
            </div>
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center rounded-3xl border border-blue-100 bg-white p-8 text-center shadow-[0_14px_35px_rgba(37,99,235,0.06)]">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-md">
              <Loader2 size={30} className="animate-spin" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900">
              Finding Nearby Mechanics...
            </h3>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Searching for top-rated repair professionals around you.
            </p>
          </div>
        ) : errorMessage ? (
          /* ERROR */
          <div className="flex min-h-[260px] flex-col items-center justify-center rounded-3xl border border-red-100 bg-white p-8 text-center shadow-[0_14px_35px_rgba(239,68,68,0.05)]">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
              <AlertCircle size={30} />
            </div>

            <h3 className="text-lg font-extrabold text-slate-900">
              Unable to Fetch Mechanics
            </h3>

            <p className="mt-1.5 max-w-md text-sm text-slate-500">
              {errorMessage}
            </p>

            <button
              type="button"
              onClick={handleRetry}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.25)] transition hover:-translate-y-0.5"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        ) : mechanics.length === 0 ? (
          /* NO MECHANICS */
          <div className="flex min-h-[260px] flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white p-8 text-center shadow-[0_14px_35px_rgba(15,23,42,0.04)]">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Wrench size={28} />
            </div>

            <h3 className="text-lg font-extrabold text-slate-900">
              No Mechanics Found
            </h3>

            <p className="mt-1.5 max-w-md text-sm text-slate-500">
              No mechanics are available within 3 km of your selected location.
              Try searching another area.
            </p>

            <button
              type="button"
              onClick={handleChangeLocation}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.25)] transition hover:-translate-y-0.5"
            >
              <MapPin size={15} />
              Change Location
            </button>
          </div>
        ) : (
          /* STAGGERED ANIMATED MECHANIC CARDS */
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {mechanics.map((item, index) => (
              <div
                key={item.mechanic?._id || item._id || index}
                style={{ animationDelay: `${Math.min(index * 90, 600)}ms` }}
                className="nm-card-anim"
              >
                <NearbyMechanicCard
                  mechanic={item.mechanic || item}
                  address={item.address}
                  distance={item.distance}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
