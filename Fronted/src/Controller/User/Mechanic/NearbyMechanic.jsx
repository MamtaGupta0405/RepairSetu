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
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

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
            transform: translateY(26px) scale(0.97);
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

        .nm-section {
          --teal: #0D3B38;
          --teal-mid: #134E4A;
          --ink: #141413;
          --steel: #3F3F46;
          --muted: #71717A;
          --paper: #FAF9F6;
          --gold: #D97706;
          --gold-bright: #EAB308;
          --emerald: #10B981;

          font-family: 'Sora', sans-serif;
          background: radial-gradient(circle at 85% 15%, #F0F5F3 0%, #FAF9F6 55%, #F5F2EA 100%);
          color: var(--ink);
        }

        .nm-dots {
          background-image: radial-gradient(rgba(13, 59, 56, 0.085) 1px, transparent 1px);
          background-size: 26px 26px;
        }

        .nm-header-anim {
          animation: nmHeaderIn 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .nm-card-anim {
          opacity: 0;
          animation: nmCardCascade 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        /* Luxury Pill CTA (Forest Teal -> Gold Sweep) */
        .nm-pill-btn {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, var(--teal) 0%, var(--teal-mid) 100%);
          border: 1px solid rgba(234, 179, 8, 0.45);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }

        .nm-pill-btn::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .nm-pill-btn:hover::before {
          transform: translateX(0);
        }

        .nm-pill-btn:hover {
          transform: translateY(-2px);
          color: var(--ink);
          box-shadow: 0 16px 32px -10px rgba(217, 119, 6, 0.45);
        }

        .nm-pill-btn > * {
          position: relative;
          z-index: 1;
        }
      `}</style>

      <section className="nm-section relative w-full overflow-hidden px-4 py-10 sm:px-6 lg:px-8">
        <div className="nm-dots pointer-events-none absolute inset-0 z-0" />

        <div className="relative z-10 mx-auto w-full max-w-[1350px]">
          {/* HEADER */}
          <div className="nm-header-anim mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[2px] text-[#D97706]">
                <span className="h-0.5 w-6 rounded-full bg-gradient-to-r from-[#0D3B38] to-[#EAB308]" />
                <Sparkles size={13} />
                Doorstep Experts
              </div>

              <h2 className="text-2xl font-extrabold tracking-tight text-[#141413] sm:text-3xl">
                Nearby <span className="text-[#0D3B38]">Mechanics.</span>
              </h2>

              <p className="mt-1.5 text-xs font-medium text-[#71717A] sm:text-sm">
                {loading
                  ? "Scanning for verified technicians near your pin..."
                  : "Choose a trusted, background-verified mechanic for your repair needs."}
              </p>
            </div>

            <div className="inline-flex items-center gap-3 rounded-2xl border border-[#0D3B38]/15 bg-white/95 px-4 py-3 shadow-[0_12px_28px_-10px_rgba(13,59,56,0.14)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308]">
                <ShieldCheck size={18} />
              </div>
              <div>
                <p className="text-base font-extrabold leading-none text-[#141413]">
                  {count} Found
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#3F3F46]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                  Within 3 KM
                </p>
              </div>
            </div>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-[28px] border border-[#0D3B38]/12 bg-white/95 p-8 text-center shadow-[0_20px_45px_-15px_rgba(13,59,56,0.12)]">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-lg">
                <Loader2 size={30} className="animate-spin" />
              </div>
              <h3 className="text-lg font-extrabold text-[#141413]">
                Finding Nearby Mechanics...
              </h3>
              <p className="mt-1.5 max-w-md text-xs text-[#71717A] sm:text-sm">
                Searching for top-rated repair professionals around you.
              </p>
            </div>
          ) : errorMessage ? (
            /* ERROR */
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-[28px] border border-red-200/80 bg-white/95 p-8 text-center shadow-[0_20px_45px_-15px_rgba(220,38,38,0.08)]">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
                <AlertCircle size={30} />
              </div>

              <h3 className="text-xl font-extrabold text-[#141413]">
                Unable to Fetch Mechanics
              </h3>

              <p className="mt-2 max-w-md text-sm text-[#71717A]">
                {errorMessage}
              </p>

              <button
                type="button"
                onClick={handleRetry}
                className="nm-pill-btn mt-6 inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold shadow-lg"
              >
                <RefreshCw size={15} />
                <span>Try Again</span>
              </button>
            </div>
          ) : mechanics.length === 0 ? (
            /* NO MECHANICS */
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-[28px] border border-[#0D3B38]/12 bg-white/95 p-8 text-center shadow-[0_20px_45px_-15px_rgba(13,59,56,0.08)]">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#0D3B38]/15 bg-[#FAF9F6] text-[#0D3B38]">
                <Wrench size={28} />
              </div>

              <h3 className="text-xl font-extrabold text-[#141413]">
                No Mechanics Found
              </h3>

              <p className="mt-2 max-w-md text-sm text-[#71717A]">
                No mechanics are available within 3 km of your selected
                location. Try searching another area.
              </p>

              <button
                type="button"
                onClick={handleChangeLocation}
                className="nm-pill-btn mt-6 inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold shadow-lg"
              >
                <MapPin size={15} />
                <span>Change Location</span>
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
    </>
  );
};
