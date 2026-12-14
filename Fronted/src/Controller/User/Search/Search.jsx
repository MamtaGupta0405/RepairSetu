import React, { useCallback, useEffect, useRef, useState } from "react";

import { useDispatch, useSelector } from "react-redux";
import { useSearchParams, useNavigate } from "react-router-dom";

import {
  Search as SearchIcon,
  MapPin,
  Loader2,
  AlertCircle,
  RefreshCw,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  Wrench,
  Radar,
  Compass,
} from "lucide-react";

import { NavBar } from "../../Navbar/NavBar";
import { Map } from "../Mechanic/Map";
import { NearbyMechanicCard } from "../Mechanic/NearbyMechanicCard";

import { searchNearbyMechanicsThunk } from "../../../Store/Mechanic/MechanicApi";

const LOCATION_STORAGE_KEY = "fixnear_user_location";

const SERVICE_KEYWORDS = [
  "Refrigerator",
  "Fridge",
  "AC",
  "Air Conditioner",
  "Washing Machine",
  "Washer",
  "TV",
  "Television",
  "Microwave",
  "Oven",
  "Water Purifier",
  "Water Filter",
  "Purifier",
  "RO",
  "Electrician",
  "Other Electronics",
];

const getDisplayKeyword = (query) => {
  const cleaned = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const ignoredWords = [
    "repair",
    "repairs",
    "service",
    "services",
    "near",
    "me",
    "nearby",
    "find",
    "search",
    "please",
    "for",
    "the",
    "my",
    "and",
  ];

  const words = cleaned
    .split(" ")
    .filter((word) => !ignoredWords.includes(word));

  const filteredQuery = words.join(" ");

  const matchedService = SERVICE_KEYWORDS.find((service) => {
    const normalizedService = service.toLowerCase();

    return (
      filteredQuery === normalizedService ||
      filteredQuery.includes(normalizedService)
    );
  });

  if (matchedService) {
    return matchedService;
  }

  return words
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export const Search = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const mapRef = useRef(null);

  const [searchParams] = useSearchParams();

  const searchQuery = searchParams.get("q")?.trim() || "";

  const displayKeyword = getDisplayKeyword(searchQuery);

  const {
    searchMechanics = [],
    searchLoading,
    searchError,
  } = useSelector((state) => state.mechanicReducer);

  const [location, setLocation] = useState(null);
  const [needsLocation, setNeedsLocation] = useState(false);

  const fetchMechanics = useCallback(
    (latitude, longitude) => {
      if (!searchQuery) return;

      setLocation({ latitude, longitude });
      setNeedsLocation(false);

      dispatch(
        searchNearbyMechanicsThunk({
          latitude,
          longitude,
          search: searchQuery,
        }),
      );
    },
    [dispatch, searchQuery],
  );

  const handleLocationSelect = useCallback(
    ({ latitude, longitude }) => {
      fetchMechanics(latitude, longitude);
    },
    [fetchMechanics],
  );

  useEffect(() => {
    if (!searchQuery) {
      setNeedsLocation(false);
      return;
    }

    try {
      const savedLocation = sessionStorage.getItem(LOCATION_STORAGE_KEY);

      if (savedLocation) {
        const parsed = JSON.parse(savedLocation);

        const latitude = Number(parsed?.position?.[0]);
        const longitude = Number(parsed?.position?.[1]);

        if (
          Number.isFinite(latitude) &&
          Number.isFinite(longitude) &&
          latitude >= -90 &&
          latitude <= 90 &&
          longitude >= -180 &&
          longitude <= 180
        ) {
          fetchMechanics(latitude, longitude);
          return;
        }
      }
    } catch (error) {
      console.error("Saved location error:", error);
    }

    setNeedsLocation(true);
  }, [searchQuery, fetchMechanics]);

  const handleRetry = () => {
    if (location) {
      fetchMechanics(location.latitude, location.longitude);
      return;
    }

    setNeedsLocation(true);
    mapRef.current?.openMap?.();
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        .srch-page {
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
          background: radial-gradient(circle at 15% 10%, #F0F5F3 0%, #FAF9F6 50%, #F5F2EA 100%);
          color: var(--ink);
        }

        .srch-dots {
          background-image: radial-gradient(rgba(13, 59, 56, 0.09) 1px, transparent 1px);
          background-size: 26px 26px;
        }

        .srch-orbit {
          animation: srchSpin 30s linear infinite;
        }

        .srch-orbit-rev {
          animation: srchSpin 20s linear infinite reverse;
        }

        @keyframes srchSpin {
          to { transform: rotate(360deg); }
        }

        .srch-rise {
          animation: srchRise 0.7s cubic-bezier(0.22, 1, 0.36, 1) backwards;
        }

        @keyframes srchRise {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* Luxury Pill Button (Forest Teal -> Gold Sweep) */
        .srch-pill-btn {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, var(--teal) 0%, var(--teal-mid) 100%);
          border: 1px solid rgba(234, 179, 8, 0.45);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }

        .srch-pill-btn::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .srch-pill-btn:hover::before {
          transform: translateX(0);
        }

        .srch-pill-btn:hover {
          transform: translateY(-2px);
          color: var(--ink);
          box-shadow: 0 16px 32px -10px rgba(217, 119, 6, 0.45);
        }

        .srch-pill-btn > * {
          position: relative;
          z-index: 1;
        }
      `}</style>

      <div className="srch-page relative min-h-screen overflow-x-hidden">
        <div className="srch-dots pointer-events-none fixed inset-0 z-0" />

        <NavBar />

        <main className="relative z-10 mx-auto max-w-[1350px] px-4 pb-16 pt-6 sm:px-6 lg:px-8">
          {/* HERO SEARCH HEADER */}
          <section className="srch-rise relative mb-6 overflow-hidden rounded-[30px] border border-[#EAB308]/25 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] p-5 text-white shadow-[0_24px_55px_-15px_rgba(13,59,56,0.42)] sm:p-8">
            {/* Gold Architectural Grid */}
            <div
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(234, 179, 8, 0.22) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />

            {/* Decorative Gold Orbit Rings */}
            <div className="srch-orbit pointer-events-none absolute -bottom-28 -right-24 h-72 w-72 rounded-full border border-dashed border-[#EAB308]/30" />
            <div className="srch-orbit-rev pointer-events-none absolute -bottom-16 -right-12 h-48 w-48 rounded-full border border-white/15" />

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
                    <SearchIcon size={13} className="text-[#EAB308]" />
                    Live Query Dispatch
                  </div>

                  <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-[34px] lg:leading-tight">
                    Mechanics for{" "}
                    <span className="text-[#EAB308] underline decoration-[#EAB308]/50 decoration-2 underline-offset-8">
                      {displayKeyword || "Your Search"}
                    </span>
                  </h1>

                  <p className="mt-2 max-w-xl text-xs leading-relaxed text-white/75 sm:text-sm">
                    Find verified repair professionals within 3 KM of your
                    doorstep location.
                  </p>
                </div>
              </div>

              {/* RIGHT BADGES */}
              <div className="flex flex-wrap items-center gap-3 self-start lg:self-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2 text-xs font-bold text-white backdrop-blur-md">
                  <Radar size={15} className="text-[#EAB308]" />3 KM Search
                  Radius
                </div>

                {!searchLoading && searchMechanics.length > 0 && (
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#EAB308]/50 bg-[#EAB308] px-4 py-2 text-xs font-extrabold text-[#141413] shadow-[0_8px_20px_rgba(234,179,8,0.28)]">
                    <ShieldCheck size={15} className="text-[#0D3B38]" />
                    {searchMechanics.length} Found
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* LOCATION PICKER TELEMETRY CARD */}
          <section
            style={{ animationDelay: "90ms" }}
            className="srch-rise mb-9 rounded-[26px] border border-[#0D3B38]/12 bg-white/95 p-4 shadow-[0_18px_40px_-15px_rgba(13,59,56,0.1)] backdrop-blur-md sm:p-6"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5 sm:items-center">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-sm">
                  <Compass size={21} />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-extrabold text-[#141413] sm:text-lg">
                      Your Search Location
                    </h2>
                    {location && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#059669]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                        Pin Active
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#71717A] sm:text-sm">
                    Search mechanics near your selected doorstep pin on the map.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
                <div className="rounded-full border border-[#0D3B38]/15 bg-[#FAF9F6] p-1"></div>

                {location && (
                  <button
                    type="button"
                    onClick={() => mapRef.current?.openMap?.()}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0D3B38]/20 bg-white px-4 py-2.5 text-xs font-bold text-[#0D3B38] shadow-xs transition-all duration-250 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-white sm:text-sm"
                  >
                    <MapPin size={15} className="text-[#D97706]" />
                    Change Location
                  </button>
                )}
              </div>
            </div>

            {needsLocation && (
              <div className="mt-4 rounded-2xl border border-[#EAB308]/45 bg-[#FEFCE8]/90 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                    <MapPin size={18} />
                  </div>

                  <div>
                    <p className="text-sm font-extrabold text-[#141413]">
                      Select your location
                    </p>

                    <p className="mt-0.5 text-xs text-[#3F3F46] sm:text-sm">
                      Please pick your location on the map above to discover
                      nearby mechanics.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* RESULTS HEADER */}
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[2px] text-[#D97706]">
                <span className="h-0.5 w-6 rounded-full bg-gradient-to-r from-[#0D3B38] to-[#EAB308]" />
                <Sparkles size={13} />
                Matched Professionals
              </div>

              <h2 className="text-2xl font-extrabold tracking-tight text-[#141413] sm:text-3xl">
                Matching <span className="text-[#0D3B38]">Mechanics.</span>
              </h2>

              <p className="mt-1 text-sm text-[#71717A]">
                {searchLoading
                  ? "Searching nearby mechanics..."
                  : `${searchMechanics.length} ${
                      searchMechanics.length === 1 ? "mechanic" : "mechanics"
                    } available near you`}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {!searchLoading && searchMechanics.length > 0 && (
                <div className="hidden items-center gap-3 rounded-2xl border border-[#0D3B38]/15 bg-white/95 px-4 py-2.5 shadow-[0_12px_28px_-10px_rgba(13,59,56,0.12)] sm:flex">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308]">
                    <Wrench size={17} />
                  </div>
                  <div>
                    <p className="text-base font-extrabold leading-none text-[#141413]">
                      {searchMechanics.length}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-[#71717A]">
                      Verified Results
                    </p>
                  </div>
                </div>
              )}

              {location && (
                <button
                  type="button"
                  onClick={handleRetry}
                  disabled={searchLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0D3B38]/20 bg-white px-5 py-2.5 text-xs font-bold text-[#0D3B38] shadow-xs transition-all duration-250 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-white disabled:opacity-50 sm:text-sm"
                >
                  <RefreshCw
                    size={15}
                    className={searchLoading ? "animate-spin" : ""}
                  />
                  Refresh Results
                </button>
              )}
            </div>
          </div>

          {/* LOADING */}
          {searchLoading && (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-[28px] border border-[#0D3B38]/12 bg-white/95 p-10 text-center shadow-[0_20px_45px_-15px_rgba(13,59,56,0.12)]">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-lg">
                <Loader2 className="animate-spin" size={30} />
              </div>

              <h3 className="text-lg font-extrabold text-[#141413]">
                Finding Nearby Mechanics...
              </h3>

              <p className="mt-1.5 max-w-md text-sm text-[#71717A]">
                Please wait while we scan for matching{" "}
                {displayKeyword ? displayKeyword.toLowerCase() : "repair"}{" "}
                experts around your location.
              </p>
            </div>
          )}

          {/* ERROR */}
          {!searchLoading && searchError && (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-[28px] border border-red-200/80 bg-white/95 p-8 text-center shadow-[0_20px_45px_-15px_rgba(220,38,38,0.08)]">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
                <AlertCircle size={32} />
              </div>

              <h3 className="text-xl font-extrabold text-[#141413]">
                Something Went Wrong
              </h3>

              <p className="mt-2 max-w-md text-sm text-red-600">
                {typeof searchError === "string"
                  ? searchError
                  : searchError?.message || "Unable to fetch search results."}
              </p>

              <button
                type="button"
                onClick={handleRetry}
                className="srch-pill-btn mt-6 inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold shadow-lg"
              >
                <RefreshCw size={16} />
                <span>Try Again</span>
              </button>
            </div>
          )}

          {/* EMPTY RESULTS */}
          {!searchLoading &&
            !searchError &&
            !needsLocation &&
            searchQuery &&
            searchMechanics.length === 0 && (
              <div className="flex min-h-[310px] flex-col items-center justify-center rounded-[28px] border border-[#0D3B38]/12 bg-white/95 p-10 text-center shadow-[0_20px_45px_-15px_rgba(13,59,56,0.08)]">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#0D3B38]/15 bg-[#FAF9F6] text-[#0D3B38]">
                  <SearchIcon size={28} />
                </div>

                <h3 className="mt-4 text-xl font-extrabold text-[#141413]">
                  No Mechanics Found
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#71717A]">
                  We couldn't find any matching mechanics within 3 KM. Try
                  another search term or select a different location.
                </p>

                <button
                  type="button"
                  onClick={() => mapRef.current?.openMap?.()}
                  className="srch-pill-btn mt-6 inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold shadow-lg"
                >
                  <MapPin size={16} />
                  <span>Change Location</span>
                </button>
              </div>
            )}

          {/* NEARBY MECHANIC CARDS */}
          {!searchLoading && !searchError && searchMechanics.length > 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {searchMechanics.map((item, index) => (
                <div
                  key={item.mechanic?._id || index}
                  style={{ animationDelay: `${index * 60}ms` }}
                  className="srch-rise"
                >
                  <NearbyMechanicCard
                    mechanic={item.mechanic}
                    address={item.address}
                    distance={item.distance}
                  />
                </div>
              ))}
            </div>
          )}

          {/* MISSING QUERY */}
          {!searchQuery && (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-[28px] border border-[#0D3B38]/12 bg-white/95 p-10 text-center shadow-[0_20px_45px_-15px_rgba(13,59,56,0.08)]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308]">
                <SearchIcon size={28} />
              </div>

              <h3 className="mt-4 text-xl font-extrabold text-[#141413]">
                Search Something
              </h3>

              <p className="mt-2 max-w-md text-sm text-[#71717A]">
                Please enter a service or repair keyword in the navbar search to
                find nearby experts.
              </p>
            </div>
          )}
        </main>
      </div>
    </>
  );
};
