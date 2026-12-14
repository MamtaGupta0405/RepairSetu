import React, { useCallback, useEffect, useRef, useState } from "react";

import { NavBar } from "../../Navbar/NavBar";
import { useParams, useNavigate } from "react-router-dom";

import { NearbyMechanicCard } from "../Mechanic/NearbyMechanicCard";
import { Map } from "../Mechanic/Map";
import { AllRepairServices } from "./AllRepairServices";

import { getNearbyMechanicsByServiceThunk } from "../../../Store/Mechanic/MechanicApi";
import { useDispatch, useSelector } from "react-redux";

import {
  Wrench,
  MapPin,
  Loader2,
  Search,
  AlertCircle,
  RefreshCw,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  Radar,
} from "lucide-react";

const LOCATION_STORAGE_KEY = "fixnear_user_location";

export const RepairServiceMechanics = () => {
  const { service } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const mapRef = useRef(null);

  const [needsLocation, setNeedsLocation] = useState(false);

  const {
    serviceMechanics = [],
    serviceCount = 0,
    serviceLoading,
    serviceError,
  } = useSelector((state) => state.mechanicReducer);

  const selectedService = decodeURIComponent(service || "")
    .replace(/-/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());

  // Fetch mechanics according to selected service
  const fetchServiceMechanics = useCallback(
    (latitude, longitude) => {
      dispatch(
        getNearbyMechanicsByServiceThunk({
          latitude,
          longitude,
          service: selectedService,
          radius: 3000,
        }),
      );
    },
    [dispatch, selectedService],
  );

  // Handle location selected from map
  const handleLocationSelect = useCallback(
    ({ latitude, longitude }) => {
      setNeedsLocation(false);
      fetchServiceMechanics(latitude, longitude);
    },
    [fetchServiceMechanics],
  );

  // Check saved location
  useEffect(() => {
    let savedLocation = null;

    try {
      const saved = sessionStorage.getItem(LOCATION_STORAGE_KEY);

      if (saved) {
        savedLocation = JSON.parse(saved);
      }
    } catch (error) {
      console.error("Saved location error:", error);
    }

    const position = savedLocation?.position;

    const isValidLocation =
      Array.isArray(position) &&
      position.length === 2 &&
      Number.isFinite(Number(position[0])) &&
      Number.isFinite(Number(position[1])) &&
      Number(position[0]) >= -90 &&
      Number(position[0]) <= 90 &&
      Number(position[1]) >= -180 &&
      Number(position[1]) <= 180;

    if (isValidLocation) {
      setNeedsLocation(false);
      fetchServiceMechanics(Number(position[0]), Number(position[1]));
    } else {
      setNeedsLocation(true);
    }
  }, [fetchServiceMechanics]);

  // Retry fetching mechanics
  const handleRetry = () => {
    try {
      const saved = sessionStorage.getItem(LOCATION_STORAGE_KEY);

      if (!saved) {
        setNeedsLocation(true);
        mapRef.current?.openMap();
        return;
      }

      const parsed = JSON.parse(saved);
      const position = parsed?.position;

      const isValidLocation =
        Array.isArray(position) &&
        position.length === 2 &&
        Number.isFinite(Number(position[0])) &&
        Number.isFinite(Number(position[1])) &&
        Number(position[0]) >= -90 &&
        Number(position[0]) <= 90 &&
        Number(position[1]) >= -180 &&
        Number(position[1]) <= 180;

      if (!isValidLocation) {
        setNeedsLocation(true);
        mapRef.current?.openMap();
        return;
      }

      setNeedsLocation(false);
      fetchServiceMechanics(Number(position[0]), Number(position[1]));
    } catch (error) {
      console.error("Retry error:", error);
      setNeedsLocation(true);
      mapRef.current?.openMap();
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        .rsm-page {
          --teal: #0D3B38;
          --teal-dark: #072422;
          --teal-mid: #134E4A;
          --ink: #141413;
          --steel: #3F3F46;
          --muted: #71717A;
          --paper: #FAF9F6;
          --gold: #D97706;
          --gold-bright: #EAB308;
          --emerald: #10B981;

          font-family: 'Sora', sans-serif;
          background: radial-gradient(circle at 85% 8%, #F0F5F3 0%, #FAF9F6 50%, #F5F2EA 100%);
          color: var(--ink);
        }

        .rsm-dots {
          background-image: radial-gradient(rgba(13, 59, 56, 0.09) 1px, transparent 1px);
          background-size: 26px 26px;
        }

        .rsm-orbit {
          animation: rsmSpin 28s linear infinite;
        }

        .rsm-orbit-rev {
          animation: rsmSpin 19s linear infinite reverse;
        }

        @keyframes rsmSpin {
          to { transform: rotate(360deg); }
        }

        .rsm-hero-in {
          animation: rsmRise 0.75s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes rsmRise {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* Luxury Pill Action Button */
        .rsm-pill-btn {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, var(--teal) 0%, var(--teal-mid) 100%);
          border: 1px solid rgba(234, 179, 8, 0.45);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }

        .rsm-pill-btn::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .rsm-pill-btn:hover::before {
          transform: translateX(0);
        }

        .rsm-pill-btn:hover {
          transform: translateY(-2px);
          color: var(--ink);
          box-shadow: 0 16px 32px -10px rgba(217, 119, 6, 0.45);
        }

        .rsm-pill-btn > * {
          position: relative;
          z-index: 1;
        }

        .rsm-card-stagger {
          animation: rsmRise 0.6s cubic-bezier(0.22, 1, 0.36, 1) backwards;
        }
      `}</style>

      <div className="rsm-page relative min-h-screen overflow-x-hidden">
        <div className="rsm-dots pointer-events-none fixed inset-0 z-0" />

        <NavBar />

        {/* HERO LOCATION HEADER + BACK BUTTON + MAP */}
        <section className="rsm-hero-in relative z-10 mx-auto max-w-[1350px] px-4 pb-6 pt-6 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[30px] border border-[#EAB308]/25 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] p-5 text-white shadow-[0_24px_55px_-15px_rgba(13,59,56,0.42)] sm:p-8">
            {/* Subtle Gold Architectural Grid */}
            <div
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(234, 179, 8, 0.22) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />

            {/* Decorative Gold Orbit Rings */}
            <div className="rsm-orbit pointer-events-none absolute -bottom-28 -right-24 h-72 w-72 rounded-full border border-dashed border-[#EAB308]/30" />
            <div className="rsm-orbit-rev pointer-events-none absolute -bottom-16 -right-12 h-48 w-48 rounded-full border border-white/15" />

            <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
              {/* LEFT SIDE */}
              <div className="flex min-w-0 items-start gap-4 sm:items-center sm:gap-5">
                {/* BACK BUTTON */}
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  title="Go Back"
                  className="group flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#EAB308]/40 bg-white/10 text-white backdrop-blur-md transition-all duration-300 hover:-translate-x-1 hover:border-[#EAB308] hover:bg-[#EAB308] hover:text-[#141413] hover:shadow-[0_10px_24px_rgba(234,179,8,0.3)]"
                >
                  <ArrowLeft
                    size={20}
                    strokeWidth={2.5}
                    className="transition-transform duration-300 group-hover:-translate-x-0.5"
                  />
                </button>

                {/* HEADING */}
                <div className="min-w-0">
                  <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[#EAB308]/40 bg-[#EAB308]/12 px-3.5 py-1 text-xs font-bold tracking-wide text-[#FEF08A] backdrop-blur-sm">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]" />
                    {selectedService || "All Services"}
                  </div>

                  <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-[34px] lg:leading-tight">
                    Find Mechanics{" "}
                    <span className="text-[#EAB308]">Near You.</span>
                  </h1>

                  <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-white/75 sm:text-sm">
                    Set your doorstep location to view verified{" "}
                    <span className="font-bold text-white">
                      {selectedService
                        ? selectedService.toLowerCase()
                        : "repair"}
                    </span>{" "}
                    specialists nearby.
                  </p>
                </div>
              </div>

              {/* RIGHT SIDE: RADIUS BADGE + MAP PICKER */}
              <div className="flex flex-wrap items-center gap-3 self-start lg:self-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-md">
                  <Radar size={15} className="text-[#EAB308]" />3 KM Dispatch
                  Radius
                </div>

                <div className="rounded-full border border-[#EAB308]/40 bg-[#FAF9F6] p-1 shadow-[0_10px_25px_rgba(0,0,0,0.2)]"></div>
              </div>
            </div>
          </div>
        </section>

        {/* ALL SERVICES */}
        <AllRepairServices />

        <main className="relative z-10 mx-auto max-w-[1350px] px-4 pb-16 pt-9 sm:px-6 lg:px-8">
          {/* MECHANICS SECTION */}
          <section>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="mb-2 inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[2px] text-[#D97706]">
                  <span className="h-0.5 w-6 rounded-full bg-gradient-to-r from-[#0D3B38] to-[#EAB308]" />
                  <Sparkles size={13} />
                  Nearby Repair Experts
                </div>

                <h2 className="text-2xl font-extrabold tracking-tight text-[#141413] sm:text-3xl">
                  Available Mechanics
                  {selectedService && (
                    <span className="ml-2 text-lg font-bold text-[#0D3B38] sm:text-xl">
                      · {selectedService}
                    </span>
                  )}
                </h2>

                <p className="mt-1.5 text-sm text-[#71717A]">
                  Compare distance, ratings, and book a verified professional
                  instantly.
                </p>
              </div>

              {!serviceLoading && serviceMechanics.length > 0 && (
                <div className="flex items-center gap-3.5 rounded-2xl border border-[#0D3B38]/15 bg-white/95 px-4 py-3 shadow-[0_14px_30px_-10px_rgba(13,59,56,0.14)] backdrop-blur-md">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-sm">
                    <Wrench size={19} />
                  </div>

                  <div>
                    <p className="text-xl font-extrabold leading-none text-[#141413]">
                      {serviceCount || serviceMechanics.length}
                    </p>

                    <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#3F3F46]">
                      <ShieldCheck size={13} className="text-[#10B981]" />
                      Verified Mechanics
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* LOADING */}
            {serviceLoading && (
              <div className="flex min-h-[310px] flex-col items-center justify-center rounded-[28px] border border-[#0D3B38]/12 bg-white/90 px-5 text-center shadow-[0_20px_45px_-15px_rgba(13,59,56,0.12)] backdrop-blur-md">
                <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-lg">
                  <Loader2 size={30} className="animate-spin" />
                </div>

                <h3 className="text-lg font-extrabold text-[#141413]">
                  Finding Mechanics Near You...
                </h3>

                <p className="mt-1.5 max-w-md text-sm text-[#71717A]">
                  Scanning for top-rated{" "}
                  {selectedService ? selectedService.toLowerCase() : "repair"}{" "}
                  experts within 3 km.
                </p>
              </div>
            )}

            {/* ERROR */}
            {!serviceLoading && serviceError && (
              <div className="flex min-h-[310px] flex-col items-center justify-center rounded-[28px] border border-red-200/80 bg-white/95 px-5 text-center shadow-[0_20px_45px_-15px_rgba(220,38,38,0.08)]">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
                  <AlertCircle size={32} />
                </div>

                <h3 className="text-xl font-extrabold text-[#141413]">
                  Something Went Wrong
                </h3>

                <p className="mt-2 max-w-md text-sm text-red-600">
                  {typeof serviceError === "string"
                    ? serviceError
                    : serviceError?.message || "Unable to find mechanics."}
                </p>

                <button
                  type="button"
                  onClick={handleRetry}
                  className="rsm-pill-btn mt-6 inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold shadow-lg"
                >
                  <RefreshCw size={16} />
                  <span>Try Again</span>
                </button>
              </div>
            )}

            {/* MECHANIC CARDS */}
            {!serviceLoading &&
              !serviceError &&
              serviceMechanics.length > 0 && (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {serviceMechanics.map((item, index) => {
                    const mechanic = item.mechanic || item;

                    return (
                      <div
                        key={mechanic?._id || item?._id || index}
                        style={{ animationDelay: `${index * 60}ms` }}
                        className="rsm-card-stagger"
                      >
                        <NearbyMechanicCard
                          mechanic={mechanic}
                          address={item.address}
                          distance={item.distance}
                        />
                      </div>
                    );
                  })}
                </div>
              )}

            {/* NEEDS LOCATION PROMPT */}
            {!serviceLoading && !serviceError && needsLocation && (
              <div className="flex min-h-[320px] flex-col items-center justify-center rounded-[28px] border border-[#0D3B38]/12 bg-white/95 px-5 text-center shadow-[0_20px_45px_-15px_rgba(13,59,56,0.12)]">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-md">
                  <MapPin size={28} />
                </div>

                <h3 className="text-xl font-extrabold text-[#141413]">
                  Location Required
                </h3>

                <p className="mt-2 max-w-md text-sm leading-6 text-[#71717A]">
                  Select your address on the map to discover nearby{" "}
                  {selectedService ? selectedService.toLowerCase() : "repair"}{" "}
                  mechanics.
                </p>

                <button
                  type="button"
                  onClick={() => mapRef.current?.openMap()}
                  className="rsm-pill-btn mt-6 inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold shadow-lg"
                >
                  <MapPin size={16} />
                  <span>Select Location</span>
                </button>
              </div>
            )}

            {/* EMPTY STATE */}
            {!serviceLoading &&
              !serviceError &&
              !needsLocation &&
              serviceMechanics.length === 0 && (
                <div className="flex min-h-[320px] flex-col items-center justify-center rounded-[28px] border border-[#0D3B38]/12 bg-white/95 px-5 text-center shadow-[0_20px_45px_-15px_rgba(13,59,56,0.08)]">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#0D3B38]/15 bg-[#FAF9F6] text-[#0D3B38]">
                    <Search size={28} />
                  </div>

                  <h3 className="text-xl font-extrabold text-[#141413]">
                    No Mechanics Found
                  </h3>

                  <p className="mt-2 max-w-md text-sm leading-6 text-[#71717A]">
                    No {selectedService.toLowerCase()} mechanics were found
                    within 3 km of your current pin. Try selecting a nearby
                    area.
                  </p>

                  <button
                    type="button"
                    onClick={() => mapRef.current?.openMap()}
                    className="rsm-pill-btn mt-6 inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold shadow-lg"
                  >
                    <MapPin size={16} />
                    <span>Change Location</span>
                  </button>
                </div>
              )}
          </section>
        </main>
      </div>
    </>
  );
};
