import React, { useCallback, useEffect, useRef, useState } from "react";

import {
  MapContainer,
  TileLayer,
  Circle,
  useMap,
  useMapEvents,
  ZoomControl,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import {
  MapPin,
  LocateFixed,
  Search,
  X,
  Layers,
  Loader2,
  Settings,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import toast from "react-hot-toast";

/* ------------------------------------------------------------------ */
/*  CONSTANTS & TILE CONFIG                                           */
/* ------------------------------------------------------------------ */

const DEFAULT_LOCATION = [19.1442, 72.9377]; // Bhandup / Central Mumbai belt
const CITY_ZOOM = 12;
const DEFAULT_ZOOM = 15;
const MIN_ZOOM = 11;
const MAX_ZOOM = 18;

// Mumbai & MMR bounding box (lon1, lat1, lon2, lat2) - used only to bias search
const MUMBAI_VIEWBOX = "72.74,18.88,73.12,19.32";

const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_KEY;
const MAPTILER_STYLE = "basic-v2";

const OSM_ATTRIBUTION =
  '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const MAPTILER_ATTRIBUTION =
  '© <a href="https://www.maptiler.com/copyright/">MapTiler</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const MAP_STYLES = {
  street: MAPTILER_KEY
    ? {
        url: `https://api.maptiler.com/maps/${MAPTILER_STYLE}/{z}/{x}/{y}.png?key=${MAPTILER_KEY}`,
        attribution: MAPTILER_ATTRIBUTION,
        tileSize: 512,
        zoomOffset: -1,
      }
    : {
        url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        attribution: OSM_ATTRIBUTION,
        tileSize: 256,
        zoomOffset: 0,
      },
  satellite: MAPTILER_KEY
    ? {
        url: `https://api.maptiler.com/maps/hybrid/{z}/{x}/{y}.jpg?key=${MAPTILER_KEY}`,
        attribution: MAPTILER_ATTRIBUTION,
        tileSize: 512,
        zoomOffset: -1,
      }
    : {
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        attribution: "Tiles © Esri",
        tileSize: 256,
        zoomOffset: 0,
      },
};

/* ------------------------------------------------------------------ */
/*  HELPERS                                                            */
/* ------------------------------------------------------------------ */

const hasValidCoord = (coord) =>
  Array.isArray(coord) &&
  coord.length === 2 &&
  Number.isFinite(Number(coord[0])) &&
  Number.isFinite(Number(coord[1])) &&
  !(Number(coord[0]) === 0 && Number(coord[1]) === 0);

const isSamePoint = (a, b) =>
  Math.abs(a[0] - b[0]) < 0.000001 && Math.abs(a[1] - b[1]) < 0.000001;

/* ------------------------------------------------------------------ */
/*  MAP HELPER COMPONENTS                                              */
/* ------------------------------------------------------------------ */

const MapSizeWatcher = () => {
  const map = useMap();

  useEffect(() => {
    const refresh = () => map.invalidateSize({ animate: false });

    refresh();

    const t1 = setTimeout(refresh, 150);
    const t2 = setTimeout(refresh, 500);

    let observer = null;

    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(refresh);
      observer.observe(map.getContainer());
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (observer) observer.disconnect();
    };
  }, [map]);

  return null;
};

const CenterTracker = ({ onChange, onDragStart, onDragEnd }) => {
  const draggingRef = useRef(false);

  const map = useMapEvents({
    dragstart() {
      draggingRef.current = true;
      onDragStart?.();
    },
    moveend() {
      if (!draggingRef.current) return;

      draggingRef.current = false;

      const c = map.getCenter();
      onChange?.([c.lat, c.lng]);
      onDragEnd?.();
    },
    click(e) {
      onChange?.([e.latlng.lat, e.latlng.lng]);
      map.panTo(e.latlng, { animate: true, duration: 0.4 });
    },
  });

  return null;
};

const MapViewport = ({ flyTarget, initialCenter }) => {
  const map = useMap();

  const flyRef = useRef(flyTarget);
  flyRef.current = flyTarget;

  // Intro animation: city view -> fly into the pin
  useEffect(() => {
    let t2;

    const t1 = setTimeout(() => {
      if (flyRef.current) return;

      map.invalidateSize({ animate: false });
      map.setView(initialCenter, CITY_ZOOM, { animate: false });

      t2 = setTimeout(() => {
        if (flyRef.current) return;

        map.flyTo(initialCenter, DEFAULT_ZOOM, {
          duration: 1.8,
          easeLinearity: 0.25,
        });
      }, 900);
    }, 80);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  // Fly to any new target
  useEffect(() => {
    if (!flyTarget) return;

    const timer = setTimeout(() => {
      map.invalidateSize({ animate: false });

      const center = L.latLng(flyTarget.position[0], flyTarget.position[1]);

      map.flyTo(center, flyTarget.zoom || DEFAULT_ZOOM, {
        duration: 1.2,
        easeLinearity: 0.25,
      });
    }, 80);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, flyTarget?.id]);

  return null;
};

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export const ShopLocationMap = ({ selectedPosition, onSelect, mapCenter }) => {
  const startCenter = hasValidCoord(selectedPosition)
    ? [Number(selectedPosition[0]), Number(selectedPosition[1])]
    : hasValidCoord(mapCenter)
      ? [Number(mapCenter[0]), Number(mapCenter[1])]
      : DEFAULT_LOCATION;

  const [position, setPosition] = useState(startCenter);
  const [locationAccuracy, setLocationAccuracy] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);
  const [mapStyle, setMapStyle] = useState("street");
  const [isDragging, setIsDragging] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const [currentLocationLoading, setCurrentLocationLoading] = useState(false);
  const [permissionDialog, setPermissionDialog] = useState(false);

  const [addressInfo, setAddressInfo] = useState({ title: "", full: "" });
  const [addressLoading, setAddressLoading] = useState(false);

  const locationLoadingRef = useRef(false);
  const detectRef = useRef(null);
  const positionRef = useRef(position);
  positionRef.current = position;

  /* ---------------- DETECT GPS LOCATION ---------------- */

  const detectCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      toast.error("Your browser does not support location.");
      return;
    }

    if (locationLoadingRef.current) return;

    locationLoadingRef.current = true;
    setCurrentLocationLoading(true);

    const toastId = toast.loading("Please allow location access...");

    navigator.geolocation.getCurrentPosition(
      (loc) => {
        const lat = loc.coords.latitude;
        const lng = loc.coords.longitude;
        const next = [lat, lng];

        setPosition(next);
        setLocationAccuracy(loc.coords.accuracy);
        setFlyTarget({ position: next, zoom: 17, id: Date.now() });
        onSelect?.(next);

        locationLoadingRef.current = false;
        setCurrentLocationLoading(false);

        toast.success("Current shop location pinned", { id: toastId });
      },
      (error) => {
        locationLoadingRef.current = false;
        setCurrentLocationLoading(false);

        if (error.code === 1) {
          toast.dismiss(toastId);
          setPermissionDialog(true);
          return;
        }

        if (error.code === 2) {
          toast.error("Location unavailable. Please try again.", {
            id: toastId,
          });
        } else {
          toast.error("Location request timed out. Please try again.", {
            id: toastId,
          });
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      },
    );
  }, [onSelect]);

  detectRef.current = detectCurrentLocation;

  /* ---------------- HANDLERS ---------------- */

  const handleCenterChange = useCallback(
    ([lat, lng]) => {
      const next = [lat, lng];
      setPosition(next);
      setLocationAccuracy(null);
      setShowResults(false);
      onSelect?.(next);
    },
    [onSelect],
  );

  const handleSelectSearchResult = (result) => {
    const lat = Number(result.lat);
    const lng = Number(result.lon);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    const next = [lat, lng];

    setPosition(next);
    setLocationAccuracy(null);
    setFlyTarget({ position: next, zoom: 16, id: Date.now() });
    onSelect?.(next);

    setSearchQuery(result.display_name?.split(",").slice(0, 2).join(", "));
    setSearchResults([]);
    setShowResults(false);
    toast.success("Shop location updated");
  };

  const handleTryAgain = () => {
    setPermissionDialog(false);
    detectCurrentLocation();
  };

  const handleUseMapInstead = () => {
    setPermissionDialog(false);
    toast("Move the map or search to pin your shop.", { icon: "📍" });
  };

  /* ---------------- EFFECTS ---------------- */

  // Sync when parent changes the position from outside (e.g. edit mode)
  useEffect(() => {
    if (!hasValidCoord(selectedPosition)) return;

    const next = [Number(selectedPosition[0]), Number(selectedPosition[1])];

    if (isSamePoint(next, positionRef.current)) return;

    setPosition(next);
    setLocationAccuracy(null);
    setFlyTarget({ position: next, zoom: DEFAULT_ZOOM, id: Date.now() });
  }, [selectedPosition]);

  // Auto-detect when the user allows permission from browser settings
  useEffect(() => {
    if (!permissionDialog || !navigator.permissions?.query) return;

    let status = null;
    let cancelled = false;

    const onChange = () => {
      if (status && status.state !== "denied") {
        setPermissionDialog(false);
        detectRef.current?.();
      }
    };

    navigator.permissions
      .query({ name: "geolocation" })
      .then((result) => {
        if (cancelled) return;
        status = result;
        result.onchange = onChange;
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (status) status.onchange = null;
    };
  }, [permissionDialog]);

  // Escape closes the permission dialog
  useEffect(() => {
    if (!permissionDialog) return;

    const handleEscape = (e) => {
      if (e.key === "Escape") setPermissionDialog(false);
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [permissionDialog]);

  // Fallback so map loader always clears smoothly
  useEffect(() => {
    if (mapReady) return;
    const timer = setTimeout(() => setMapReady(true), 3200);
    return () => clearTimeout(timer);
  }, [mapReady, mapStyle]);

  // Debounced address search (biased toward Mumbai / MMR, works across India)
  useEffect(() => {
    const query = searchQuery.trim();

    if (query.length < 3) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setSearching(true);

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=in&viewbox=${MUMBAI_VIEWBOX}&bounded=0&accept-language=en&q=${encodeURIComponent(
            query,
          )}`,
          { signal: controller.signal },
        );

        const data = await response.json();

        setSearchResults(Array.isArray(data) ? data : []);
        setShowResults(true);
      } catch (error) {
        if (error.name !== "AbortError") {
          setSearchResults([]);
        }
      } finally {
        setSearching(false);
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  // Reverse geocode
  useEffect(() => {
    const controller = new AbortController();

    setAddressLoading(true);

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=en&lat=${position[0]}&lon=${position[1]}`,
          { signal: controller.signal },
        );

        const data = await response.json();
        const a = data?.address || {};

        const title =
          a.neighbourhood ||
          a.suburb ||
          a.quarter ||
          a.city_district ||
          a.road ||
          a.village ||
          a.town ||
          a.city ||
          data?.display_name?.split(",")[0] ||
          "";

        setAddressInfo({
          title,
          full: data?.display_name || "",
        });
        setAddressLoading(false);
      } catch (error) {
        if (error.name !== "AbortError") {
          setAddressInfo({ title: "", full: "" });
          setAddressLoading(false);
        }
      }
    }, 600);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [position]);

  const currentTiles = MAP_STYLES[mapStyle];

  /* ---------------- UI ---------------- */

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        .fx-shop-map-wrap {
          font-family: 'Sora', sans-serif;
          position: relative;
          height: 100%;
          width: 100%;
          overflow: hidden;
          isolation: isolate;
          contain: strict;
          background: linear-gradient(110deg, #F1F6F4 30%, #FAF9F6 50%, #F1F6F4 70%);
          background-size: 200% 100%;
          animation: fxShopMapShimmer 1.6s linear infinite;
        }

        @keyframes fxShopMapShimmer {
          to { background-position: -200% 0; }
        }

        @keyframes fxShopOverlayFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes fxShopModalPop {
          0% { opacity: 0; transform: translateY(22px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }

        .fx-shop-map-wrap .leaflet-container {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 1;
          background: transparent;
          animation: none;
          font-family: inherit;
          cursor: grab;
        }

        .fx-shop-map-wrap .leaflet-container.leaflet-dragging {
          cursor: grabbing;
        }

        .fx-shop-map-loader {
          position: absolute;
          top: 50%;
          left: 50%;
          z-index: 1050;
          transform: translate(-50%, -50%) scale(1);
          display: inline-flex;
          align-items: center;
          gap: 10px;
          max-width: calc(100% - 32px);
          padding: 11px 20px;
          color: #0D3B38;
          background: rgba(255, 255, 255, 0.96);
          backdrop-filter: blur(8px);
          border: 1px solid #E2DFD7;
          border-radius: 999px;
          box-shadow: 0 12px 30px rgba(13, 59, 56, 0.18);
          font-size: 13px;
          font-weight: 800;
          white-space: nowrap;
          pointer-events: none;
          opacity: 1;
          visibility: visible;
          transition: opacity 0.3s ease, transform 0.3s ease, visibility 0.3s ease;
        }

        .fx-shop-map-loader.is-hidden {
          opacity: 0;
          visibility: hidden;
          transform: translate(-50%, -50%) scale(0.92);
        }

        /* Fixed Center Pin */
        .fx-shop-center-pin {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 0;
          height: 0;
          z-index: 1000;
          pointer-events: none;
        }

        .fx-shop-center-pin-body {
          position: absolute;
          left: 0;
          top: 0;
          width: 0;
          height: 0;
          transition: transform 0.2s ease;
        }

        .fx-shop-center-pin:not(.lifted) .fx-shop-center-pin-body {
          animation: fxShopPinDrop 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }

        @keyframes fxShopPinDrop {
          0% { transform: translateY(-16px); }
          60% { transform: translateY(3px); }
          100% { transform: translateY(0); }
        }

        @keyframes fxShopPinPulse {
          0% { transform: translate(-50%, -50%) scale(0.6); opacity: 0.7; }
          100% { transform: translate(-50%, -50%) scale(2.4); opacity: 0; }
        }

        .fx-shop-center-pin-pulse {
          position: absolute;
          left: 0;
          top: 0;
          width: 24px;
          height: 12px;
          border-radius: 50%;
          background: rgba(13, 59, 56, 0.45);
          animation: fxShopPinPulse 2s ease-out infinite;
        }

        .fx-shop-center-pin.lifted .fx-shop-center-pin-pulse {
          opacity: 0;
          animation: none;
        }

        .fx-shop-center-pin-head {
          position: absolute;
          left: -18px;
          top: -42px;
          box-sizing: border-box;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #072422, #0D3B38, #134E4A);
          border: 3px solid #EAB308;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          box-shadow: 0 8px 18px rgba(7, 36, 34, 0.42);
        }

        .fx-shop-center-pin-dot {
          width: 10px;
          height: 10px;
          background: #EAB308;
          border-radius: 50%;
        }

        .fx-shop-center-pin-shadow {
          position: absolute;
          left: -8px;
          top: -3px;
          width: 16px;
          height: 6px;
          background: rgba(7, 36, 34, 0.32);
          border-radius: 50%;
          transition: all 0.2s ease;
        }

        .fx-shop-center-pin-tip {
          position: absolute;
          left: 0;
          top: -96px;
          transform: translateX(-50%);
          white-space: nowrap;
          padding: 8px 14px;
          color: #ffffff;
          background: #072422;
          border: 1px solid rgba(234, 179, 8, 0.4);
          border-radius: 10px;
          font-size: 11.5px;
          font-weight: 800;
          letter-spacing: 0.1px;
          box-shadow: 0 8px 20px rgba(7, 36, 34, 0.32);
          transition: opacity 0.2s ease, transform 0.2s ease;
        }

        .fx-shop-center-pin-tip::after {
          content: "";
          position: absolute;
          left: 50%;
          bottom: -5px;
          width: 10px;
          height: 10px;
          background: #072422;
          transform: translateX(-50%) rotate(45deg);
        }

        .fx-shop-center-pin.lifted .fx-shop-center-pin-body {
          transform: translateY(-14px);
        }

        .fx-shop-center-pin.lifted .fx-shop-center-pin-shadow {
          transform: scale(0.6);
          opacity: 0.5;
        }

        .fx-shop-center-pin.lifted .fx-shop-center-pin-tip {
          opacity: 0;
          transform: translateX(-50%) translateY(-4px);
        }

        /* Leaflet Zoom Control */
        .fx-shop-map-wrap .leaflet-control-zoom {
          margin: 14px 14px 0 0 !important;
          border: 1px solid #E2DFD7 !important;
          border-radius: 13px !important;
          overflow: hidden;
          box-shadow: 0 6px 18px rgba(13, 59, 56, 0.14) !important;
        }

        .fx-shop-map-wrap .leaflet-control-zoom a {
          width: 38px !important;
          height: 38px !important;
          line-height: 38px !important;
          color: #0D3B38 !important;
          background: #ffffff !important;
          font-size: 20px !important;
          border-bottom: 1px solid #E2DFD7 !important;
        }

        .fx-shop-map-wrap .leaflet-control-zoom a:hover {
          color: #EAB308 !important;
          background: #0D3B38 !important;
        }

        .fx-shop-map-wrap .leaflet-control-attribution {
          font-size: 10px;
          background: rgba(255, 255, 255, 0.88);
        }

        /* Search Box */
        .fx-shop-search-box {
          position: absolute;
          top: 14px;
          left: 14px;
          z-index: 1000;
          width: min(420px, calc(100% - 76px));
        }

        .fx-shop-search-wrap {
          position: relative;
          display: flex;
          align-items: center;
          background: #ffffff;
          border: 1px solid #E2DFD7;
          border-radius: 14px;
          box-shadow: 0 8px 24px rgba(13, 59, 56, 0.14);
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .fx-shop-search-wrap:focus-within {
          border-color: #0D3B38;
          box-shadow: 0 10px 28px rgba(13, 59, 56, 0.22);
        }

        .fx-shop-search-wrap > svg {
          position: absolute;
          left: 14px;
          color: #0D3B38;
          pointer-events: none;
        }

        .fx-shop-search-input {
          width: 100%;
          height: 46px;
          padding: 0 42px 0 42px;
          color: #141413;
          background: transparent;
          border: none;
          outline: none;
          font-size: 13.5px;
          font-weight: 600;
        }

        .fx-shop-search-input::placeholder {
          color: #71717A;
          font-weight: 500;
        }

        .fx-shop-search-clear {
          position: absolute;
          right: 10px;
          width: 26px;
          height: 26px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #0D3B38;
          background: #F1F6F4;
          border: none;
          border-radius: 50%;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .fx-shop-search-clear:hover {
          color: #EAB308;
          background: #0D3B38;
        }

        .fx-shop-search-results {
          margin-top: 8px;
          max-height: 230px;
          overflow-y: auto;
          background: #ffffff;
          border: 1px solid #E2DFD7;
          border-radius: 14px;
          box-shadow: 0 12px 30px rgba(13, 59, 56, 0.18);
        }

        .fx-shop-search-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          width: 100%;
          padding: 11px 14px;
          text-align: left;
          color: #141413;
          background: #ffffff;
          border: none;
          border-bottom: 1px solid #E2DFD7;
          font-size: 13px;
          line-height: 1.4;
          cursor: pointer;
          transition: background 0.15s ease;
        }

        .fx-shop-search-item:last-child {
          border-bottom: none;
        }

        .fx-shop-search-item:hover {
          background: #F1F6F4;
        }

        .fx-shop-search-item svg {
          flex-shrink: 0;
          margin-top: 2px;
          color: #D97706;
        }

        .fx-shop-search-empty {
          padding: 14px;
          color: #71717A;
          font-size: 13px;
          text-align: center;
        }

        /* Map Tools & Current Location Pill */
        .fx-shop-map-tools {
          position: absolute;
          right: 14px;
          bottom: 24px;
          z-index: 1000;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .fx-shop-tool-btn {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #0D3B38;
          background: #ffffff;
          border: 1px solid #E2DFD7;
          border-radius: 12px;
          box-shadow: 0 6px 18px rgba(13, 59, 56, 0.16);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .fx-shop-tool-btn:hover,
        .fx-shop-tool-btn.active {
          color: #EAB308;
          background: #0D3B38;
          border-color: #0D3B38;
        }

        .fx-shop-locate-pill {
          position: absolute;
          left: 50%;
          bottom: 24px;
          z-index: 1000;
          transform: translateX(-50%);
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 11px 19px;
          color: #ffffff;
          background: linear-gradient(135deg, #072422, #0D3B38, #134E4A);
          border: 1px solid rgba(234, 179, 8, 0.45);
          border-radius: 999px;
          box-shadow: 0 8px 22px rgba(7, 36, 34, 0.28);
          font-size: 13.5px;
          font-weight: 800;
          white-space: nowrap;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .fx-shop-locate-pill svg {
          color: #EAB308;
        }

        .fx-shop-locate-pill:hover {
          transform: translateX(-50%) translateY(-2px);
          box-shadow: 0 12px 26px rgba(7, 36, 34, 0.36);
        }

        .fx-shop-locate-pill:disabled {
          opacity: 0.75;
          cursor: not-allowed;
        }

        /* Address card */
        .fx-shop-addr-card {
          position: absolute;
          left: 50%;
          bottom: 80px;
          z-index: 1000;
          transform: translateX(-50%);
          width: min(440px, calc(100% - 140px));
          padding: 10px 14px;
          background: rgba(255, 255, 255, 0.96);
          backdrop-filter: blur(8px);
          border: 1px solid #E2DFD7;
          border-radius: 14px;
          box-shadow: 0 8px 24px rgba(13, 59, 56, 0.16);
          pointer-events: none;
          transition: opacity 0.2s ease;
        }

        .fx-shop-addr-card.loading {
          opacity: 0.6;
        }

        .fx-shop-addr-label {
          display: block;
          margin-bottom: 3px;
          color: #0D3B38;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.8px;
        }

        .fx-shop-addr-main {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #141413;
          font-size: 14.5px;
          font-weight: 800;
          line-height: 1.25;
        }

        .fx-shop-addr-main svg {
          flex-shrink: 0;
          color: #D97706;
        }

        .fx-shop-addr-full {
          margin-top: 3px;
          padding-left: 23px;
          color: #71717A;
          font-size: 11.5px;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .fx-shop-addr-warning {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 6px;
          color: #92400E;
          font-size: 11.5px;
          font-weight: 700;
        }

        .fx-shop-spin {
          animation: fxShopSpin 1s linear infinite;
        }

        @keyframes fxShopSpin {
          to { transform: rotate(360deg); }
        }

        /* Permission dialog */
        .fx-shop-perm-overlay {
          font-family: 'Sora', sans-serif;
          position: fixed;
          inset: 0;
          z-index: 10050;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          background: rgba(7, 36, 34, 0.65);
          backdrop-filter: blur(6px);
          animation: fxShopOverlayFade 0.2s ease-out forwards;
        }

        .fx-shop-perm-card {
          position: relative;
          width: 100%;
          max-width: 440px;
          padding: 28px 24px 22px;
          text-align: center;
          background: #ffffff;
          border: 1px solid #E2DFD7;
          border-radius: 24px;
          box-shadow: 0 25px 75px rgba(7, 36, 34, 0.38);
          animation: fxShopModalPop 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .fx-shop-perm-close {
          position: absolute;
          top: 14px;
          right: 14px;
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #0D3B38;
          background: #F1F6F4;
          border: 1px solid #E2DFD7;
          border-radius: 50%;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .fx-shop-perm-close:hover {
          color: #EAB308;
          background: #0D3B38;
        }

        .fx-shop-perm-icon {
          width: 64px;
          height: 64px;
          margin: 0 auto 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #EAB308;
          background: linear-gradient(135deg, #072422, #0D3B38, #134E4A);
          border: 1px solid rgba(234, 179, 8, 0.4);
          border-radius: 20px;
          box-shadow: 0 10px 24px rgba(13, 59, 56, 0.22);
        }

        .fx-shop-perm-card h3 {
          margin: 0 0 8px;
          color: #141413;
          font-size: 20px;
          font-weight: 800;
        }

        .fx-shop-perm-card > p {
          margin: 0 0 16px;
          color: #71717A;
          font-size: 13.5px;
          line-height: 1.6;
        }

        .fx-shop-perm-steps {
          margin: 0 0 18px;
          padding: 13px 15px;
          text-align: left;
          list-style: none;
          background: #FAF9F6;
          border: 1px solid #E2DFD7;
          border-radius: 14px;
          counter-reset: step;
        }

        .fx-shop-perm-steps li {
          position: relative;
          padding: 5px 0 5px 32px;
          color: #3F3F46;
          font-size: 13px;
          line-height: 1.5;
          counter-increment: step;
        }

        .fx-shop-perm-steps li::before {
          content: counter(step);
          position: absolute;
          left: 0;
          top: 5px;
          width: 22px;
          height: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #EAB308;
          background: #0D3B38;
          border-radius: 50%;
          font-size: 11.5px;
          font-weight: 800;
        }

        .fx-shop-perm-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .fx-shop-perm-primary,
        .fx-shop-perm-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 45px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .fx-shop-perm-primary {
          color: #ffffff;
          background: linear-gradient(135deg, #072422, #0D3B38, #134E4A);
          border: 1px solid rgba(234, 179, 8, 0.4);
          box-shadow: 0 8px 20px rgba(13, 59, 56, 0.24);
        }

        .fx-shop-perm-primary svg {
          color: #EAB308;
        }

        .fx-shop-perm-primary:hover {
          transform: translateY(-1px);
        }

        .fx-shop-perm-secondary {
          color: #0D3B38;
          background: #ffffff;
          border: 1px solid #E2DFD7;
        }

        .fx-shop-perm-secondary:hover {
          background: #F1F6F4;
          border-color: #0D3B38;
        }

        .fx-shop-perm-note {
          margin-top: 12px;
          color: #71717A;
          font-size: 11.5px;
        }

        @media (max-width: 700px) {
          .fx-shop-search-input {
            height: 42px;
            font-size: 13px;
          }

          .fx-shop-map-tools {
            right: 10px;
            bottom: 18px;
          }

          .fx-shop-locate-pill {
            bottom: 18px;
            padding: 9px 14px;
            font-size: 12px;
          }

          .fx-shop-addr-card {
            bottom: 68px;
            width: calc(100% - 24px);
          }
        }
      `}</style>

      <div className="fx-shop-map-wrap">
        <MapContainer
          center={position}
          zoom={CITY_ZOOM}
          minZoom={MIN_ZOOM}
          maxZoom={MAX_ZOOM}
          scrollWheelZoom="center"
          touchZoom="center"
          doubleClickZoom="center"
          zoomControl={false}
          zoomSnap={0.5}
          zoomDelta={0.5}
          style={{ position: "absolute", inset: 0 }}
        >
          <TileLayer
            key={mapStyle}
            attribution={currentTiles.attribution}
            url={currentTiles.url}
            tileSize={currentTiles.tileSize}
            zoomOffset={currentTiles.zoomOffset}
            minZoom={MIN_ZOOM}
            maxZoom={MAX_ZOOM}
            keepBuffer={4}
            eventHandlers={{
              load: () => setMapReady(true),
            }}
          />

          <ZoomControl position="topright" />
          <MapSizeWatcher />

          <MapViewport flyTarget={flyTarget} initialCenter={position} />

          <CenterTracker
            onChange={handleCenterChange}
            onDragStart={() => setIsDragging(true)}
            onDragEnd={() => setIsDragging(false)}
          />

          {!isDragging &&
            locationAccuracy !== null &&
            locationAccuracy < 2000 && (
              <Circle
                center={position}
                radius={locationAccuracy}
                pathOptions={{
                  color: "#0D3B38",
                  weight: 1.5,
                  opacity: 0.65,
                  fillColor: "#0D3B38",
                  fillOpacity: 0.12,
                }}
              />
            )}
        </MapContainer>

        {/* Centered Map Loader */}
        <div className={`fx-shop-map-loader ${mapReady ? "is-hidden" : ""}`}>
          <Loader2 size={16} className="fx-shop-spin text-[#D97706]" />
          <span>Loading map tiles...</span>
        </div>

        {/* Fixed Center Pin */}
        <div className={`fx-shop-center-pin ${isDragging ? "lifted" : ""}`}>
          <div className="fx-shop-center-pin-tip">
            Move map to adjust shop location
          </div>

          <div className="fx-shop-center-pin-pulse" />
          <div className="fx-shop-center-pin-shadow" />

          <div className="fx-shop-center-pin-body">
            <div className="fx-shop-center-pin-head">
              <div className="fx-shop-center-pin-dot" />
            </div>
          </div>
        </div>

        {/* Search Box */}
        <div className="fx-shop-search-box">
          <div className="fx-shop-search-wrap">
            {searching ? (
              <Loader2 size={18} className="fx-shop-spin" />
            ) : (
              <Search size={18} />
            )}

            <input
              className="fx-shop-search-input"
              type="text"
              value={searchQuery}
              placeholder="Search Bhandup, area, street or landmark..."
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
            />

            {searchQuery && (
              <button
                type="button"
                className="fx-shop-search-clear"
                aria-label="Clear search"
                onClick={() => {
                  setSearchQuery("");
                  setSearchResults([]);
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {showResults && searchQuery.trim().length >= 3 && (
            <div className="fx-shop-search-results">
              {searchResults.length > 0
                ? searchResults.map((result) => (
                    <button
                      type="button"
                      key={result.place_id}
                      className="fx-shop-search-item"
                      onClick={() => handleSelectSearchResult(result)}
                    >
                      <MapPin size={16} />
                      <span>{result.display_name}</span>
                    </button>
                  ))
                : !searching && (
                    <div className="fx-shop-search-empty">No places found</div>
                  )}
            </div>
          )}
        </div>

        {/* Map Style Toggle */}
        <div className="fx-shop-map-tools">
          <button
            type="button"
            className={`fx-shop-tool-btn ${
              mapStyle === "satellite" ? "active" : ""
            }`}
            title="Switch map style"
            onClick={() => {
              setMapReady(false);
              setMapStyle((prev) =>
                prev === "street" ? "satellite" : "street",
              );
            }}
          >
            <Layers size={19} />
          </button>
        </div>

        {/* Selected address card */}
        <div className={`fx-shop-addr-card ${addressLoading ? "loading" : ""}`}>
          <span className="fx-shop-addr-label">SHOP LOCATION</span>

          <div className="fx-shop-addr-main">
            <MapPin size={16} />
            <span>
              {addressInfo.title ||
                (addressLoading ? "Finding your area..." : "Pinned location")}
            </span>
          </div>

          {addressInfo.full && (
            <div className="fx-shop-addr-full">{addressInfo.full}</div>
          )}

          {locationAccuracy !== null && locationAccuracy > 500 && (
            <div className="fx-shop-addr-warning">
              <AlertCircle size={14} />
              Location is approximate. Move the map to adjust the pin.
            </div>
          )}
        </div>

        {/* Use Current Location Pill */}
        <button
          type="button"
          className="fx-shop-locate-pill"
          onClick={detectCurrentLocation}
          disabled={currentLocationLoading}
        >
          {currentLocationLoading ? (
            <Loader2 size={17} className="fx-shop-spin" />
          ) : (
            <LocateFixed size={17} />
          )}
          {currentLocationLoading ? "Detecting..." : "Use current location"}
        </button>
      </div>

      {/* PERMISSION DENIED DIALOG (outside wrap: contain:strict would clip fixed overlay) */}
      {permissionDialog && (
        <div
          className="fx-shop-perm-overlay"
          onClick={() => setPermissionDialog(false)}
        >
          <div
            className="fx-shop-perm-card"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="fx-shop-perm-close"
              aria-label="Close"
              onClick={() => setPermissionDialog(false)}
            >
              <X size={18} />
            </button>

            <div className="fx-shop-perm-icon">
              <Settings size={28} />
            </div>

            <h3>Location access is blocked</h3>

            <p>
              FixNear needs your location to pin your shop automatically. Your
              browser is currently blocking it, so please allow it once:
            </p>

            <ol className="fx-shop-perm-steps">
              <li>
                Click the <b>lock / settings icon</b> next to the website
                address in the top bar
              </li>
              <li>
                Set <b>Location</b> to <b>Allow</b>
              </li>
              <li>
                Come back here and tap <b>Try Again</b> (we will also detect it
                automatically)
              </li>
            </ol>

            <div className="fx-shop-perm-actions">
              <button
                type="button"
                className="fx-shop-perm-primary"
                onClick={handleTryAgain}
              >
                <RefreshCw size={17} />
                Try Again
              </button>

              <button
                type="button"
                className="fx-shop-perm-secondary"
                onClick={handleUseMapInstead}
              >
                <MapPin size={17} />
                Pin Shop on Map Instead
              </button>
            </div>

            <div className="fx-shop-perm-note">
              If it still does not work after allowing, refresh the page once.
            </div>
          </div>
        </div>
      )}
    </>
  );
};
