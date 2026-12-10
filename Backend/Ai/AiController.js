import { analyzeRepairProblem } from "./AiService.js";

import MechanicModel from "../Mechanic/Model/MechanicModel.js";
import AddressModel from "../Mechanic/Model/AddressModel.js";

const MAX_HISTORY = 10;

// Search 3 km first, then widen automatically if nobody is found
const RADIUS_TIERS = [3000, 5000, 10000];
const MAX_ADDRESSES = 200;
const AVG_CITY_SPEED_KMPH = 20;

const ALLOWED_SORT = ["distance", "rating"];

// ------------------------------------
// RATE LIMITER (in-memory, optional middleware)
// ------------------------------------

const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 20;
const rateHits = new Map();

setInterval(() => {
  const now = Date.now();

  for (const [key, entry] of rateHits) {
    if (entry.resetAt <= now) rateHits.delete(key);
  }
}, RATE_WINDOW_MS).unref();

export const aiRateLimiter = (req, res, next) => {
  const key = String(req.id || req.ip || "anonymous");
  const now = Date.now();

  let entry = rateHits.get(key);

  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + RATE_WINDOW_MS };
    rateHits.set(key, entry);
  }

  entry.count += 1;

  if (entry.count > RATE_MAX_REQUESTS) {
    res.set("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));

    return res.status(429).json({
      success: false,
      message: "Too many requests. Please wait a moment and try again.",
    });
  }

  return next();
};

// ------------------------------------
// HELPERS
// ------------------------------------

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const toRadians = (degree) => (degree * Math.PI) / 180;

  const earthRadius = 6371;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
};

const sanitizeText = (value) => {
  if (typeof value !== "string") return "";

  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

// Only whitelisted fields of the old AI response are accepted from the client
const pickHistoryData = (data) => {
  if (!data || typeof data !== "object") return null;

  return {
    category: typeof data.category === "string" ? data.category : null,
    problemTitle: sanitizeText(data.problemTitle).slice(0, 100),
    summary: sanitizeText(data.summary).slice(0, 500),
    appliance: {
      name: sanitizeText(data.appliance?.name).slice(0, 80),
      brand: sanitizeText(data.appliance?.brand).slice(0, 80),
      model: sanitizeText(data.appliance?.model).slice(0, 80),
    },
    problem: {
      symptoms: Array.isArray(data.problem?.symptoms)
        ? data.problem.symptoms
            .filter((s) => typeof s === "string")
            .slice(0, 6)
            .map((s) => sanitizeText(s).slice(0, 150))
        : [],
    },
  };
};

const prepareHistory = (history) => {
  if (!Array.isArray(history)) return [];

  return history
    .slice(-MAX_HISTORY)
    .filter(
      (item) =>
        item &&
        typeof item === "object" &&
        ["user", "ai", "assistant"].includes(item.role),
    )
    .map((item) => {
      const data = pickHistoryData(item.data);

      return {
        role: item.role,
        text: sanitizeText(item.text).slice(0, 500),
        category:
          typeof item.category === "string"
            ? item.category
            : data?.category || null,
        data,
      };
    })
    .filter((item) => item.text);
};

const isEmpty = (value) =>
  value === undefined || value === null || value === "";

// Location is optional now: greetings and tips do not need it
const parseLocation = (latitude, longitude) => {
  if (isEmpty(latitude) && isEmpty(longitude)) {
    return { provided: false, valid: false };
  }

  const validType = (v) => typeof v === "number" || typeof v === "string";

  const lat = Number(latitude);
  const lng = Number(longitude);

  const valid =
    !isEmpty(latitude) &&
    !isEmpty(longitude) &&
    validType(latitude) &&
    validType(longitude) &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180;

  return { provided: true, valid, lat, lng };
};

// ------------------------------------
// MECHANIC SEARCH
// ------------------------------------

const searchMechanics = async ({ lat, lng, category, sortBy }) => {
  const maxRadius = RADIUS_TIERS[RADIUS_TIERS.length - 1];

  // One geo query up to the widest radius; results come sorted nearest first
  const addresses = await AddressModel.find({
    location: {
      $near: {
        $geometry: { type: "Point", coordinates: [lng, lat] },
        $maxDistance: maxRadius,
      },
    },
  })
    .limit(MAX_ADDRESSES)
    .lean();

  const mechanicIds = [
    ...new Set(
      addresses
        .map((address) => address.mechanic)
        .filter(Boolean)
        .map(String),
    ),
  ];

  if (!mechanicIds.length) {
    return { items: [], radius: maxRadius };
  }

  const mechanics = await MechanicModel.find({
    _id: { $in: mechanicIds },
    services: category,
    isApproved: true,
    isAvailable: true,
  })
    .populate("user", "name email phone profilePhoto")
    .lean();

  // A mechanic can have several addresses: keep the nearest one
  const addressMap = new Map();

  for (const address of addresses) {
    if (!address.mechanic) continue;

    const key = address.mechanic.toString();
    if (!addressMap.has(key)) addressMap.set(key, address);
  }

  const candidates = mechanics
    .map((mechanic) => {
      const address = addressMap.get(mechanic._id.toString());
      const coordinates = address?.location?.coordinates;

      if (!Array.isArray(coordinates) || coordinates.length !== 2) {
        return null;
      }

      const [mechanicLongitude, mechanicLatitude] = coordinates;

      if (
        !Number.isFinite(mechanicLongitude) ||
        !Number.isFinite(mechanicLatitude)
      ) {
        return null;
      }

      const distanceKm = calculateDistance(
        lat,
        lng,
        mechanicLatitude,
        mechanicLongitude,
      );

      return {
        mechanic,
        address,
        distanceKm: Number(distanceKm.toFixed(2)),
      };
    })
    .filter(Boolean);

  // Pick the smallest radius that has at least one mechanic
  let radius = RADIUS_TIERS[0];
  let selected = [];

  for (const tier of RADIUS_TIERS) {
    radius = tier;

    selected = candidates.filter(
      (item) => item.distanceKm <= tier / 1000 + 0.05,
    );

    if (selected.length) break;
  }

  const getRating = (item) =>
    Number(item.mechanic.rating ?? item.mechanic.averageRating ?? 0) || 0;

  selected.sort((a, b) => {
    if (sortBy === "rating") {
      return getRating(b) - getRating(a) || a.distanceKm - b.distanceKm;
    }

    return a.distanceKm - b.distanceKm;
  });

  const items = selected.map((item, index) => ({
    ...item,
    rank: index + 1,
    isNearest: index === 0 && sortBy !== "rating",
    etaMinutes: Math.max(
      5,
      Math.round((item.distanceKm / AVG_CITY_SPEED_KMPH) * 60),
    ),
  }));

  return { items, radius };
};

// ------------------------------------
// AI ANALYZE REPAIR PROBLEM
// ------------------------------------

export const analyzeProblem = async (req, res) => {
  const startedAt = Date.now();

  try {
    const body = req.body || {};
    const { latitude, longitude, history = [] } = body;

    // STEP 1: Validate problem

    const problem = sanitizeText(body.problem);

    if (!problem) {
      return res.status(400).json({
        success: false,
        message: "Please describe your repair problem",
      });
    }

    if (problem.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Problem description must be under 1000 characters",
      });
    }

    // STEP 2: Validate history

    if (!Array.isArray(history)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation history",
      });
    }

    const safeHistory = prepareHistory(history);

    // STEP 3: Validate location (only rejected if sent but invalid)

    const location = parseLocation(latitude, longitude);

    if (location.provided && !location.valid) {
      return res.status(400).json({
        success: false,
        message: "Valid latitude and longitude are required",
      });
    }

    const sortBy = ALLOWED_SORT.includes(body.sortBy)
      ? body.sortBy
      : "distance";

    // STEP 4: AI analysis (never throws for AI outages, it falls back)

    const aiResult = await analyzeRepairProblem(problem, safeHistory);

    if (!aiResult || typeof aiResult !== "object") {
      throw new Error("Invalid response received from AI service");
    }

    // STEP 5: Check relevance

    if (!aiResult.isRelevant) {
      return res.status(200).json({
        success: true,
        message: "This question is not related to FixNear services",
        ai: aiResult,
        mechanics: [],
        mechanicCount: 0,
      });
    }

    // STEP 6: Check category

    if (!aiResult.category) {
      return res.status(200).json({
        success: true,
        message: "More information is required",
        ai: aiResult,
        mechanics: [],
        mechanicCount: 0,
      });
    }

    // STEP 7: Check mechanic requirement

    if (!aiResult.needMechanic) {
      return res.status(200).json({
        success: true,
        message: "AI suggestions generated successfully",
        ai: aiResult,
        mechanics: [],
        mechanicCount: 0,
      });
    }

    // STEP 8: Location is needed from here on

    if (!location.valid) {
      return res.status(200).json({
        success: true,
        message: "Please enable location to find mechanics near you",
        locationRequired: true,
        ai: aiResult,
        mechanics: [],
        mechanicCount: 0,
      });
    }

    // STEP 9: Find nearby mechanics (3 km, widening to 5 km and 10 km)

    const { items, radius } = await searchMechanics({
      lat: location.lat,
      lng: location.lng,
      category: aiResult.category,
      sortBy,
    });

    const radiusKm = radius / 1000;
    const expandedSearch = radius > RADIUS_TIERS[0];

    // STEP 10: Final response

    let message;

    if (!items.length) {
      message = `No matching ${aiResult.category} mechanics are available within ${radiusKm} km`;
    } else if (expandedSearch) {
      message = `No mechanics within ${RADIUS_TIERS[0] / 1000} km, showing mechanics within ${radiusKm} km`;
    } else {
      message = "Nearby mechanics fetched successfully";
    }

    return res.status(200).json({
      success: true,
      message,
      ai: aiResult,
      mechanicCount: items.length,
      radius,
      radiusKm,
      expandedSearch,
      sortBy,
      mechanics: items,
      meta: { tookMs: Date.now() - startedAt },
    });
  } catch (error) {
    console.error("AI Analyze Problem Error:", error);

    return res.status(500).json({
      success: false,
      message:
        process.env.NODE_ENV === "production"
          ? "Unable to analyse your problem. Please try again."
          : error.message ||
            "Unable to analyse your problem. Please try again.",
    });
  }
};
