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

// Map pehle poori city dikhayega, phir pin pe zoom hoga
const CITY_ZOOM = 12;

// Pin pe zoom (neighbourhood level)
const DEFAULT_ZOOM = 15;

// User kabhi poora country / world zoom out nahi kar sakta
const MIN_ZOOM = 11;
const MAX_ZOOM = 18;

// Radius change par circle map ki chhoti side ka itna hissa lega
const RADIUS_FILL = 0.62;

const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_KEY;

// Clean style. Other options: "streets-v2-pastel", "dataviz", "bright-v2"
const MAPTILER_STYLE = "basic-v2";

const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const MAPTILER_ATTRIBUTION =
  '&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// MapTiler 512px tiles (clear text). Key nahi ho to OSM fallback.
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
        attribution: "Tiles &copy; Esri",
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

// metres per screen pixel at a given zoom / latitude
const metersPerPixel = (lat, zoom) =>
  (156543.03392 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, zoom);

// Zoom level jahan radius circle map ke andar achhe se fit ho
const getZoomForRadius = (map, lat, radius) => {
  const size = map.getSize();
  const minSide = Math.min(size.x, size.y) || 400;

  const wantedMpp = (radius * 2) / (minSide * RADIUS_FILL);
  const zoom = Math.log2(
    (156543.03392 * Math.cos((lat * Math.PI) / 180)) / wantedMpp,
  );

  if (!Number.isFinite(zoom)) return DEFAULT_ZOOM;

  // 0.5 steps mein neeche snap karo aur limits ke andar rakho
  const snapped = Math.floor(zoom * 2) / 2;

  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, snapped));
};

/* ------------------------------------------------------------------ */
/*  MAP HELPER COMPONENTS                                              */
/* ------------------------------------------------------------------ */

// Leaflet container ko sirf ek baar measure karta hai. Modal layout mount ke
// baad badalta hai, isliye size change par dobara measure karte hain.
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

// Swiggy-style: pin beech mein fixed, map neeche se move hota hai.
// Drag ke baad (moveend) ya click par location save hoti hai.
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

// 1) Map khulte hi: pehle poori city dikhao, phir pin pe smooth zoom.
// 2) flyTarget badle to wahan smooth fly:
//      - fit target    -> poora radius circle dikhe
//      - normal target -> DEFAULT_ZOOM (neighbourhood level)
const MapViewport = ({ flyTarget, radius, initialCenter }) => {
  const map = useMap();

  const flyRef = useRef(flyTarget);
  flyRef.current = flyTarget;

  useEffect(() => {
    let t2;

    const t1 = setTimeout(() => {
      // GPS / search / radius move pehle ho chuka ho to override mat karo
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

// Search radius circle tabhi dikhao jab poora circle screen par fit ho
// (warna poora map tint ho jata hai).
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
        color: "#7c3aed",
        weight: 2,
        opacity: 0.9,
        dashArray: "6 6",
        fillColor: "#8b5cf6",
        fillOpacity: 0.08,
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

    // Radius
    const [radius, setRadius] = useState(getSavedRadius);

    // Map view helpers
    const [flyTarget, setFlyTarget] = useState(null);
    const [mapStyle, setMapStyle] = useState("street");
    const [isDragging, setIsDragging] = useState(false);
    const [mapReady, setMapReady] = useState(false);

    // Permission denied popup
    const [permissionDialog, setPermissionDialog] = useState(false);

    // Address search
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [showResults, setShowResults] = useState(false);

    // Reverse geocoded address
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

    // Hamesha getCurrentPosition call hota hai taaki browser ka native
    // permission popup aaye. Sirf error code 1 par apna help dialog dikhate hain.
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
              // Permission denied / blocked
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

    // Latest detect function ref mein rakho (permission listener use karta hai)
    detectRef.current = detectCurrentLocation;

    /* ---------------- BUTTON HANDLERS ---------------- */

    // Map kholo: saved location use karo, GPS dobara detect mat karo.
    // Map pehle city dikhata hai, phir saved pin par zoom hota hai.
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

      // GPS sirf tab jab saved location na ho (silent, popup nahi)
      if (!savedLocation && !locationSelected) {
        detectCurrentLocation(false, false);
      }
    };

    // My Location button (map ke bahar)
    const handleCurrentLocation = () => {
      detectCurrentLocation(true, true);
    };

    // My Location button (map ke andar)
    const handleMapCurrentLocation = () => {
      detectCurrentLocation(true, false);
    };

    // Map drag end / click
    const handleMapPick = useCallback(
      ([lat, lng]) => {
        saveLocation(lat, lng, null, false);
        setShowResults(false);
      },
      [saveLocation],
    );

    // Selected location confirm karo
    const handleSearchLocation = () => {
      saveLocation(position[0], position[1], locationAccuracy, true);

      if (autoFetch) {
        fetchMechanics(position[0], position[1]);
      }

      setIsMapOpen(false);
    };

    // Radius badlo: poora circle + aaspaas ka area dikhe
    const handleRadiusChange = (value) => {
      setRadius(value);
      sessionStorage.setItem(RADIUS_STORAGE_KEY, String(value));
      setFlyTarget({ position, id: Date.now(), fit: true });
    };

    // Search result select karo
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

    // Permission dialog: Try again
    const handleTryAgain = () => {
      setPermissionDialog(false);
      detectCurrentLocation(true, true);
    };

    // Permission dialog: map use karo
    const handleUseMapInstead = () => {
      setPermissionDialog(false);
      handleOpenMap();
    };

    /* ---------------- EFFECTS ---------------- */

    // Initial location handling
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

      // Pehli baar (silent)
      if (autoDetect) {
        detectCurrentLocation(false, true);
      }
    }, [autoDetect, autoFetch, detectCurrentLocation, fetchMechanics]);

    // Browser settings se permission allow hote hi auto-detect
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

    // "Loading map" pill tiles load na hone par bhi 4 sec baad hat jaye
    useEffect(() => {
      if (!isMapOpen || mapReady) return;

      const timer = setTimeout(() => setMapReady(true), 4000);

      return () => clearTimeout(timer);
    }, [isMapOpen, mapReady, mapStyle]);

    // Debounced address search (Nominatim)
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

    // Current pin ka reverse geocode (sirf map open hone par)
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

    // Escape se popup band karo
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

    // Parent ko functions expose karo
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
          .fixnear-location-section {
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
            padding: 20px 23px;
            background: linear-gradient(110deg, #faf7ff, #ffffff);
            border: 1px solid #eee5ff;
            border-radius: 17px;
            box-shadow: 0 4px 16px rgba(91,33,182,.045);
          }

          .fixnear-location-info {
            display: flex;
            align-items: center;
            gap: 14px;
            min-width: 0;
          }

          .fixnear-location-icon {
            width: 49px;
            height: 49px;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #7c3aed;
            background: #f0eaff;
            border: 1px solid #e8dcff;
            border-radius: 14px;
          }

          .fixnear-location-text {
            min-width: 0;
          }

          .fixnear-location-label {
            display: flex;
            align-items: center;
            gap: 7px;
            color: #8b5cf6;
            font-size: 12px;
            font-weight: 800;
            letter-spacing: .8px;
            margin-bottom: 5px;
          }

          .fixnear-location-text h2 {
            color: #26163d;
            font-size: 19px;
            font-weight: 800;
            margin: 0;
          }

          .fixnear-location-text p {
            color: #91899d;
            font-size: 13px;
            margin: 5px 0 0;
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
            padding: 11px 17px;
            border-radius: 11px;
            font-size: 14px;
            font-weight: 800;
            cursor: pointer;
            transition: all .2s ease;
          }

          .fixnear-select-btn {
            color: white;
            background: #7c3aed;
            border: 1px solid #7c3aed;
            box-shadow: 0 4px 12px rgba(124,58,237,.15);
          }

          .fixnear-select-btn:hover {
            background: #6d28d9;
            transform: translateY(-1px);
          }

          .fixnear-current-btn {
            color: #7135c8;
            background: white;
            border: 1px solid #e7d9ff;
          }

          .fixnear-current-btn:hover {
            background: #f5efff;
          }

          .fixnear-current-btn:disabled {
            opacity: .6;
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
            color: #77718a;
            font-size: 12px;
          }

          .fixnear-location-radius {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            color: #7c3aed;
            background: #f5f0ff;
            border: 1px solid #eee5ff;
            padding: 7px 12px;
            border-radius: 30px;
            font-size: 11px;
            font-weight: 800;
          }

          .fixnear-compact-actions {
            display: flex;
            align-items: center;
            gap: 9px;
          }

          .fixnear-compact-btn,
          .fixnear-compact-current {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 9px;
            min-height: 45px;
            padding: 11px 17px;
            border-radius: 11px;
            font-size: 14px;
            font-weight: 800;
            white-space: nowrap;
            cursor: pointer;
            transition: all .2s ease;
          }

          .fixnear-compact-btn {
            color: white;
            background: #7c3aed;
            border: 1px solid #7c3aed;
            box-shadow: 0 4px 12px rgba(124,58,237,.15);
          }

          .fixnear-compact-btn:hover {
            background: #6d28d9;
            transform: translateY(-1px);
          }

          .fixnear-compact-current {
            color: #7135c8;
            background: white;
            border: 1px solid #e7d9ff;
          }

          .fixnear-compact-current:hover {
            background: #f5efff;
          }

          .fixnear-compact-current:disabled {
            opacity: .6;
            cursor: not-allowed;
          }

          /* ---------- MODAL ---------- */

          .fixnear-modal-overlay {
            position: fixed;
            inset: 0;
            z-index: 9999;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 22px;
            background: rgba(20,15,35,.68);
            backdrop-filter: blur(8px);
          }

          .fixnear-map-modal {
            width: 100%;
            max-width: 1100px;
            height: 92vh;
            max-height: 900px;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            background: white;
            border: 1px solid #eee5ff;
            border-radius: 22px;
            box-shadow: 0 25px 80px rgba(0,0,0,.25);
          }

          .fixnear-modal-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 15px;
            padding: 16px 22px;
            background: white;
            border-bottom: 1px solid #eeeaf4;
          }

          .fixnear-modal-title {
            display: flex;
            align-items: center;
            gap: 14px;
          }

          .fixnear-modal-icon {
            width: 46px;
            height: 46px;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #7c3aed;
            background: #f2eaff;
            border: 1px solid #e9ddff;
            border-radius: 14px;
          }

          .fixnear-modal-title h2 {
            color: #271642;
            font-size: 20px;
            font-weight: 850;
            margin: 0 0 4px;
          }

          .fixnear-modal-title p {
            color: #898296;
            font-size: 13px;
            margin: 0;
          }

          .fixnear-close-btn {
            width: 42px;
            height: 42px;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #dc2626;
            background: #fff0f0;
            border: 1px solid #ffe0e0;
            border-radius: 12px;
            cursor: pointer;
            transition: .2s;
          }

          .fixnear-close-btn:hover {
            color: white;
            background: #dc2626;
          }

          /* Map area. Isolation + contain se andar ki cheezein bahar nahi jaati.
             Background shimmer tab tak dikhta hai jab tak tiles load nahi hote. */
          .fixnear-modal-map {
            position: relative;
            flex: 1;
            min-height: 320px;
            width: 100%;
            overflow: hidden;
            isolation: isolate;
            contain: layout paint;
            background: linear-gradient(110deg, #f1ecfa 30%, #faf7ff 50%, #f1ecfa 70%);
            background-size: 200% 100%;
            animation: fixnear-shimmer 1.6s linear infinite;
          }

          .fixnear-modal-map .leaflet-container {
            position: absolute;
            inset: 0;
            z-index: 1;
            background: transparent;
            animation: none;
            font-family: inherit;
            cursor: grab;
          }

          .fixnear-modal-map .leaflet-container.leaflet-dragging {
            cursor: grabbing;
          }

          /* ---------- MAP LOADING PILL (map ke andar hi rehta hai) ---------- */

          .fixnear-map-loader {
            position: absolute;
            left: 50%;
            bottom: 96px;
            z-index: 1200;
            transform: translateX(-50%);
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 9px 16px;
            color: #6d28d9;
            background: rgba(255,255,255,.96);
            border: 1px solid #e9ddff;
            border-radius: 30px;
            box-shadow: 0 6px 20px rgba(60,30,100,.2);
            font-size: 12.5px;
            font-weight: 800;
            white-space: nowrap;
            pointer-events: none;
            transition: opacity .35s ease, transform .35s ease;
          }

          .fixnear-map-loader.hidden {
            opacity: 0;
            transform: translateX(-50%) translateY(8px);
          }

          @keyframes fixnear-shimmer {
            to {
              background-position: -200% 0;
            }
          }

          /* ---------- CENTER PIN (Swiggy style) ---------- */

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
            transition: transform .2s ease;
          }

          /* pin drop hone par halka bounce */
          .fixnear-center-pin:not(.lifted) .fixnear-center-pin-body {
            animation: fixnear-drop .45s ease-out;
          }

          @keyframes fixnear-drop {
            0% {
              transform: translateY(-14px);
            }
            60% {
              transform: translateY(3px);
            }
            100% {
              transform: translateY(0);
            }
          }

          .fixnear-center-pin-head {
            position: absolute;
            left: -17px;
            top: -41px;
            box-sizing: border-box;
            width: 34px;
            height: 34px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #8b5cf6, #6d28d9);
            border: 3px solid white;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            box-shadow: 0 6px 14px rgba(60,30,100,.4);
          }

          .fixnear-center-pin-dot {
            width: 10px;
            height: 10px;
            background: white;
            border-radius: 50%;
          }

          .fixnear-center-pin-shadow {
            position: absolute;
            left: -8px;
            top: -3px;
            width: 16px;
            height: 6px;
            background: rgba(0,0,0,.3);
            border-radius: 50%;
            transition: all .2s ease;
          }

          /* pin ke upar chhota dark label */
          .fixnear-center-pin-tip {
            position: absolute;
            left: 0;
            top: -100px;
            transform: translateX(-50%);
            white-space: nowrap;
            padding: 9px 15px;
            color: white;
            background: #24123f;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: .1px;
            box-shadow: 0 6px 18px rgba(0,0,0,.25);
            transition: opacity .2s ease;
          }

          .fixnear-center-pin-tip::after {
            content: "";
            position: absolute;
            left: 50%;
            bottom: -5px;
            width: 10px;
            height: 10px;
            background: #24123f;
            transform: translateX(-50%) rotate(45deg);
          }

          /* drag ke time pin upar uthta hai */
          .fixnear-center-pin.lifted .fixnear-center-pin-body {
            transform: translateY(-14px);
          }

          .fixnear-center-pin.lifted .fixnear-center-pin-shadow {
            transform: scale(.6);
            opacity: .5;
          }

          .fixnear-center-pin.lifted .fixnear-center-pin-tip {
            opacity: 0;
          }

          /* ---------- LEAFLET CONTROLS ---------- */

          .fixnear-modal-map .leaflet-control-zoom {
            margin: 14px 14px 0 0 !important;
            border: none !important;
            border-radius: 14px !important;
            overflow: hidden;
            box-shadow: 0 4px 16px rgba(0,0,0,.18) !important;
          }

          .fixnear-modal-map .leaflet-control-zoom a {
            width: 40px !important;
            height: 40px !important;
            line-height: 40px !important;
            color: #334155 !important;
            background: white !important;
            font-size: 22px !important;
            border-bottom: 1px solid #f1f1f5 !important;
          }

          .fixnear-modal-map .leaflet-control-zoom a:hover {
            color: #7c3aed !important;
            background: #f5f0ff !important;
          }

          .fixnear-modal-map .leaflet-control-attribution {
            font-size: 10px;
            background: rgba(255,255,255,.85);
          }

          /* ---------- MAP OVERLAYS ---------- */

          .fixnear-search-box {
            position: absolute;
            top: 14px;
            left: 14px;
            z-index: 1000;
            width: min(430px, calc(100% - 84px));
          }

          .fixnear-search-input-wrap {
            position: relative;
            display: flex;
            align-items: center;
            background: white;
            border: 1px solid #e9ddff;
            border-radius: 14px;
            box-shadow: 0 6px 22px rgba(60,30,100,.18);
          }

          .fixnear-search-input-wrap > svg {
            position: absolute;
            left: 14px;
            color: #8b5cf6;
            pointer-events: none;
          }

          .fixnear-search-input {
            width: 100%;
            height: 48px;
            padding: 0 44px 0 43px;
            color: #26163d;
            background: transparent;
            border: none;
            outline: none;
            font-size: 14px;
            font-weight: 600;
          }

          .fixnear-search-input::placeholder {
            color: #a39bb3;
            font-weight: 500;
          }

          .fixnear-search-clear {
            position: absolute;
            right: 10px;
            width: 28px;
            height: 28px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #7c7391;
            background: #f4f0fb;
            border: none;
            border-radius: 50%;
            cursor: pointer;
          }

          .fixnear-search-clear:hover {
            background: #e9ddff;
          }

          .fixnear-search-results {
            margin-top: 8px;
            overflow: hidden;
            background: white;
            border: 1px solid #eee5ff;
            border-radius: 14px;
            box-shadow: 0 10px 30px rgba(60,30,100,.2);
          }

          .fixnear-search-item {
            display: flex;
            align-items: flex-start;
            gap: 10px;
            width: 100%;
            padding: 12px 14px;
            text-align: left;
            color: #3b2a57;
            background: white;
            border: none;
            border-bottom: 1px solid #f3effa;
            font-size: 13px;
            line-height: 1.4;
            cursor: pointer;
          }

          .fixnear-search-item:last-child {
            border-bottom: none;
          }

          .fixnear-search-item:hover {
            background: #f8f4ff;
          }

          .fixnear-search-item svg {
            flex-shrink: 0;
            margin-top: 2px;
            color: #8b5cf6;
          }

          .fixnear-search-empty {
            padding: 14px;
            color: #8a8299;
            font-size: 13px;
            text-align: center;
          }

          .fixnear-map-tools {
            position: absolute;
            right: 14px;
            bottom: 34px;
            z-index: 1000;
            display: flex;
            flex-direction: column;
            gap: 10px;
          }

          .fixnear-tool-btn {
            width: 44px;
            height: 44px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #6d28d9;
            background: white;
            border: 1px solid #efe8fb;
            border-radius: 12px;
            box-shadow: 0 4px 16px rgba(0,0,0,.2);
            cursor: pointer;
            transition: .2s;
          }

          .fixnear-tool-btn:hover {
            color: white;
            background: #7c3aed;
          }

          .fixnear-tool-btn.active {
            color: white;
            background: #7c3aed;
          }

          /* Map ke bottom center mein "Use current location" pill */
          .fixnear-locate-pill {
            position: absolute;
            left: 50%;
            bottom: 34px;
            z-index: 1000;
            transform: translateX(-50%);
            display: inline-flex;
            align-items: center;
            gap: 9px;
            padding: 12px 20px;
            color: #6d28d9;
            background: white;
            border: 1px solid #efe8fb;
            border-radius: 30px;
            box-shadow: 0 6px 20px rgba(60,30,100,.22);
            font-size: 14px;
            font-weight: 800;
            white-space: nowrap;
            cursor: pointer;
            transition: background .2s;
          }

          .fixnear-locate-pill:hover {
            background: #f5efff;
          }

          .fixnear-locate-pill:disabled {
            opacity: .75;
            cursor: not-allowed;
          }

          /* ---------- ADDRESS + RADIUS ---------- */

          .fixnear-modal-info {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 18px;
            flex-wrap: wrap;
            padding: 16px 24px 12px;
            background: white;
            border-top: 1px solid #f0edf5;
          }

          .fixnear-addr-block {
            flex: 1;
            min-width: 240px;
            transition: opacity .2s;
          }

          .fixnear-addr-block.loading {
            opacity: .55;
          }

          .fixnear-addr-label {
            display: block;
            margin-bottom: 5px;
            color: #9d95ad;
            font-size: 11px;
            font-weight: 800;
            letter-spacing: .8px;
          }

          .fixnear-addr-main {
            display: flex;
            align-items: center;
            gap: 8px;
            color: #26163d;
            font-size: 19px;
            font-weight: 850;
            line-height: 1.25;
          }

          .fixnear-addr-main svg {
            flex-shrink: 0;
            color: #7c3aed;
          }

          .fixnear-addr-full {
            margin-top: 4px;
            padding-left: 26px;
            color: #7d7590;
            font-size: 13px;
            line-height: 1.45;
          }

          .fixnear-radius-chips {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            flex-wrap: wrap;
          }

          .fixnear-radius-label {
            color: #7135c8;
            font-size: 11px;
            font-weight: 850;
            letter-spacing: .6px;
            margin-right: 2px;
          }

          .fixnear-radius-chip {
            padding: 8px 13px;
            color: #7135c8;
            background: #f8f4ff;
            border: 1px solid #e9ddff;
            border-radius: 30px;
            font-size: 12px;
            font-weight: 850;
            cursor: pointer;
            transition: .2s;
          }

          .fixnear-radius-chip:hover {
            background: #efe6ff;
          }

          .fixnear-radius-chip.active {
            color: white;
            background: #7c3aed;
            border-color: #7c3aed;
          }

          .fixnear-warning {
            display: flex;
            align-items: center;
            gap: 7px;
            padding: 0 24px 12px;
            color: #b45309;
            background: white;
            font-size: 12px;
          }

          .fixnear-modal-footer {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 14px;
            padding: 14px 24px;
            background: #fdfcff;
            border-top: 1px solid #eeeaf4;
          }

          .fixnear-modal-footer p {
            display: flex;
            align-items: center;
            gap: 9px;
            color: #716980;
            font-size: 13px;
            font-weight: 600;
            margin: 0;
          }

          .fixnear-search-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 9px;
            min-height: 47px;
            padding: 12px 22px;
            color: white;
            background: #7c3aed;
            border: none;
            border-radius: 11px;
            font-size: 14px;
            font-weight: 850;
            cursor: pointer;
            transition: .2s;
          }

          .fixnear-search-btn:hover {
            background: #6d28d9;
            transform: translateY(-1px);
          }

          .fixnear-search-btn:disabled {
            opacity: .6;
            cursor: not-allowed;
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
            position: fixed;
            inset: 0;
            z-index: 10050;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 18px;
            background: rgba(20,15,35,.65);
            backdrop-filter: blur(6px);
          }

          .fixnear-perm-card {
            position: relative;
            width: 100%;
            max-width: 440px;
            padding: 30px 26px 24px;
            text-align: center;
            background: white;
            border-radius: 24px;
            box-shadow: 0 25px 80px rgba(0,0,0,.3);
          }

          .fixnear-perm-close {
            position: absolute;
            top: 14px;
            right: 14px;
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #7c7391;
            background: #f4f0fb;
            border: none;
            border-radius: 50%;
            cursor: pointer;
          }

          .fixnear-perm-icon {
            width: 68px;
            height: 68px;
            margin: 0 auto 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #7c3aed;
            background: linear-gradient(135deg, #f2eaff, #fbf8ff);
            border: 1px solid #e9ddff;
            border-radius: 22px;
          }

          .fixnear-perm-card h3 {
            margin: 0 0 8px;
            color: #271642;
            font-size: 20px;
            font-weight: 850;
          }

          .fixnear-perm-card > p {
            margin: 0 0 18px;
            color: #7d7590;
            font-size: 13.5px;
            line-height: 1.6;
          }

          .fixnear-perm-steps {
            margin: 0 0 20px;
            padding: 14px 16px;
            text-align: left;
            list-style: none;
            background: #faf7ff;
            border: 1px solid #eee5ff;
            border-radius: 14px;
            counter-reset: step;
          }

          .fixnear-perm-steps li {
            position: relative;
            padding: 6px 0 6px 34px;
            color: #4b3f66;
            font-size: 13px;
            line-height: 1.5;
            counter-increment: step;
          }

          .fixnear-perm-steps li::before {
            content: counter(step);
            position: absolute;
            left: 0;
            top: 6px;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            background: #7c3aed;
            border-radius: 50%;
            font-size: 12px;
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
            gap: 9px;
            min-height: 47px;
            border-radius: 12px;
            font-size: 14px;
            font-weight: 850;
            cursor: pointer;
            transition: .2s;
          }

          .fixnear-perm-primary {
            color: white;
            background: #7c3aed;
            border: none;
          }

          .fixnear-perm-primary:hover {
            background: #6d28d9;
          }

          .fixnear-perm-secondary {
            color: #7135c8;
            background: white;
            border: 1px solid #e7d9ff;
          }

          .fixnear-perm-secondary:hover {
            background: #f5efff;
          }

          .fixnear-perm-note {
            margin-top: 14px;
            color: #9d95ad;
            font-size: 11.5px;
          }

          /* ---------- MOBILE ---------- */

          @media(max-width: 700px) {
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
              padding: 9px;
            }

            .fixnear-map-modal {
              height: 95vh;
              max-height: 95vh;
              border-radius: 16px;
            }

            .fixnear-modal-header {
              padding: 12px 14px;
            }

            .fixnear-modal-title h2 {
              font-size: 17px;
            }

            .fixnear-modal-title p {
              font-size: 11px;
            }

            .fixnear-modal-map {
              min-height: 260px;
            }

            .fixnear-search-box {
              top: 10px;
              left: 10px;
              width: calc(100% - 76px);
            }

            .fixnear-search-input {
              height: 44px;
              font-size: 13px;
            }

            .fixnear-map-tools {
              right: 10px;
              bottom: 24px;
            }

            .fixnear-map-loader {
              bottom: 76px;
            }

            .fixnear-locate-pill {
              bottom: 24px;
              padding: 10px 14px;
              font-size: 12px;
            }

            .fixnear-modal-info {
              padding: 12px 14px 8px;
              gap: 12px;
            }

            .fixnear-addr-main {
              font-size: 16px;
            }

            .fixnear-addr-full {
              font-size: 12px;
            }

            .fixnear-warning {
              padding-left: 14px;
              padding-right: 14px;
            }

            .fixnear-modal-footer {
              padding: 12px 14px;
            }

            .fixnear-search-btn {
              min-height: 43px;
              padding: 10px 14px;
              font-size: 12px;
            }
          }

          @media(max-width: 420px) {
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
              <MapIcon size={19} />
              Select Location
            </button>

            <button
              type="button"
              className="fixnear-compact-current"
              onClick={handleCurrentLocation}
              disabled={locationLoading}
            >
              {locationLoading ? (
                <Loader2 size={18} className="fixnear-spin" />
              ) : (
                <LocateFixed size={18} />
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
                    <MapIcon size={19} />
                    Select on Map
                  </button>

                  <button
                    type="button"
                    className="fixnear-current-btn"
                    onClick={handleCurrentLocation}
                    disabled={locationLoading}
                  >
                    {locationLoading ? (
                      <Loader2 size={18} className="fixnear-spin" />
                    ) : (
                      <LocateFixed size={18} />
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
                    <MapPin size={24} />
                  </div>

                  <div>
                    <h2>Select Your Location</h2>
                    <p>Search or move the map to place the pin</p>
                  </div>
                </div>

                <button
                  type="button"
                  className="fixnear-close-btn"
                  onClick={() => setIsMapOpen(false)}
                  aria-label="Close map"
                >
                  <X size={22} />
                </button>
              </div>

              {/* MAP */}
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

                  {/* GPS accuracy circle */}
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

                  {/* SEARCH RADIUS (sirf jab poora circle screen par fit ho) */}
                  <RadiusCircle
                    center={position}
                    radius={radius}
                    hidden={isDragging}
                  />
                </MapContainer>

                {/* MAP LOADING PILL */}
                <div
                  className={`fixnear-map-loader ${mapReady ? "hidden" : ""}`}
                >
                  <Loader2 size={16} className="fixnear-spin" />
                  Loading map...
                </div>

                {/* FIXED CENTER PIN */}
                <div
                  className={`fixnear-center-pin ${isDragging ? "lifted" : ""}`}
                >
                  <div className="fixnear-center-pin-tip">
                    Move map to adjust location
                  </div>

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
                        <X size={15} />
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

                {/* MAP STYLE BUTTON */}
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
                    <Layers size={20} />
                  </button>
                </div>

                {/* USE CURRENT LOCATION (bottom center) */}
                <button
                  type="button"
                  className="fixnear-locate-pill"
                  onClick={handleMapCurrentLocation}
                  disabled={locationLoading}
                >
                  {locationLoading ? (
                    <Loader2 size={18} className="fixnear-spin" />
                  ) : (
                    <LocateFixed size={18} />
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
                    <MapPin size={19} />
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
                    <MapPin size={18} />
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
                <Settings size={30} />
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
