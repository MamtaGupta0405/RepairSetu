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
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#eef6ff] via-white to-[#f0f7ff]"
    >
      {/* Soft Ambient Background Blobs */}
      <div className="pointer-events-none fixed -left-24 -top-24 h-96 w-96 rounded-full bg-blue-400/15 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-24 -right-24 h-96 w-96 rounded-full bg-sky-400/15 blur-3xl" />

      <NavBar />

      <main className="relative z-10 mx-auto max-w-[1350px] px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        {/* HERO SEARCH HEADER */}
        <section className="relative mb-7 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 p-5 text-white shadow-[0_20px_50px_rgba(37,99,235,0.22)] sm:p-7">
          {/* Decorative Orbit Rings */}
          <div className="pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 rounded-full border border-dashed border-white/25" />
          <div className="pointer-events-none absolute -bottom-14 -right-10 h-44 w-44 rounded-full border border-white/20" />

          <div className="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            {/* LEFT SIDE */}
            <div className="flex min-w-0 items-start gap-3.5 sm:items-center sm:gap-4">
              {/* BACK BUTTON */}
              <button
                type="button"
                onClick={() => navigate(-1)}
                title="Go Back"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-white backdrop-blur-md transition-all duration-200 hover:-translate-x-1 hover:bg-white hover:text-blue-600 hover:shadow-lg"
              >
                <ArrowLeft size={21} strokeWidth={2.5} />
              </button>

              {/* HEADING */}
              <div className="min-w-0">
                <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-bold text-sky-50 backdrop-blur-sm">
                  <SearchIcon size={13} />
                  Search Results
                </div>

                <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl lg:text-3xl">
                  Mechanics for{" "}
                  <span className="underline decoration-sky-200/80 decoration-2 underline-offset-4">
                    {displayKeyword || "Your Search"}
                  </span>
                </h1>

                <p className="mt-1.5 text-xs text-sky-100 sm:text-sm">
                  Find verified repair professionals within 3 KM of your
                  doorstep location.
                </p>
              </div>
            </div>

            {/* RIGHT BADGES */}
            <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md">
                <MapPin size={15} className="text-sky-200" />3 KM Search Radius
              </div>

              {!searchLoading && searchMechanics.length > 0 && (
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-blue-700 shadow-sm">
                  <ShieldCheck size={15} className="text-blue-600" />
                  {searchMechanics.length} Found
                </div>
              )}
            </div>
          </div>
        </section>

        {/* LOCATION PICKER CARD */}
        <section className="mb-8 rounded-3xl border border-blue-100/90 bg-white/95 p-4 shadow-[0_14px_35px_rgba(37,99,235,0.06)] backdrop-blur-sm sm:p-6">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <MapPin size={20} />
              </div>

              <div>
                <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
                  Your Search Location
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Search mechanics near your selected pin on the map.
                </p>
              </div>
            </div>

            {location && (
              <button
                type="button"
                onClick={() => mapRef.current?.openMap?.()}
                className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-blue-200 bg-blue-50/80 px-4 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100 sm:self-center sm:text-sm"
              >
                <MapPin size={15} />
                Change Location
              </button>
            )}
          </div>

          {needsLocation && (
            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/90 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <MapPin size={18} />
                </div>

                <div>
                  <p className="text-sm font-extrabold text-amber-900">
                    Select your location
                  </p>

                  <p className="mt-0.5 text-xs text-amber-700 sm:text-sm">
                    Please pick your location on the map to discover nearby
                    mechanics.
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* RESULTS HEADER */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-blue-600">
              <Sparkles size={13} />
              Matched Professionals
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Matching Mechanics
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {searchLoading
                ? "Searching nearby mechanics..."
                : `${searchMechanics.length} ${
                    searchMechanics.length === 1 ? "mechanic" : "mechanics"
                  } available near you`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {!searchLoading && searchMechanics.length > 0 && (
              <div className="hidden items-center gap-3 rounded-2xl border border-blue-100 bg-white px-4 py-2.5 shadow-xs sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-white">
                  <Wrench size={17} />
                </div>
                <div>
                  <p className="text-base font-extrabold leading-none text-slate-900">
                    {searchMechanics.length}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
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
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-xs font-bold text-blue-700 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 disabled:opacity-50 sm:text-sm"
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
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-blue-100 bg-white/95 p-10 text-center shadow-[0_14px_35px_rgba(37,99,235,0.06)]">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-sky-100 text-blue-600 shadow-inner">
              <Loader2 className="animate-spin" size={32} />
            </div>

            <h3 className="text-lg font-extrabold text-slate-900">
              Finding Nearby Mechanics...
            </h3>

            <p className="mt-1.5 max-w-md text-sm text-slate-500">
              Please wait while we scan for matching{" "}
              {displayKeyword ? displayKeyword.toLowerCase() : "repair"} experts
              around your location.
            </p>
          </div>
        )}

        {/* ERROR */}
        {!searchLoading && searchError && (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-red-100 bg-white p-8 text-center shadow-[0_14px_35px_rgba(239,68,68,0.06)]">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
              <AlertCircle size={34} />
            </div>

            <h3 className="text-xl font-extrabold text-slate-900">
              Something Went Wrong
            </h3>

            <p className="mt-2 max-w-md text-sm text-red-500">
              {typeof searchError === "string"
                ? searchError
                : searchError?.message || "Unable to fetch search results."}
            </p>

            <button
              type="button"
              onClick={handleRetry}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(37,99,235,0.36)]"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY RESULTS */}
        {!searchLoading &&
          !searchError &&
          !needsLocation &&
          searchQuery &&
          searchMechanics.length === 0 && (
            <div className="flex min-h-[310px] flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white p-10 text-center shadow-[0_14px_35px_rgba(15,23,42,0.04)]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <SearchIcon size={30} />
              </div>

              <h3 className="mt-4 text-xl font-extrabold text-slate-900">
                No Mechanics Found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                We couldn't find any matching mechanics within 3 KM. Try another
                search term or select a different location.
              </p>

              <button
                type="button"
                onClick={() => mapRef.current?.openMap?.()}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(37,99,235,0.36)]"
              >
                <MapPin size={16} />
                Change Location
              </button>
            </div>
          )}

        {/* NEARBY MECHANIC CARDS */}
        {!searchLoading && !searchError && searchMechanics.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {searchMechanics.map((item, index) => (
              <NearbyMechanicCard
                key={item.mechanic?._id || index}
                mechanic={item.mechanic}
                address={item.address}
                distance={item.distance}
              />
            ))}
          </div>
        )}

        {/* MISSING QUERY */}
        {!searchQuery && (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-blue-100 bg-white p-10 text-center shadow-[0_14px_35px_rgba(37,99,235,0.06)]">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <SearchIcon size={30} />
            </div>

            <h3 className="mt-4 text-xl font-extrabold text-slate-900">
              Search Something
            </h3>

            <p className="mt-2 max-w-md text-sm text-slate-500">
              Please enter a service or repair keyword in the navbar search to
              find nearby experts.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};
