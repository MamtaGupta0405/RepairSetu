import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { CreateMechanicThunk } from "../../../Store/Admin/MechanicManagement/MechanicManagementApi";
import { closeCreateMechanicPopup } from "../../../Store/Admin/MechanicManagement/MechanicManagementSlice";
import { ShopLocationMap } from "./ShopLocationMap";

import {
  X,
  UserRound,
  Store,
  MapPin,
  Wrench,
  Plus,
  Loader2,
  LocateFixed,
  IndianRupee,
  Navigation,
  Check,
  Sparkles,
  Eye,
  EyeOff,
  Compass,
} from "lucide-react";

import toast from "react-hot-toast";

export const CreateMechanic = () => {
  const dispatch = useDispatch();

  const { actionLoading } = useSelector(
    (state) => state.mechanicManagementReducer,
  );

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    shopName: "",
    bio: "",
    services: [],
    experience: "",
    skills: [],
    serviceCharges: "",
    addressLine: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    coordinates: ["", ""],
  });

  const [skillInput, setSkillInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [mapPickerOpen, setMapPickerOpen] = useState(false);

  const [mapCenter, setMapCenter] = useState([19.076, 72.8777]);
  const [selectedPosition, setSelectedPosition] = useState(null);

  const servicesList = [
    "Refrigerator Repair",
    "Washing Machine Repair",
    "AC Repair",
    "TV Repair",
    "Microwave Repair",
    "Water Purifier Repair",
    "Electrician",
    "Other Electronics Repair",
  ];

  // Escape key handling
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key !== "Escape") return;
      if (mapPickerOpen) {
        setMapPickerOpen(false);
        return;
      }
      if (!actionLoading) {
        dispatch(closeCreateMechanicPopup());
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mapPickerOpen, actionLoading, dispatch]);

  // -----------------------------
  // FORM CHANGE
  // -----------------------------

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // -----------------------------
  // SERVICE SELECTION
  // -----------------------------

  const handleServiceChange = (service) => {
    setFormData((prev) => ({
      ...prev,
      services: prev.services.includes(service)
        ? prev.services.filter((item) => item !== service)
        : [...prev.services, service],
    }));
  };

  // -----------------------------
  // ADD SKILL
  // -----------------------------

  const handleAddSkill = () => {
    const skill = skillInput.trim();

    if (!skill) {
      toast.error("Please enter a skill");
      return;
    }

    if (formData.skills.includes(skill)) {
      toast.error("Skill already added");
      return;
    }

    setFormData((prev) => ({
      ...prev,
      skills: [...prev.skills, skill],
    }));

    setSkillInput("");
  };

  const handleRemoveSkill = (skill) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((item) => item !== skill),
    }));
  };

  // -----------------------------
  // COORDINATES CHANGE
  // -----------------------------

  const handleCoordinates = (index, value) => {
    setFormData((prev) => {
      const coordinates = [...prev.coordinates];
      coordinates[index] = value;

      return {
        ...prev,
        coordinates,
      };
    });

    const longitude = Number(index === 0 ? value : formData.coordinates[0]);
    const latitude = Number(index === 1 ? value : formData.coordinates[1]);

    if (
      value !== "" &&
      formData.coordinates[1 - index] !== "" &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude)
    ) {
      setSelectedPosition([latitude, longitude]);
      setMapCenter([latitude, longitude]);
    }
  };

  // -----------------------------
  // REVERSE GEOCODING
  // COORDINATES -> ADDRESS
  // -----------------------------

  const fillAddressFromCoordinates = async (latitude, longitude) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1&zoom=18`,
      );

      if (!response.ok) {
        throw new Error("Reverse geocoding failed");
      }

      const data = await response.json();
      const address = data.address || {};

      const addressLine = [
        address.house_number,
        address.road,
        address.neighbourhood,
        address.suburb,
      ]
        .filter(Boolean)
        .join(", ");

      const landmark =
        address.building ||
        address.amenity ||
        address.shop ||
        address.neighbourhood ||
        address.suburb ||
        address.quarter ||
        address.city_district ||
        "";

      const city =
        address.city ||
        address.town ||
        address.village ||
        address.municipality ||
        address.county ||
        "";

      const state = address.state || "";
      const pincode = address.postcode || "";

      setFormData((prev) => ({
        ...prev,
        addressLine:
          addressLine ||
          address.neighbourhood ||
          address.suburb ||
          address.city_district ||
          "",
        landmark,
        city,
        state,
        pincode,
        coordinates: [longitude.toString(), latitude.toString()],
      }));

      return true;
    } catch (error) {
      console.error("Reverse Geocoding Error:", error);
      toast.error("Unable to fetch address");
      return false;
    }
  };

  // -----------------------------
  // GET CURRENT LOCATION
  // -----------------------------

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setSelectedPosition([latitude, longitude]);
        setMapCenter([latitude, longitude]);

        const success = await fillAddressFromCoordinates(latitude, longitude);

        if (success) {
          toast.success("Current location selected");
        }

        setLocationLoading(false);
      },
      (error) => {
        console.error(error);
        toast.error("Unable to get current location");
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
      },
    );
  };

  // -----------------------------
  // MANUAL ADDRESS -> COORDINATES
  // -----------------------------

  const fillCoordinatesFromAddress = async () => {
    const { addressLine, landmark, city, state, pincode } = formData;

    if (!addressLine || !city || !state) {
      toast.error("Please enter Address, City and State first");
      return;
    }

    setLocationLoading(true);

    const toastId = "coordinates-toast";

    try {
      toast.loading("Finding shop coordinates...", {
        id: toastId,
      });

      const searchQueries = [
        [addressLine, landmark, city, state, pincode, "India"]
          .filter(Boolean)
          .join(", "),
        [addressLine, city, state, "India"].filter(Boolean).join(", "),
        [landmark, city, state, "India"].filter(Boolean).join(", "),
        [city, state, pincode, "India"].filter(Boolean).join(", "),
      ];

      let locationData = null;

      for (const query of searchQueries) {
        const url =
          `https://nominatim.openstreetmap.org/search?` +
          `format=json&limit=1&countrycodes=in&q=${encodeURIComponent(query)}`;

        const response = await fetch(url);

        if (!response.ok) {
          continue;
        }

        const data = await response.json();

        if (data?.length > 0) {
          locationData = data[0];
          break;
        }
      }

      if (!locationData) {
        toast.error("Location not found. Please select on map.", {
          id: toastId,
        });
        return;
      }

      const latitude = Number(locationData.lat);
      const longitude = Number(locationData.lon);

      setFormData((prev) => ({
        ...prev,
        coordinates: [longitude.toString(), latitude.toString()],
      }));

      setSelectedPosition([latitude, longitude]);
      setMapCenter([latitude, longitude]);

      toast.success("Coordinates filled successfully!", {
        id: toastId,
      });
    } catch (error) {
      console.error("Coordinate search error:", error);
      toast.error("Unable to find coordinates", {
        id: toastId,
      });
    } finally {
      setLocationLoading(false);
    }
  };

  // -----------------------------
  // MAP LOCATION SELECT
  // -----------------------------

  const handleMapSelect = async (position) => {
    const [latitude, longitude] = position;

    setSelectedPosition(position);
    setMapCenter(position);

    await fillAddressFromCoordinates(latitude, longitude);
  };

  // -----------------------------
  // CLOSE POPUP
  // -----------------------------

  const handleClose = () => {
    if (actionLoading) return;
    dispatch(closeCreateMechanicPopup());
  };

  // -----------------------------
  // SUBMIT FORM
  // -----------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.services.length) {
      toast.error("Please select at least one service");
      return;
    }

    if (formData.coordinates[0] === "" || formData.coordinates[1] === "") {
      toast.error("Please select mechanic location");
      return;
    }

    const longitude = Number(formData.coordinates[0]);
    const latitude = Number(formData.coordinates[1]);

    if (
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude) ||
      longitude < -180 ||
      longitude > 180 ||
      latitude < -90 ||
      latitude > 90
    ) {
      toast.error("Please enter valid coordinates");
      return;
    }

    const payload = {
      ...formData,
      experience: Number(formData.experience),
      serviceCharges: Number(formData.serviceCharges),
      coordinates: [longitude, latitude],
    };

    try {
      const result = await dispatch(CreateMechanicThunk(payload));

      if (CreateMechanicThunk.fulfilled.match(result)) {
        toast.success(
          result.payload?.message || "Mechanic created successfully",
        );
        dispatch(closeCreateMechanicPopup());
      } else {
        toast.error(result.payload?.message || "Unable to create mechanic");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    }
  };

  const hasCoordinates =
    formData.coordinates[0] !== "" && formData.coordinates[1] !== "";

  const inputClass =
    "w-full rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-medium text-[#141413] outline-none transition-all placeholder:text-[#71717A] focus:border-[#0D3B38] focus:bg-white focus:ring-4 focus:ring-[#0D3B38]/10";

  // -----------------------------
  // UI
  // -----------------------------

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes fxModalPopIn {
          0%   { opacity: 0; transform: translateY(22px) scale(0.955); }
          70%  { opacity: 1; transform: translateY(-2px) scale(1.002); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fxModalShimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes fxModalSpin {
          to { transform: rotate(360deg); }
        }

        .fx-modal-card {
          animation: fxModalPopIn 0.36s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .fx-modal-shimmer {
          background: linear-gradient(90deg, #0D3B38, #EAB308, #FACC15, #EAB308, #0D3B38);
          background-size: 200% 100%;
          animation: fxModalShimmer 4.2s linear infinite;
        }
        .fx-modal-orbit {
          animation: fxModalSpin 20s linear infinite;
        }
        .fx-modal-hero {
          background:
            radial-gradient(circle at 92% 10%, rgba(234, 179, 8, 0.24), transparent 46%),
            linear-gradient(125deg, #072422 0%, #0D3B38 55%, #134E4A 100%);
        }
        .fx-modal-grid {
          background-image:
            linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
          background-size: 28px 28px;
        }
        .fx-modal-scroll::-webkit-scrollbar { width: 6px; }
        .fx-modal-scroll::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #0D3B38, #D97706);
          border-radius: 999px;
        }

        @media (prefers-reduced-motion: reduce) {
          [class*="fx-modal-"] { animation: none !important; }
        }
      `}</style>

      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#072422]/65 p-3 backdrop-blur-xs sm:p-4"
      >
        <div className="fx-modal-card flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-[28px] border border-[#E2DFD7] bg-white shadow-[0_28px_80px_-12px_rgba(7,36,34,0.48)]">
          {/* HEADER */}
          <div className="fx-modal-hero relative shrink-0 overflow-hidden text-white">
            <div className="fx-modal-grid pointer-events-none absolute inset-0" />
            <div className="fx-modal-orbit pointer-events-none absolute -right-12 -top-14 h-40 w-40 rounded-full border-[2px] border-dashed border-[#EAB308]/25" />

            <div className="relative flex items-center justify-between px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EAB308]/40 bg-white/10 text-[#EAB308] backdrop-blur-xs">
                  <Store size={22} />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-extrabold tracking-tight sm:text-xl">
                      Create Mechanic
                    </h2>
                    <span className="hidden rounded-full border border-[#EAB308]/40 bg-[#EAB308]/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#EAB308] sm:inline-block">
                      New Partner
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-white/80">
                    Register a new mechanic account, shop details, and service
                    location
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={actionLoading}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:rotate-90 hover:border-[#EAB308] hover:bg-[#EAB308] hover:text-[#141413] disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="fx-modal-shimmer h-[3px]" />
          </div>

          {/* FORM */}
          <form
            onSubmit={handleSubmit}
            className="fx-modal-scroll flex-1 space-y-5 overflow-y-auto bg-[#FAF9F6] p-4 sm:p-6"
          >
            {/* PERSONAL INFORMATION */}
            <section className="rounded-[22px] border border-[#E2DFD7] bg-white p-4 shadow-[0_6px_20px_rgba(13,59,56,0.04)] sm:p-5">
              <div className="mb-4 flex items-center gap-2.5 border-b border-[#E2DFD7] pb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                  <UserRound size={18} />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#141413]">
                    Personal Information
                  </h3>
                  <p className="text-[11px] font-medium text-[#71717A]">
                    Login credentials and primary contact details
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#3F3F46]">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Rajesh Sharma"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#3F3F46]">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="mechanic@fixnear.com"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#3F3F46]">
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create a strong password"
                      className={`${inputClass} pr-10`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] transition hover:text-[#0D3B38]"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#3F3F46]">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="e.g. 9876543210"
                    className={inputClass}
                    required
                  />
                </div>
              </div>
            </section>

            {/* SHOP INFORMATION */}
            <section className="rounded-[22px] border border-[#E2DFD7] bg-white p-4 shadow-[0_6px_20px_rgba(13,59,56,0.04)] sm:p-5">
              <div className="mb-4 flex items-center gap-2.5 border-b border-[#E2DFD7] pb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                  <Store size={18} />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#141413]">
                    Shop Information
                  </h3>
                  <p className="text-[11px] font-medium text-[#71717A]">
                    Workshop identity, experience, and base visit charges
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#3F3F46]">
                    Shop Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    name="shopName"
                    value={formData.shopName}
                    onChange={handleChange}
                    placeholder="e.g. QuickCool Appliance Care"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#3F3F46]">
                    Experience (Years) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    name="experience"
                    type="number"
                    min="0"
                    value={formData.experience}
                    onChange={handleChange}
                    placeholder="e.g. 5"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#3F3F46]">
                    Service Charges (₹) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <IndianRupee
                      size={15}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0D3B38]"
                    />
                    <input
                      name="serviceCharges"
                      type="number"
                      min="0"
                      value={formData.serviceCharges}
                      onChange={handleChange}
                      placeholder="e.g. 299"
                      className={`${inputClass} pl-9`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#3F3F46]">
                    Shop Description
                  </label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Brief note about specialties and workshop..."
                    className={`${inputClass} resize-none`}
                    rows={2}
                  />
                </div>
              </div>
            </section>

            {/* SERVICES */}
            <section className="rounded-[22px] border border-[#E2DFD7] bg-white p-4 shadow-[0_6px_20px_rgba(13,59,56,0.04)] sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#E2DFD7] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                    <Wrench size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#141413]">
                      Services Offered <span className="text-rose-500">*</span>
                    </h3>
                    <p className="text-[11px] font-medium text-[#71717A]">
                      Select all appliance repair categories supported
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-[#0D3B38]/20 bg-[#F1F6F4] px-3 py-1 text-xs font-extrabold text-[#0D3B38]">
                  {formData.services.length} Selected
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {servicesList.map((service) => {
                  const isChecked = formData.services.includes(service);

                  return (
                    <label
                      key={service}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border-2 px-3.5 py-3 text-xs font-bold transition-all sm:text-sm ${
                        isChecked
                          ? "border-[#0D3B38] bg-[#F1F6F4] text-[#0D3B38] shadow-[0_4px_12px_rgba(13,59,56,0.10)]"
                          : "border-[#E2DFD7] bg-[#FAF9F6] text-[#52525B] hover:border-[#0D3B38]/35 hover:bg-white"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleServiceChange(service)}
                          className="sr-only"
                        />
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                            isChecked
                              ? "border-[#0D3B38] bg-[#0D3B38] text-[#EAB308]"
                              : "border-[#CBD5E1] bg-white"
                          }`}
                        >
                          {isChecked && <Check size={13} strokeWidth={3} />}
                        </span>
                        <span>{service}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* SKILLS */}
            <section className="rounded-[22px] border border-[#E2DFD7] bg-white p-4 shadow-[0_6px_20px_rgba(13,59,56,0.04)] sm:p-5">
              <div className="mb-3 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#141413]">
                    Mechanic Skills
                  </h3>
                  <p className="text-[11px] font-medium text-[#71717A]">
                    Add specific technical skills (e.g. Gas Refill, PCB Repair)
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  placeholder="Enter a skill and press Add or Enter..."
                  className={`${inputClass} flex-1`}
                />

                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] px-4 py-2.5 text-sm font-extrabold text-[#EAB308] shadow-[0_6px_16px_rgba(13,59,56,0.22)] transition hover:-translate-y-0.5 active:scale-95"
                >
                  <Plus size={17} />
                  Add
                </button>
              </div>

              {formData.skills.length > 0 && (
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {formData.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-2 rounded-full border border-[#0D3B38]/20 bg-[#F1F6F4] px-3.5 py-1.5 text-xs font-extrabold text-[#0D3B38]"
                    >
                      {skill}

                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        aria-label={`Remove ${skill}`}
                        className="flex h-4 w-4 items-center justify-center rounded-full bg-white text-[#0D3B38] transition hover:bg-rose-500 hover:text-white"
                      >
                        <X size={11} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* ADDRESS */}
            <section className="rounded-[22px] border border-[#E2DFD7] bg-white p-4 shadow-[0_6px_20px_rgba(13,59,56,0.04)] sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DFD7] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#141413]">
                      Shop Address & Location
                    </h3>
                    <p className="text-[11px] font-medium text-[#71717A]">
                      Use GPS, address lookup, or interactive map pin
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCurrentLocation}
                    disabled={locationLoading}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#0D3B38]/25 bg-[#F1F6F4] px-3 py-2 text-xs font-extrabold text-[#0D3B38] transition hover:bg-[#0D3B38] hover:text-[#EAB308] disabled:opacity-50"
                  >
                    {locationLoading ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <LocateFixed size={14} />
                    )}
                    Get Location
                  </button>

                  <button
                    type="button"
                    onClick={fillCoordinatesFromAddress}
                    disabled={locationLoading}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#0D3B38]/25 bg-[#F1F6F4] px-3 py-2 text-xs font-extrabold text-[#0D3B38] transition hover:bg-[#0D3B38] hover:text-[#EAB308] disabled:opacity-50"
                  >
                    {locationLoading ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Navigation size={14} />
                    )}
                    Get Coordinates
                  </button>

                  <button
                    type="button"
                    onClick={() => setMapPickerOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] px-3.5 py-2 text-xs font-extrabold text-white shadow-[0_6px_16px_rgba(13,59,56,0.22)] transition hover:-translate-y-0.5 active:scale-95"
                  >
                    <MapPin size={14} className="text-[#EAB308]" />
                    Select on Map
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#3F3F46]">
                    Address / Street <span className="text-rose-500">*</span>
                  </label>
                  <input
                    name="addressLine"
                    value={formData.addressLine}
                    onChange={handleChange}
                    placeholder="Shop no., street, area"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#3F3F46]">
                    Landmark
                  </label>
                  <input
                    name="landmark"
                    value={formData.landmark}
                    onChange={handleChange}
                    placeholder="Near station, chowk, or building"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#3F3F46]">
                    City <span className="text-rose-500">*</span>
                  </label>
                  <input
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="City"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#3F3F46]">
                    State <span className="text-rose-500">*</span>
                  </label>
                  <input
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="State"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#3F3F46]">
                    Pincode
                  </label>
                  <input
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    placeholder="e.g. 400050"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* COORDINATES */}
              <div className="mt-5 rounded-2xl border border-[#0D3B38]/20 bg-gradient-to-r from-[#F1F6F4] to-[#FAF9F6] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Compass size={16} className="text-[#0D3B38]" />
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#0D3B38]">
                      Shop Coordinates
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      hasCoordinates
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-[#92400E]"
                    }`}
                  >
                    {hasCoordinates ? "Coordinates Set" : "Required"}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#3F3F46]">
                      Longitude <span className="text-rose-500">*</span>
                    </label>

                    <input
                      type="number"
                      step="any"
                      value={formData.coordinates[0]}
                      onChange={(e) => handleCoordinates(0, e.target.value)}
                      placeholder="e.g. 72.8777"
                      className="w-full rounded-xl border border-[#E2DFD7] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#141413] outline-none transition focus:border-[#0D3B38] focus:ring-4 focus:ring-[#0D3B38]/10"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#3F3F46]">
                      Latitude <span className="text-rose-500">*</span>
                    </label>

                    <input
                      type="number"
                      step="any"
                      value={formData.coordinates[1]}
                      onChange={(e) => handleCoordinates(1, e.target.value)}
                      placeholder="e.g. 19.0760"
                      className="w-full rounded-xl border border-[#E2DFD7] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#141413] outline-none transition focus:border-[#0D3B38] focus:ring-4 focus:ring-[#0D3B38]/10"
                      required
                    />
                  </div>
                </div>

                <p className="mt-2.5 text-xs font-medium text-[#71717A]">
                  Enter the address first and click{" "}
                  <span className="font-extrabold text-[#0D3B38]">
                    "Get Coordinates"
                  </span>
                  , or pin directly on the map.
                </p>
              </div>
            </section>

            {/* FOOTER */}
            <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#E2DFD7] pt-4 sm:flex-row">
              <button
                type="button"
                onClick={handleClose}
                disabled={actionLoading}
                className="rounded-xl border border-[#E2DFD7] bg-white px-5 py-2.5 text-sm font-extrabold text-[#0D3B38] transition hover:border-[#0D3B38] hover:bg-[#F1F6F4] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={actionLoading}
                className="inline-flex min-w-44 items-center justify-center gap-2 rounded-xl border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] px-6 py-2.5 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(13,59,56,0.26)] transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(13,59,56,0.36)] active:scale-95 disabled:opacity-60"
              >
                {actionLoading ? (
                  <>
                    <Loader2
                      size={18}
                      className="animate-spin text-[#EAB308]"
                    />
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <Plus size={18} className="text-[#EAB308]" />
                    <span>Create Mechanic</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* MAP POPUP */}
        {mapPickerOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#072422]/75 p-3 backdrop-blur-xs">
            <div className="fx-modal-card flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden rounded-[26px] border border-[#E2DFD7] bg-white shadow-2xl">
              <div className="fx-modal-hero relative overflow-hidden text-white">
                <div className="fx-modal-grid pointer-events-none absolute inset-0" />
                <div className="relative flex items-center justify-between px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAB308]/40 bg-white/10 text-[#EAB308]">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold sm:text-lg">
                        Select Shop Location
                      </h3>
                      <p className="text-xs font-medium text-white/80">
                        Click anywhere on the map to pin the exact workshop
                        location
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setMapPickerOpen(false)}
                    aria-label="Close map picker"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:rotate-90 hover:border-[#EAB308] hover:bg-[#EAB308] hover:text-[#141413]"
                  >
                    <X size={19} />
                  </button>
                </div>
                <div className="fx-modal-shimmer h-[2px]" />
              </div>

              <div className="h-[450px] w-full">
                <ShopLocationMap
                  selectedPosition={selectedPosition}
                  mapCenter={mapCenter}
                  onSelect={handleMapSelect}
                />
              </div>

              <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E2DFD7] bg-[#FAF9F6] p-4 sm:flex-row">
                <div className="text-xs font-semibold text-[#71717A]">
                  {selectedPosition ? (
                    <span>
                      Pinned:{" "}
                      <span className="font-mono font-extrabold text-[#0D3B38]">
                        {Number(selectedPosition[0]).toFixed(5)},{" "}
                        {Number(selectedPosition[1]).toFixed(5)}
                      </span>
                    </span>
                  ) : (
                    <span>No location pinned yet</span>
                  )}
                </div>

                <div className="flex w-full justify-end gap-2.5 sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setMapPickerOpen(false)}
                    className="rounded-xl border border-[#E2DFD7] bg-white px-4 py-2 text-xs font-extrabold text-[#0D3B38] transition hover:border-[#0D3B38] hover:bg-[#F1F6F4] sm:text-sm"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedPosition) {
                        toast.error("Please select a location on map");
                        return;
                      }

                      setMapPickerOpen(false);
                      toast.success("Location selected successfully");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] px-5 py-2 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(13,59,56,0.26)] transition hover:-translate-y-0.5 sm:text-sm"
                  >
                    <Check size={16} className="text-[#EAB308]" />
                    Confirm Location
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
