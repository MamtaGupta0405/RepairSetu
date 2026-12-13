import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";

import { getNearbyMechanicsThunks } from "../../../Store/Mechanic/MechanicApi";

import {
  MapPin,
  LocateFixed,
  Loader2,
  Search,
  X,
  Map as MapIcon,
  Navigation,
  AlertCircle,
  ShieldCheck,
  Layers,
  Settings,
  RefreshCw,
} from "lucide-react";

import L from "leaflet";

import {
  MapContainer,
  TileLayer,
  Circle,
  useMapEvents,
  useMap,
  ZoomControl,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

/* ------------------------------------------------------------------ */
/*  CONSTANTS                                                          */
/* ------------------------------------------------------------------ */

const DEFAULT_LOCATION = [19.076, 72.8777];

const LOCATION_STORAGE_KEY = "fixnear_user_location";
const RESULT_TOAST_STORAGE_KEY = "fixnear_result_toast_shown";
const RADIUS_STORAGE_KEY = "fixnear_search_radius";

const RADIUS_OPTIONS = [1000, 2000, 3000, 5000];
const DEFAULT_RADIUS = 3000;

const CITY_ZOOM = 12;
const DEFAULT_ZOOM = 15;
const MIN_ZOOM = 11;
const MAX_ZOOM = 18;
const RADIUS_FILL = 0.62;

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

const getSavedLocation = () => {
  try {
    const saved = sessionStorage.getItem(LOCATION_STORAGE_KEY);
    if (!saved) return null;

    const location = JSON.parse(saved);

    if (
      !Array.isArray(location.position) ||
      location.position.length !== 2 ||
      !location.position.every((value) => Number.isFinite(Number(value)))
    ) {
      return null;
    }

    return {
      ...location,
      position: location.position.map(Number),
    };
  } catch {
    return null;
  }
};

const getSavedRadius = () => {
  try {
    const value = Number(sessionStorage.getItem(RADIUS_STORAGE_KEY));
    return RADIUS_OPTIONS.includes(value) ? value : DEFAULT_RADIUS;
  } catch {
    return DEFAULT_RADIUS;
  }
};

const formatRadius = (radius) => `${radius / 1000} KM`;

const metersPerPixel = (lat, zoom) =>
  (156543.03392 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, zoom);

const getZoomForRadius = (map, lat, radius) => {
  const size = map.getSize();
  const minSide = Math.min(size.x, size.y) || 400;

  const wantedMpp = (radius * 2) / (minSide * RADIUS_FILL);
  const zoom = Math.log2(
    (156543.03392 * Math.cos((lat * Math.PI) / 180)) / wantedMpp,
  );

  if (!Number.isFinite(zoom)) return DEFAULT_ZOOM;

  const snapped = Math.floor(zoom * 2) / 2;
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, snapped));
};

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
      onChange([c.lat, c.lng]);
      onDragEnd?.();
    },
    click(e) {
      onChange([e.latlng.lat, e.latlng.lng]);
      map.panTo(e.latlng, { animate: true, duration: 0.4 });
    },
  });

  return null;
};

const MapViewport = ({ flyTarget, radius, initialCenter }) => {
  const map = useMap();

  const flyRef = useRef(flyTarget);
  flyRef.current = flyTarget;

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

  useEffect(() => {
    if (!flyTarget) return;

    const timer = setTimeout(() => {
      map.invalidateSize({ animate: false });

      const center = L.latLng(flyTarget.position[0], flyTarget.position[1]);

      const zoom = flyTarget.fit
        ? getZoomForRadius(map, center.lat, radius)
        : DEFAULT_ZOOM;

      map.flyTo(center, zoom, { duration: 1.2, easeLinearity: 0.25 });
    }, 80);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, flyTarget?.id]);

  return null;
};

const RadiusCircle = ({ center, radius, hidden }) => {
  const map = useMap();
  const [fits, setFits] = useState(false);

  const check = useCallback(() => {
    const size = map.getSize();
    const minSide = Math.min(size.x, size.y);

    if (!minSide) {
      setFits(false);
      return;
    }

    const diameterPx = (radius * 2) / metersPerPixel(center[0], map.getZoom());
    setFits(diameterPx <= minSide * 0.95);
  }, [map, center, radius]);

  useEffect(() => {
    check();
  }, [check]);

  useMapEvents({
    zoomend: check,
    resize: check,
  });

  if (hidden || !fits) return null;

  return (
    <Circle
      center={center}
      radius={radius}
      pathOptions={{
        color: "#2563eb",
        weight: 2,
        opacity: 0.85,
        dashArray: "6 6",
        fillColor: "#3b82f6",
        fillOpacity: 0.09,
      }}
    />
  );
};

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export const Map = forwardRef(
  (
    {
      loading = false,
      onLocationSelect,
      autoFetch = true,
      autoDetect = true,
      compact = false,
    },
    ref,
  ) => {
    const dispatch = useDispatch();

    const [position, setPosition] = useState(() => {
      return getSavedLocation()?.position || DEFAULT_LOCATION;
    });

    const [locationLoading, setLocationLoading] = useState(false);

    const [locationAccuracy, setLocationAccuracy] = useState(
      () => getSavedLocation()?.accuracy ?? null,
    );

    const [locationSelected, setLocationSelected] = useState(() =>
      Boolean(getSavedLocation()),
    );

    const [isMapOpen, setIsMapOpen] = useState(false);
    const [radius, setRadius] = useState(getSavedRadius);

    const [flyTarget, setFlyTarget] = useState(null);
    const [mapStyle, setMapStyle] = useState("street");
    const [isDragging, setIsDragging] = useState(false);
    const [mapReady, setMapReady] = useState(false);

    const [permissionDialog, setPermissionDialog] = useState(false);

    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [showResults, setShowResults] = useState(false);

    const [addressInfo, setAddressInfo] = useState({ title: "", full: "" });
    const [addressLoading, setAddressLoading] = useState(false);

    const locationLoadingRef = useRef(false);
    const initialLoadRef = useRef(false);
    const detectRef = useRef(null);

    /* ---------------- SAVE LOCATION ---------------- */

    const saveLocation = useCallback(
      (lat, lng, accuracy = null, notifyParent = true) => {
        const location = {
          position: [lat, lng],
          accuracy,
        };

        sessionStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));

        setPosition([lat, lng]);
        setLocationAccuracy(accuracy);
        setLocationSelected(true);

        if (notifyParent) {
          onLocationSelect?.({
            latitude: lat,
            longitude: lng,
            radius,
          });
        }
      },
      [onLocationSelect, radius],
    );

    /* ---------------- FETCH MECHANICS ---------------- */

    const fetchMechanics = useCallback(
      async (lat, lng) => {
        const shouldShowToast =
          sessionStorage.getItem(RESULT_TOAST_STORAGE_KEY) !== "true";

        let toastId = null;

        if (shouldShowToast) {
          sessionStorage.setItem(RESULT_TOAST_STORAGE_KEY, "true");
          toastId = toast.loading("Finding nearby mechanics...");
        }

        try {
          const result = await dispatch(
            getNearbyMechanicsThunks({
              latitude: lat,
              longitude: lng,
              radius,
            }),
          );

          if (getNearbyMechanicsThunks.fulfilled.match(result)) {
            const count = result.payload?.count ?? 0;

            if (shouldShowToast) {
              if (count > 0) {
                toast.success(`${count} mechanics found near your location!`, {
                  id: toastId,
                });
              } else {
                toast(`No mechanics found within ${formatRadius(radius)}.`, {
                  id: toastId,
                  icon: "📍",
                });
              }
            }
          } else if (shouldShowToast) {
            toast.error(
              result.payload?.message ||
                result.error?.message ||
                "Unable to find nearby mechanics.",
              { id: toastId },
            );
          }
        } catch (error) {
          console.error("Nearby mechanics error:", error);

          if (shouldShowToast) {
            toast.error("Something went wrong. Please try again.", {
              id: toastId,
            });
          }
        }
      },
      [dispatch, radius],
    );

    /* ---------------- DETECT GPS LOCATION ---------------- */

    const detectCurrentLocation = useCallback(
      (showToast = true, notifyParent = true) => {
        if (!navigator.geolocation) {
          if (showToast) toast.error("Your browser does not support location.");
          return;
        }

        if (locationLoadingRef.current) return;

        locationLoadingRef.current = true;
        setLocationLoading(true);

        const toastId = showToast
          ? toast.loading("Please allow location access...")
          : null;

        navigator.geolocation.getCurrentPosition(
          (location) => {
            const lat = location.coords.latitude;
            const lng = location.coords.longitude;
            const accuracy = location.coords.accuracy;

            saveLocation(lat, lng, accuracy, notifyParent);
            setFlyTarget({ position: [lat, lng], id: Date.now() });

            locationLoadingRef.current = false;
            setLocationLoading(false);

            if (showToast) {
              toast.success("Your location detected successfully!", {
                id: toastId,
              });
            }

            if (autoFetch) {
              fetchMechanics(lat, lng);
            }
          },
          (error) => {
            locationLoadingRef.current = false;
            setLocationLoading(false);

            if (error.code === 1) {
              if (showToast) {
                toast.dismiss(toastId);
                setPermissionDialog(true);
              }
              return;
            }

            if (showToast) {
              if (error.code === 2) {
                toast.error("Location unavailable. Please try again.", {
                  id: toastId,
                });
              } else {
                toast.error("Location request timed out. Please try again.", {
                  id: toastId,
                });
              }
            }
          },
          {
            enableHighAccuracy: true,
            timeout: 20000,
            maximumAge: 0,
          },
        );
      },
      [saveLocation, fetchMechanics, autoFetch],
    );

    detectRef.current = detectCurrentLocation;

    /* ---------------- BUTTON HANDLERS ---------------- */

    const handleOpenMap = () => {
      const savedLocation = getSavedLocation();

      if (savedLocation) {
        setPosition(savedLocation.position);
        setLocationAccuracy(savedLocation.accuracy ?? null);
        setLocationSelected(true);
      }

      setFlyTarget(null);
      setSearchQuery("");
      setSearchResults([]);
      setShowResults(false);
      setIsDragging(false);
      setMapReady(false);
      setIsMapOpen(true);

      if (!savedLocation && !locationSelected) {
        detectCurrentLocation(false, false);
      }
    };

    const handleCurrentLocation = () => {
      detectCurrentLocation(true, true);
    };

    const handleMapCurrentLocation = () => {
      detectCurrentLocation(true, false);
    };

    const handleMapPick = useCallback(
      ([lat, lng]) => {
        saveLocation(lat, lng, null, false);
        setShowResults(false);
      },
      [saveLocation],
    );

    const handleSearchLocation = () => {
      saveLocation(position[0], position[1], locationAccuracy, true);

      if (autoFetch) {
        fetchMechanics(position[0], position[1]);
      }

      setIsMapOpen(false);
    };

    const handleRadiusChange = (value) => {
      setRadius(value);
      sessionStorage.setItem(RADIUS_STORAGE_KEY, String(value));
      setFlyTarget({ position, id: Date.now(), fit: true });
    };

    const handleSelectSearchResult = (result) => {
      const lat = Number(result.lat);
      const lng = Number(result.lon);

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

      saveLocation(lat, lng, null, false);
      setFlyTarget({ position: [lat, lng], id: Date.now() });

      setSearchQuery(result.display_name?.split(",").slice(0, 2).join(","));
      setSearchResults([]);
      setShowResults(false);
    };

    const handleTryAgain = () => {
      setPermissionDialog(false);
      detectCurrentLocation(true, true);
    };

    const handleUseMapInstead = () => {
      setPermissionDialog(false);
      handleOpenMap();
    };

    /* ---------------- EFFECTS ---------------- */

    useEffect(() => {
      if (initialLoadRef.current) return;

      initialLoadRef.current = true;

      const savedLocation = getSavedLocation();

      if (savedLocation) {
        setPosition(savedLocation.position);
        setLocationAccuracy(savedLocation.accuracy ?? null);
        setLocationSelected(true);

        if (autoFetch) {
          fetchMechanics(savedLocation.position[0], savedLocation.position[1]);
        }

        return;
      }

      if (autoDetect) {
        detectCurrentLocation(false, true);
      }
    }, [autoDetect, autoFetch, detectCurrentLocation, fetchMechanics]);

    useEffect(() => {
      if (!permissionDialog || !navigator.permissions?.query) return;

      let status = null;
      let cancelled = false;

      const onChange = () => {
        if (status && status.state !== "denied") {
          setPermissionDialog(false);
          detectRef.current?.(true, true);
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

    // Fallback: agar network slow ho tab bhi 3.2s baad loader smoothly fade-out ho jaye
    useEffect(() => {
      if (!isMapOpen || mapReady) return;

      const timer = setTimeout(() => setMapReady(true), 3200);

      return () => clearTimeout(timer);
    }, [isMapOpen, mapReady, mapStyle]);

    // Debounced address search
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
            `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=in&accept-language=en&q=${encodeURIComponent(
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
      if (!isMapOpen) return;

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
    }, [position, isMapOpen]);

    // Escape key
    useEffect(() => {
      const handleEscape = (e) => {
        if (e.key === "Escape") {
          if (permissionDialog) {
            setPermissionDialog(false);
          } else {
            setIsMapOpen(false);
          }
        }
      };

      window.addEventListener("keydown", handleEscape);

      return () => {
        window.removeEventListener("keydown", handleEscape);
      };
    }, [permissionDialog]);

    useImperativeHandle(
      ref,
      () => ({
        openMap: handleOpenMap,
        closeMap: () => setIsMapOpen(false),
        fetchMechanics: () => {
          fetchMechanics(position[0], position[1]);
        },
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [position, fetchMechanics, locationSelected, radius],
    );

    const currentTiles = MAP_STYLES[mapStyle];

    /* ---------------- UI ---------------- */

    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

          .fixnear-location-section {
            font-family: 'Plus Jakarta Sans', sans-serif;
            padding: 18px 22px;
            background: #ffffff;
          }

          .fixnear-location-container {
            max-width: 1250px;
            margin: auto;
          }

          .fixnear-location-card {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 18px;
            padding: 20px 24px;
            background: linear-gradient(120deg, #eff6ff, #f8fbff, #ffffff);
            border: 1px solid #dbeafe;
            border-radius: 20px;
            box-shadow: 0 8px 26px rgba(37, 99, 235, 0.06);
          }

          .fixnear-location-info {
            display: flex;
            align-items: center;
            gap: 14px;
            min-width: 0;
          }

          .fixnear-location-icon {
            width: 50px;
            height: 50px;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #2563eb;
            background: #dbeafe;
            border: 1px solid #bfdbfe;
            border-radius: 15px;
          }

          .fixnear-location-text {
            min-width: 0;
          }

          .fixnear-location-label {
            display: flex;
            align-items: center;
            gap: 7px;
            color: #2563eb;
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 0.9px;
            margin-bottom: 4px;
          }

          .fixnear-location-text h2 {
            color: #0f172a;
            font-size: 19px;
            font-weight: 800;
            margin: 0;
          }

          .fixnear-location-text p {
            color: #64748b;
            font-size: 13px;
            margin: 4px 0 0;
          }

          .fixnear-location-actions {
            display: flex;
            align-items: center;
            gap: 10px;
            flex-shrink: 0;
          }

          .fixnear-select-btn,
          .fixnear-current-btn {
            min-height: 45px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 9px;
            padding: 11px 18px;
            border-radius: 12px;
            font-size: 14px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.22s ease;
          }

          .fixnear-select-btn {
            color: #ffffff;
            background: linear-gradient(135deg, #2563eb, #0ea5e9);
            border: none;
            box-shadow: 0 8px 20px rgba(37, 99, 235, 0.25);
          }

          .fixnear-select-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 26px rgba(37, 99, 235, 0.34);
          }

          .fixnear-current-btn {
            color: #1d4ed8;
            background: #ffffff;
            border: 1px solid #bfdbfe;
          }

          .fixnear-current-btn:hover {
            background: #eff6ff;
            border-color: #93c5fd;
          }

          .fixnear-current-btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          .fixnear-location-bottom {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            margin-top: 11px;
            padding: 0 4px;
          }

          .fixnear-location-status {
            display: flex;
            align-items: center;
            gap: 7px;
            color: #64748b;
            font-size: 12px;
            font-weight: 600;
          }

          .fixnear-location-status svg {
            color: #2563eb;
          }

          .fixnear-location-radius {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            color: #2563eb;
            background: #eff6ff;
            border: 1px solid #dbeafe;
            padding: 6px 12px;
            border-radius: 30px;
            font-size: 11px;
            font-weight: 800;
          }

          .fixnear-compact-actions {
            font-family: 'Plus Jakarta Sans', sans-serif;
            display: flex;
            align-items: center;
            gap: 9px;
          }

          .fixnear-compact-btn,
          .fixnear-compact-current {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            min-height: 44px;
            padding: 10px 17px;
            border-radius: 12px;
            font-size: 13.5px;
            font-weight: 700;
            white-space: nowrap;
            cursor: pointer;
            transition: all 0.22s ease;
          }

          .fixnear-compact-btn {
            color: #ffffff;
            background: linear-gradient(135deg, #2563eb, #0ea5e9);
            border: none;
            box-shadow: 0 8px 18px rgba(37, 99, 235, 0.25);
          }

          .fixnear-compact-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 24px rgba(37, 99, 235, 0.35);
          }

          .fixnear-compact-current {
            color: #1d4ed8;
            background: #ffffff;
            border: 1px solid #bfdbfe;
          }

          .fixnear-compact-current:hover {
            background: #eff6ff;
          }

          .fixnear-compact-current:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          /* ---------- MODAL ---------- */

          @keyframes fixnear-overlay-fade {
            from { opacity: 0; }
            to { opacity: 1; }
          }

          @keyframes fixnear-modal-pop {
            0% {
              opacity: 0;
              transform: translateY(22px) scale(0.96);
            }
            100% {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }

          .fixnear-modal-overlay {
            font-family: 'Plus Jakarta Sans', sans-serif;
            position: fixed;
            inset: 0;
            z-index: 9999;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: rgba(15, 23, 42, 0.62);
            backdrop-filter: blur(8px);
            animation: fixnear-overlay-fade 0.22s ease-out forwards;
          }

          .fixnear-map-modal {
            width: 100%;
            max-width: 1080px;
            height: 90vh;
            max-height: 880px;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            background: #ffffff;
            border: 1px solid #dbeafe;
            border-radius: 24px;
            box-shadow: 0 28px 80px rgba(15, 23, 42, 0.3);
            animation: fixnear-modal-pop 0.32s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }

          .fixnear-modal-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 15px;
            padding: 15px 22px;
            background: #ffffff;
            border-bottom: 1px solid #e2e8f0;
            flex-shrink: 0;
          }

          .fixnear-modal-title {
            display: flex;
            align-items: center;
            gap: 13px;
          }

          .fixnear-modal-icon {
            width: 44px;
            height: 44px;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #2563eb;
            background: #eff6ff;
            border: 1px solid #dbeafe;
            border-radius: 13px;
          }

          .fixnear-modal-title h2 {
            color: #0f172a;
            font-size: 19px;
            font-weight: 800;
            margin: 0 0 2px;
          }

          .fixnear-modal-title p {
            color: #64748b;
            font-size: 12.5px;
            margin: 0;
          }

          .fixnear-close-btn {
            width: 40px;
            height: 40px;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #ef4444;
            background: #fef2f2;
            border: 1px solid #fecaca;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.2s ease;
          }

          .fixnear-close-btn:hover {
            color: #ffffff;
            background: #ef4444;
            transform: rotate(90deg);
          }

          /* Map area: Strictly bounded container so loader NEVER escapes */
          .fixnear-modal-map {
            position: relative;
            flex: 1;
            min-height: 300px;
            width: 100%;
            overflow: hidden;
            isolation: isolate;
            contain: strict;
            background: linear-gradient(110deg, #eff6ff 30%, #f8fbff 50%, #eff6ff 70%);
            background-size: 200% 100%;
            animation: fixnear-shimmer 1.6s linear infinite;
          }

          .fixnear-modal-map .leaflet-container {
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

          .fixnear-modal-map .leaflet-container.leaflet-dragging {
            cursor: grabbing;
          }

          /* ---------- MAP LOADING OVERLAY (Locked inside map box) ---------- */

          .fixnear-map-loader {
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
            color: #1d4ed8;
            background: rgba(255, 255, 255, 0.96);
            backdrop-filter: blur(8px);
            border: 1px solid #bfdbfe;
            border-radius: 999px;
            box-shadow: 0 12px 30px rgba(37, 99, 235, 0.18);
            font-size: 13px;
            font-weight: 800;
            white-space: nowrap;
            pointer-events: none;
            opacity: 1;
            visibility: visible;
            transition: opacity 0.3s ease, transform 0.3s ease, visibility 0.3s ease;
          }

          .fixnear-map-loader.is-hidden {
            opacity: 0;
            visibility: hidden;
            transform: translate(-50%, -50%) scale(0.92);
          }

          @keyframes fixnear-shimmer {
            to {
              background-position: -200% 0;
            }
          }

          /* ---------- CENTER PIN ---------- */

          .fixnear-center-pin {
            position: absolute;
            left: 50%;
            top: 50%;
            width: 0;
            height: 0;
            z-index: 1000;
            pointer-events: none;
          }

          .fixnear-center-pin-body {
            position: absolute;
            left: 0;
            top: 0;
            width: 0;
            height: 0;
            transition: transform 0.2s ease;
          }

          .fixnear-center-pin:not(.lifted) .fixnear-center-pin-body {
            animation: fixnear-drop 0.45s cubic-bezier(0.22, 1, 0.36, 1);
          }

          @keyframes fixnear-drop {
            0% {
              transform: translateY(-16px);
            }
            60% {
              transform: translateY(3px);
            }
            100% {
              transform: translateY(0);
            }
          }

          @keyframes fixnear-pin-pulse {
            0% {
              transform: translate(-50%, -50%) scale(0.6);
              opacity: 0.7;
            }
            100% {
              transform: translate(-50%, -50%) scale(2.4);
              opacity: 0;
            }
          }

          .fixnear-center-pin-pulse {
            position: absolute;
            left: 0;
            top: 0;
            width: 24px;
            height: 12px;
            border-radius: 50%;
            background: rgba(37, 99, 235, 0.45);
            animation: fixnear-pin-pulse 2s ease-out infinite;
          }

          .fixnear-center-pin.lifted .fixnear-center-pin-pulse {
            opacity: 0;
            animation: none;
          }

          .fixnear-center-pin-head {
            position: absolute;
            left: -18px;
            top: -42px;
            box-sizing: border-box;
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #2563eb, #0ea5e9);
            border: 3px solid #ffffff;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            box-shadow: 0 8px 18px rgba(37, 99, 235, 0.42);
          }

          .fixnear-center-pin-dot {
            width: 10px;
            height: 10px;
            background: #ffffff;
            border-radius: 50%;
          }

          .fixnear-center-pin-shadow {
            position: absolute;
            left: -8px;
            top: -3px;
            width: 16px;
            height: 6px;
            background: rgba(15, 23, 42, 0.3);
            border-radius: 50%;
            transition: all 0.2s ease;
          }

          .fixnear-center-pin-tip {
            position: absolute;
            left: 0;
            top: -96px;
            transform: translateX(-50%);
            white-space: nowrap;
            padding: 8px 14px;
            color: #ffffff;
            background: #0f172a;
            border-radius: 10px;
            font-size: 11.5px;
            font-weight: 700;
            letter-spacing: 0.1px;
            box-shadow: 0 8px 20px rgba(15, 23, 42, 0.28);
            transition: opacity 0.2s ease, transform 0.2s ease;
          }

          .fixnear-center-pin-tip::after {
            content: "";
            position: absolute;
            left: 50%;
            bottom: -5px;
            width: 10px;
            height: 10px;
            background: #0f172a;
            transform: translateX(-50%) rotate(45deg);
          }

          .fixnear-center-pin.lifted .fixnear-center-pin-body {
            transform: translateY(-14px);
          }

          .fixnear-center-pin.lifted .fixnear-center-pin-shadow {
            transform: scale(0.6);
            opacity: 0.5;
          }

          .fixnear-center-pin.lifted .fixnear-center-pin-tip {
            opacity: 0;
            transform: translateX(-50%) translateY(-4px);
          }

          /* ---------- LEAFLET CONTROLS ---------- */

          .fixnear-modal-map .leaflet-control-zoom {
            margin: 14px 14px 0 0 !important;
            border: 1px solid #e2e8f0 !important;
            border-radius: 13px !important;
            overflow: hidden;
            box-shadow: 0 6px 18px rgba(15, 23, 42, 0.14) !important;
          }

          .fixnear-modal-map .leaflet-control-zoom a {
            width: 38px !important;
            height: 38px !important;
            line-height: 38px !important;
            color: #334155 !important;
            background: #ffffff !important;
            font-size: 20px !important;
            border-bottom: 1px solid #f1f5f9 !important;
          }

          .fixnear-modal-map .leaflet-control-zoom a:hover {
            color: #2563eb !important;
            background: #eff6ff !important;
          }

          .fixnear-modal-map .leaflet-control-attribution {
            font-size: 10px;
            background: rgba(255, 255, 255, 0.85);
          }

          /* ---------- MAP OVERLAYS ---------- */

          .fixnear-search-box {
            position: absolute;
            top: 14px;
            left: 14px;
            z-index: 1000;
            width: min(420px, calc(100% - 76px));
          }

          .fixnear-search-input-wrap {
            position: relative;
            display: flex;
            align-items: center;
            background: #ffffff;
            border: 1px solid #dbeafe;
            border-radius: 14px;
            box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14);
            transition: border-color 0.2s ease, box-shadow 0.2s ease;
          }

          .fixnear-search-input-wrap:focus-within {
            border-color: #3b82f6;
            box-shadow: 0 10px 28px rgba(37, 99, 235, 0.2);
          }

          .fixnear-search-input-wrap > svg {
            position: absolute;
            left: 14px;
            color: #2563eb;
            pointer-events: none;
          }

          .fixnear-search-input {
            width: 100%;
            height: 46px;
            padding: 0 42px 0 42px;
            color: #0f172a;
            background: transparent;
            border: none;
            outline: none;
            font-size: 13.5px;
            font-weight: 600;
          }

          .fixnear-search-input::placeholder {
            color: #94a3b8;
            font-weight: 500;
          }

          .fixnear-search-clear {
            position: absolute;
            right: 10px;
            width: 26px;
            height: 26px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #64748b;
            background: #f1f5f9;
            border: none;
            border-radius: 50%;
            cursor: pointer;
            transition: background 0.2s ease;
          }

          .fixnear-search-clear:hover {
            background: #e2e8f0;
          }

          .fixnear-search-results {
            margin-top: 8px;
            overflow: hidden;
            background: #ffffff;
            border: 1px solid #dbeafe;
            border-radius: 14px;
            box-shadow: 0 12px 30px rgba(15, 23, 42, 0.18);
          }

          .fixnear-search-item {
            display: flex;
            align-items: flex-start;
            gap: 10px;
            width: 100%;
            padding: 11px 14px;
            text-align: left;
            color: #1e293b;
            background: #ffffff;
            border: none;
            border-bottom: 1px solid #f1f5f9;
            font-size: 13px;
            line-height: 1.4;
            cursor: pointer;
            transition: background 0.15s ease;
          }

          .fixnear-search-item:last-child {
            border-bottom: none;
          }

          .fixnear-search-item:hover {
            background: #eff6ff;
          }

          .fixnear-search-item svg {
            flex-shrink: 0;
            margin-top: 2px;
            color: #2563eb;
          }

          .fixnear-search-empty {
            padding: 14px;
            color: #64748b;
            font-size: 13px;
            text-align: center;
          }

          .fixnear-map-tools {
            position: absolute;
            right: 14px;
            bottom: 24px;
            z-index: 1000;
            display: flex;
            flex-direction: column;
            gap: 10px;
          }

          .fixnear-tool-btn {
            width: 42px;
            height: 42px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #2563eb;
            background: #ffffff;
            border: 1px solid #dbeafe;
            border-radius: 12px;
            box-shadow: 0 6px 18px rgba(15, 23, 42, 0.16);
            cursor: pointer;
            transition: all 0.2s ease;
          }

          .fixnear-tool-btn:hover,
          .fixnear-tool-btn.active {
            color: #ffffff;
            background: #2563eb;
            border-color: #2563eb;
          }

          .fixnear-locate-pill {
            position: absolute;
            left: 50%;
            bottom: 24px;
            z-index: 1000;
            transform: translateX(-50%);
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 11px 19px;
            color: #1d4ed8;
            background: #ffffff;
            border: 1px solid #bfdbfe;
            border-radius: 999px;
            box-shadow: 0 8px 22px rgba(15, 23, 42, 0.18);
            font-size: 13.5px;
            font-weight: 800;
            white-space: nowrap;
            cursor: pointer;
            transition: all 0.2s ease;
          }

          .fixnear-locate-pill:hover {
            background: #eff6ff;
            transform: translateX(-50%) translateY(-2px);
          }

          .fixnear-locate-pill:disabled {
            opacity: 0.75;
            cursor: not-allowed;
          }

          /* ---------- ADDRESS + RADIUS ---------- */

          .fixnear-modal-info {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            flex-wrap: wrap;
            padding: 15px 22px 12px;
            background: #ffffff;
            border-top: 1px solid #e2e8f0;
            flex-shrink: 0;
          }

          .fixnear-addr-block {
            flex: 1;
            min-width: 240px;
            transition: opacity 0.2s ease;
          }

          .fixnear-addr-block.loading {
            opacity: 0.55;
          }

          .fixnear-addr-label {
            display: block;
            margin-bottom: 4px;
            color: #64748b;
            font-size: 10.5px;
            font-weight: 800;
            letter-spacing: 0.8px;
          }

          .fixnear-addr-main {
            display: flex;
            align-items: center;
            gap: 8px;
            color: #0f172a;
            font-size: 18px;
            font-weight: 800;
            line-height: 1.25;
          }

          .fixnear-addr-main svg {
            flex-shrink: 0;
            color: #2563eb;
          }

          .fixnear-addr-full {
            margin-top: 3px;
            padding-left: 26px;
            color: #64748b;
            font-size: 12.5px;
            line-height: 1.45;
          }

          .fixnear-radius-chips {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            flex-wrap: wrap;
          }

          .fixnear-radius-label {
            color: #2563eb;
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 0.6px;
            margin-right: 2px;
          }

          .fixnear-radius-chip {
            padding: 7px 13px;
            color: #1d4ed8;
            background: #eff6ff;
            border: 1px solid #dbeafe;
            border-radius: 999px;
            font-size: 12px;
            font-weight: 800;
            cursor: pointer;
            transition: all 0.2s ease;
          }

          .fixnear-radius-chip:hover {
            background: #dbeafe;
          }

          .fixnear-radius-chip.active {
            color: #ffffff;
            background: linear-gradient(135deg, #2563eb, #0ea5e9);
            border-color: transparent;
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
          }

          .fixnear-warning {
            display: flex;
            align-items: center;
            gap: 7px;
            padding: 0 22px 10px;
            color: #b45309;
            background: #ffffff;
            font-size: 12px;
            flex-shrink: 0;
          }

          .fixnear-modal-footer {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 14px;
            padding: 13px 22px;
            background: #f8fafc;
            border-top: 1px solid #e2e8f0;
            flex-shrink: 0;
          }

          .fixnear-modal-footer p {
            display: flex;
            align-items: center;
            gap: 8px;
            color: #475569;
            font-size: 13px;
            font-weight: 600;
            margin: 0;
          }

          .fixnear-modal-footer p svg {
            color: #2563eb;
          }

          .fixnear-search-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            min-height: 45px;
            padding: 11px 22px;
            color: #ffffff;
            background: linear-gradient(135deg, #2563eb, #0ea5e9);
            border: none;
            border-radius: 12px;
            font-size: 14px;
            font-weight: 800;
            box-shadow: 0 8px 20px rgba(37, 99, 235, 0.28);
            cursor: pointer;
            transition: all 0.22s ease;
          }

          .fixnear-search-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 26px rgba(37, 99, 235, 0.38);
          }

          .fixnear-search-btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none;
          }

          .fixnear-spin {
            animation: fixnear-spin 1s linear infinite;
          }

          @keyframes fixnear-spin {
            to {
              transform: rotate(360deg);
            }
          }

          /* ---------- PERMISSION DIALOG ---------- */

          .fixnear-perm-overlay {
            font-family: 'Plus Jakarta Sans', sans-serif;
            position: fixed;
            inset: 0;
            z-index: 10050;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 18px;
            background: rgba(15, 23, 42, 0.62);
            backdrop-filter: blur(6px);
            animation: fixnear-overlay-fade 0.2s ease-out forwards;
          }

          .fixnear-perm-card {
            position: relative;
            width: 100%;
            max-width: 440px;
            padding: 28px 24px 22px;
            text-align: center;
            background: #ffffff;
            border: 1px solid #dbeafe;
            border-radius: 24px;
            box-shadow: 0 25px 75px rgba(15, 23, 42, 0.28);
            animation: fixnear-modal-pop 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }

          .fixnear-perm-close {
            position: absolute;
            top: 14px;
            right: 14px;
            width: 34px;
            height: 34px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #64748b;
            background: #f1f5f9;
            border: none;
            border-radius: 50%;
            cursor: pointer;
          }

          .fixnear-perm-icon {
            width: 64px;
            height: 64px;
            margin: 0 auto 14px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #2563eb;
            background: linear-gradient(135deg, #dbeafe, #eff6ff);
            border: 1px solid #bfdbfe;
            border-radius: 20px;
          }

          .fixnear-perm-card h3 {
            margin: 0 0 8px;
            color: #0f172a;
            font-size: 20px;
            font-weight: 800;
          }

          .fixnear-perm-card > p {
            margin: 0 0 16px;
            color: #64748b;
            font-size: 13.5px;
            line-height: 1.6;
          }

          .fixnear-perm-steps {
            margin: 0 0 18px;
            padding: 13px 15px;
            text-align: left;
            list-style: none;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 14px;
            counter-reset: step;
          }

          .fixnear-perm-steps li {
            position: relative;
            padding: 5px 0 5px 32px;
            color: #334155;
            font-size: 13px;
            line-height: 1.5;
            counter-increment: step;
          }

          .fixnear-perm-steps li::before {
            content: counter(step);
            position: absolute;
            left: 0;
            top: 5px;
            width: 22px;
            height: 22px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #ffffff;
            background: #2563eb;
            border-radius: 50%;
            font-size: 11.5px;
            font-weight: 800;
          }

          .fixnear-perm-actions {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }

          .fixnear-perm-primary,
          .fixnear-perm-secondary {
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

          .fixnear-perm-primary {
            color: #ffffff;
            background: linear-gradient(135deg, #2563eb, #0ea5e9);
            border: none;
          }

          .fixnear-perm-primary:hover {
            transform: translateY(-1px);
          }

          .fixnear-perm-secondary {
            color: #1d4ed8;
            background: #ffffff;
            border: 1px solid #bfdbfe;
          }

          .fixnear-perm-secondary:hover {
            background: #eff6ff;
          }

          .fixnear-perm-note {
            margin-top: 12px;
            color: #94a3b8;
            font-size: 11.5px;
          }

          /* ---------- MOBILE ---------- */

          @media (max-width: 700px) {
            .fixnear-location-section {
              padding: 13px 12px;
            }

            .fixnear-location-card {
              align-items: flex-start;
              flex-direction: column;
              padding: 16px;
              gap: 15px;
            }

            .fixnear-location-actions {
              width: 100%;
            }

            .fixnear-select-btn,
            .fixnear-current-btn {
              flex: 1;
              padding: 10px;
              font-size: 12px;
            }

            .fixnear-compact-btn,
            .fixnear-compact-current {
              min-height: 42px;
              padding: 9px 12px;
              font-size: 12px;
            }

            .fixnear-modal-overlay {
              padding: 8px;
            }

            .fixnear-map-modal {
              height: 94vh;
              max-height: 94vh;
              border-radius: 18px;
            }

            .fixnear-modal-header {
              padding: 12px 14px;
            }

            .fixnear-modal-title h2 {
              font-size: 16px;
            }

            .fixnear-modal-title p {
              font-size: 11px;
            }

            .fixnear-modal-map {
              min-height: 240px;
            }

            .fixnear-search-box {
              top: 10px;
              left: 10px;
              width: calc(100% - 72px);
            }

            .fixnear-search-input {
              height: 42px;
              font-size: 13px;
            }

            .fixnear-map-tools {
              right: 10px;
              bottom: 18px;
            }

            .fixnear-locate-pill {
              bottom: 18px;
              padding: 9px 14px;
              font-size: 12px;
            }

            .fixnear-modal-info {
              padding: 12px 14px 8px;
              gap: 10px;
            }

            .fixnear-addr-main {
              font-size: 15.5px;
            }

            .fixnear-addr-full {
              font-size: 12px;
            }

            .fixnear-warning {
              padding-left: 14px;
              padding-right: 14px;
            }

            .fixnear-modal-footer {
              padding: 11px 14px;
            }

            .fixnear-search-btn {
              min-height: 42px;
              padding: 10px 14px;
              font-size: 12.5px;
            }
          }

          @media (max-width: 420px) {
            .fixnear-compact-actions {
              gap: 6px;
            }

            .fixnear-compact-btn,
            .fixnear-compact-current {
              gap: 6px;
              padding: 8px 9px;
              font-size: 11px;
            }

            .fixnear-modal-footer {
              align-items: stretch;
              flex-direction: column;
            }

            .fixnear-search-btn {
              width: 100%;
            }

            .fixnear-modal-info {
              align-items: flex-start;
              flex-direction: column;
            }
          }
        `}</style>

        {/* LOCATION SECTION */}
        {compact ? (
          <div className="fixnear-compact-actions">
            <button
              type="button"
              className="fixnear-compact-btn"
              onClick={handleOpenMap}
            >
              <MapIcon size={18} />
              Select Location
            </button>

            <button
              type="button"
              className="fixnear-compact-current"
              onClick={handleCurrentLocation}
              disabled={locationLoading}
            >
              {locationLoading ? (
                <Loader2 size={17} className="fixnear-spin" />
              ) : (
                <LocateFixed size={17} />
              )}

              {locationLoading ? "Detecting..." : "My Location"}
            </button>
          </div>
        ) : (
          <section className="fixnear-location-section">
            <div className="fixnear-location-container">
              <div className="fixnear-location-card">
                <div className="fixnear-location-info">
                  <div className="fixnear-location-icon">
                    <MapPin size={24} />
                  </div>

                  <div className="fixnear-location-text">
                    <div className="fixnear-location-label">
                      FIXNEAR • LOCATION
                    </div>

                    <h2>Find Mechanics Near You</h2>

                    <p>
                      Select your location to discover nearby repair experts.
                    </p>
                  </div>
                </div>

                <div className="fixnear-location-actions">
                  <button
                    type="button"
                    className="fixnear-select-btn"
                    onClick={handleOpenMap}
                  >
                    <MapIcon size={18} />
                    Select on Map
                  </button>

                  <button
                    type="button"
                    className="fixnear-current-btn"
                    onClick={handleCurrentLocation}
                    disabled={locationLoading}
                  >
                    {locationLoading ? (
                      <Loader2 size={17} className="fixnear-spin" />
                    ) : (
                      <LocateFixed size={17} />
                    )}

                    {locationLoading ? "Detecting..." : "My Location"}
                  </button>
                </div>
              </div>

              <div className="fixnear-location-bottom">
                <span className="fixnear-location-status">
                  <ShieldCheck size={15} />

                  {locationSelected
                    ? "Your location is ready for searching"
                    : "Choose your location to get started"}
                </span>

                <span className="fixnear-location-radius">
                  <Navigation size={13} />
                  {formatRadius(radius)} RADIUS
                </span>
              </div>
            </div>
          </section>
        )}

        {/* MAP POPUP */}
        {isMapOpen && (
          <div
            className="fixnear-modal-overlay"
            onClick={() => setIsMapOpen(false)}
          >
            <div
              className="fixnear-map-modal"
              onClick={(e) => e.stopPropagation()}
            >
              {/* HEADER */}
              <div className="fixnear-modal-header">
                <div className="fixnear-modal-title">
                  <div className="fixnear-modal-icon">
                    <MapPin size={22} />
                  </div>

                  <div>
                    <h2>Select Your Location</h2>
                    <p>Search or drag the map to place the pin accurately</p>
                  </div>
                </div>

                <button
                  type="button"
                  className="fixnear-close-btn"
                  onClick={() => setIsMapOpen(false)}
                  aria-label="Close map"
                >
                  <X size={20} />
                </button>
              </div>

              {/* BOUNDED MAP VIEWPORT */}
              <div className="fixnear-modal-map">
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

                  <MapViewport
                    flyTarget={flyTarget}
                    radius={radius}
                    initialCenter={position}
                  />

                  <CenterTracker
                    onChange={handleMapPick}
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
                          color: "#3b82f6",
                          weight: 1,
                          opacity: 0.6,
                          fillColor: "#3b82f6",
                          fillOpacity: 0.12,
                        }}
                      />
                    )}

                  <RadiusCircle
                    center={position}
                    radius={radius}
                    hidden={isDragging}
                  />
                </MapContainer>

                {/* CENTERED MAP LOADER (Strictly inside map container) */}
                <div
                  className={`fixnear-map-loader ${mapReady ? "is-hidden" : ""}`}
                >
                  <Loader2 size={16} className="fixnear-spin" />
                  <span>Loading map tiles...</span>
                </div>

                {/* FIXED CENTER PIN */}
                <div
                  className={`fixnear-center-pin ${isDragging ? "lifted" : ""}`}
                >
                  <div className="fixnear-center-pin-tip">
                    Move map to adjust location
                  </div>

                  <div className="fixnear-center-pin-pulse" />
                  <div className="fixnear-center-pin-shadow" />

                  <div className="fixnear-center-pin-body">
                    <div className="fixnear-center-pin-head">
                      <div className="fixnear-center-pin-dot" />
                    </div>
                  </div>
                </div>

                {/* SEARCH BOX */}
                <div className="fixnear-search-box">
                  <div className="fixnear-search-input-wrap">
                    {searching ? (
                      <Loader2 size={18} className="fixnear-spin" />
                    ) : (
                      <Search size={18} />
                    )}

                    <input
                      className="fixnear-search-input"
                      type="text"
                      value={searchQuery}
                      placeholder="Search area, landmark or address..."
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setShowResults(true);
                      }}
                      onFocus={() => setShowResults(true)}
                    />

                    {searchQuery && (
                      <button
                        type="button"
                        className="fixnear-search-clear"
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
                    <div className="fixnear-search-results">
                      {searchResults.length > 0
                        ? searchResults.map((result) => (
                            <button
                              type="button"
                              key={result.place_id}
                              className="fixnear-search-item"
                              onClick={() => handleSelectSearchResult(result)}
                            >
                              <MapPin size={16} />
                              <span>{result.display_name}</span>
                            </button>
                          ))
                        : !searching && (
                            <div className="fixnear-search-empty">
                              No places found
                            </div>
                          )}
                    </div>
                  )}
                </div>

                {/* MAP STYLE TOGGLE */}
                <div className="fixnear-map-tools">
                  <button
                    type="button"
                    className={`fixnear-tool-btn ${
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

                {/* USE CURRENT LOCATION PILL */}
                <button
                  type="button"
                  className="fixnear-locate-pill"
                  onClick={handleMapCurrentLocation}
                  disabled={locationLoading}
                >
                  {locationLoading ? (
                    <Loader2 size={17} className="fixnear-spin" />
                  ) : (
                    <LocateFixed size={17} />
                  )}
                  {locationLoading ? "Detecting..." : "Use current location"}
                </button>
              </div>

              {/* ADDRESS + RADIUS */}
              <div className="fixnear-modal-info">
                <div
                  className={`fixnear-addr-block ${
                    addressLoading ? "loading" : ""
                  }`}
                >
                  <span className="fixnear-addr-label">SELECTED LOCATION</span>

                  <div className="fixnear-addr-main">
                    <MapPin size={18} />
                    <span>
                      {addressInfo.title ||
                        (addressLoading
                          ? "Finding your area..."
                          : "Pinned location")}
                    </span>
                  </div>

                  {addressInfo.full && (
                    <div className="fixnear-addr-full">{addressInfo.full}</div>
                  )}
                </div>

                <div className="fixnear-radius-chips">
                  <span className="fixnear-radius-label">RADIUS</span>

                  {RADIUS_OPTIONS.map((option) => (
                    <button
                      type="button"
                      key={option}
                      className={`fixnear-radius-chip ${
                        radius === option ? "active" : ""
                      }`}
                      onClick={() => handleRadiusChange(option)}
                    >
                      {formatRadius(option)}
                    </button>
                  ))}
                </div>
              </div>

              {locationAccuracy !== null && locationAccuracy > 500 && (
                <div className="fixnear-warning">
                  <AlertCircle size={15} />
                  Location is approximate. Move the map to adjust the pin.
                </div>
              )}

              {/* FOOTER */}
              <div className="fixnear-modal-footer">
                <p>
                  <ShieldCheck size={17} />
                  Showing mechanics within {formatRadius(radius)} of this pin
                </p>

                <button
                  type="button"
                  className="fixnear-search-btn"
                  onClick={handleSearchLocation}
                  disabled={loading || locationLoading}
                >
                  {loading ? (
                    <Loader2 size={17} className="fixnear-spin" />
                  ) : (
                    <MapPin size={17} />
                  )}
                  Confirm Location
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PERMISSION DENIED DIALOG */}
        {permissionDialog && (
          <div
            className="fixnear-perm-overlay"
            onClick={() => setPermissionDialog(false)}
          >
            <div
              className="fixnear-perm-card"
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="fixnear-perm-close"
                aria-label="Close"
                onClick={() => setPermissionDialog(false)}
              >
                <X size={18} />
              </button>

              <div className="fixnear-perm-icon">
                <Settings size={28} />
              </div>

              <h3>Location access is blocked</h3>

              <p>
                FixNear needs your location to find mechanics near you. Your
                browser is currently blocking it, so please allow it once:
              </p>

              <ol className="fixnear-perm-steps">
                <li>
                  Click the <b>lock / settings icon</b> next to the website
                  address in the top bar
                </li>
                <li>
                  Set <b>Location</b> to <b>Allow</b>
                </li>
                <li>
                  Come back here and tap <b>Try Again</b> (we will also detect
                  it automatically)
                </li>
              </ol>

              <div className="fixnear-perm-actions">
                <button
                  type="button"
                  className="fixnear-perm-primary"
                  onClick={handleTryAgain}
                >
                  <RefreshCw size={17} />
                  Try Again
                </button>

                <button
                  type="button"
                  className="fixnear-perm-secondary"
                  onClick={handleUseMapInstead}
                >
                  <MapIcon size={17} />
                  Select Location on Map Instead
                </button>
              </div>

              <div className="fixnear-perm-note">
                If it still does not work after allowing, refresh the page once.
              </div>
            </div>
          </div>
        )}
      </>
    );
  },
);
