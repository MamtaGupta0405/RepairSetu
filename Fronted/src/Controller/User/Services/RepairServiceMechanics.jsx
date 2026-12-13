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
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#eef6ff] via-white to-[#f0f7ff]"
    >
      {/* Soft Ambient Background Blobs */}
      <div className="pointer-events-none fixed -left-24 -top-24 h-96 w-96 rounded-full bg-blue-400/15 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-24 -right-24 h-96 w-96 rounded-full bg-sky-400/15 blur-3xl" />

      <NavBar />

      {/* HERO LOCATION HEADER + BACK BUTTON + MAP */}
      <section className="relative z-10 mx-auto max-w-[1350px] px-4 pb-6 pt-6 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 p-5 text-white shadow-[0_20px_50px_rgba(37,99,235,0.22)] sm:p-7">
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
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  {selectedService || "All Services"}
                </div>

                <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl lg:text-3xl">
                  Find Mechanics Near You
                </h1>

                <p className="mt-1 text-xs text-sky-100 sm:text-sm">
                  Set your doorstep location to view verified{" "}
                  <span className="font-bold text-white">
                    {selectedService ? selectedService.toLowerCase() : "repair"}
                  </span>{" "}
                  specialists nearby.
                </p>
              </div>
            </div>

            {/* RIGHT SIDE: MAP PICKER + BADGES */}
            <div className="flex flex-wrap items-center gap-3 self-start lg:self-center">
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md">
                <MapPin size={15} className="text-sky-200" />3 KM Search Radius
              </div>

              <div className="rounded-2xl bg-white/95 p-1 shadow-md"></div>
            </div>
          </div>
        </div>
      </section>

      {/* ALL SERVICES */}
      <AllRepairServices />

      <main className="relative z-10 mx-auto max-w-[1350px] px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        {/* MECHANICS SECTION */}
        <section>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-blue-600">
                <Sparkles size={13} />
                Nearby Repair Experts
              </div>

              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Available Mechanics
                {selectedService && (
                  <span className="ml-2 text-lg font-bold text-blue-600 sm:text-xl">
                    · {selectedService}
                  </span>
                )}
              </h2>

              <p className="mt-1.5 text-sm text-slate-500">
                Compare distance, ratings, and book a verified professional
                instantly.
              </p>
            </div>

            {!serviceLoading && serviceMechanics.length > 0 && (
              <div className="flex items-center gap-3.5 rounded-2xl border border-blue-100 bg-white px-4 py-3 shadow-[0_10px_28px_rgba(37,99,235,0.08)]">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-sm">
                  <Wrench size={20} />
                </div>

                <div>
                  <p className="text-xl font-extrabold leading-none text-slate-900">
                    {serviceCount || serviceMechanics.length}
                  </p>

                  <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-slate-500">
                    <ShieldCheck size={13} className="text-blue-600" />
                    Verified Mechanics
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* LOADING */}
          {serviceLoading && (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-blue-100 bg-white/90 px-5 text-center shadow-[0_14px_35px_rgba(37,99,235,0.06)]">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-sky-100 text-blue-600 shadow-inner">
                <Loader2 size={32} className="animate-spin" />
              </div>

              <h3 className="text-lg font-extrabold text-slate-900">
                Finding Mechanics Near You...
              </h3>

              <p className="mt-1.5 max-w-md text-sm text-slate-500">
                Scanning for top-rated{" "}
                {selectedService ? selectedService.toLowerCase() : "repair"}{" "}
                experts within 3 km.
              </p>
            </div>
          )}

          {/* ERROR */}
          {!serviceLoading && serviceError && (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-red-100 bg-white px-5 text-center shadow-[0_14px_35px_rgba(239,68,68,0.06)]">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                <AlertCircle size={34} />
              </div>

              <h3 className="text-xl font-extrabold text-slate-900">
                Something Went Wrong
              </h3>

              <p className="mt-2 max-w-md text-sm text-red-500">
                {typeof serviceError === "string"
                  ? serviceError
                  : serviceError?.message || "Unable to find mechanics."}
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

          {/* MECHANIC CARDS */}
          {!serviceLoading && !serviceError && serviceMechanics.length > 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {serviceMechanics.map((item, index) => {
                const mechanic = item.mechanic || item;

                return (
                  <NearbyMechanicCard
                    key={mechanic?._id || item?._id || index}
                    mechanic={mechanic}
                    address={item.address}
                    distance={item.distance}
                  />
                );
              })}
            </div>
          )}

          {/* NEEDS LOCATION PROMPT */}
          {!serviceLoading && !serviceError && needsLocation && (
            <div className="flex min-h-[310px] flex-col items-center justify-center rounded-3xl border border-blue-100 bg-white px-5 text-center shadow-[0_14px_35px_rgba(37,99,235,0.06)]">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <MapPin size={30} />
              </div>

              <h3 className="text-xl font-extrabold text-slate-900">
                Location Required
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                Select your address on the map to discover nearby{" "}
                {selectedService ? selectedService.toLowerCase() : "repair"}{" "}
                mechanics.
              </p>

              <button
                type="button"
                onClick={() => mapRef.current?.openMap()}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(37,99,235,0.36)]"
              >
                <MapPin size={16} />
                Select Location
              </button>
            </div>
          )}

          {/* EMPTY STATE */}
          {!serviceLoading &&
            !serviceError &&
            !needsLocation &&
            serviceMechanics.length === 0 && (
              <div className="flex min-h-[310px] flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white px-5 text-center shadow-[0_14px_35px_rgba(15,23,42,0.04)]">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <Search size={30} />
                </div>

                <h3 className="text-xl font-extrabold text-slate-900">
                  No Mechanics Found
                </h3>

                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  No {selectedService.toLowerCase()} mechanics were found within
                  3 km of your current pin. Try selecting a nearby area.
                </p>

                <button
                  type="button"
                  onClick={() => mapRef.current?.openMap()}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(37,99,235,0.36)]"
                >
                  <MapPin size={16} />
                  Change Location
                </button>
              </div>
            )}
        </section>
      </main>
    </div>
  );
};
