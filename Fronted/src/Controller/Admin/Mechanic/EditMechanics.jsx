import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";

import { UpdateMechanicThunk } from "../../../Store/Admin/MechanicManagement/MechanicManagementApi";
import { closeEditMechanicPopup } from "../../../Store/Admin/MechanicManagement/MechanicManagementSlice";

import {
  X,
  UserRound,
  Store,
  MapPin,
  Wrench,
  Loader2,
  Save,
  Sparkles,
  Check,
  IndianRupee,
  Briefcase,
  Mail,
  Phone,
} from "lucide-react";

export const EditMechanics = () => {
  const dispatch = useDispatch();

  const { selectedMechanic, actionLoading } = useSelector(
    (state) => state.mechanicManagementReducer,
  );

  const [formData, setFormData] = useState({
    name: "",
    email: "",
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
  });

  const [skillsInput, setSkillsInput] = useState("");

  // Services list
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

  // Escape key closes modal when not updating
  useEffect(() => {
    if (!selectedMechanic) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !actionLoading) {
        dispatch(closeEditMechanicPopup());
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedMechanic, actionLoading, dispatch]);

  // Load selected mechanic data
  useEffect(() => {
    if (!selectedMechanic) return;

    const mechanic = selectedMechanic;
    const user = selectedMechanic.user || {};
    const address = selectedMechanic.address || {};
    const loadedSkills = mechanic.skills || [];

    setFormData({
      // User Information
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",

      // Mechanic Information
      shopName: mechanic.shopName || "",
      bio: mechanic.bio || "",
      services: mechanic.services || [],
      experience: mechanic.experience ?? "",
      skills: loadedSkills,
      serviceCharges: mechanic.serviceCharges ?? "",

      // Address Information
      addressLine: address.addressLine || "",
      landmark: address.landmark || "",
      city: address.city || "",
      state: address.state || "",
      pincode: address.pincode || "",
    });

    setSkillsInput(loadedSkills.join(", "));
  }, [selectedMechanic]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Service selection
  const handleServiceChange = (service) => {
    setFormData((prev) => ({
      ...prev,
      services: prev.services.includes(service)
        ? prev.services.filter((item) => item !== service)
        : [...prev.services, service],
    }));
  };

  // Skills change
  const handleSkillsChange = (e) => {
    const rawValue = e.target.value;
    setSkillsInput(rawValue);

    const parsedSkills = rawValue
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    setFormData((prev) => ({
      ...prev,
      skills: parsedSkills,
    }));
  };

  // Close popup
  const handleClose = () => {
    if (actionLoading) return;
    dispatch(closeEditMechanicPopup());
  };

  // Submit updated mechanic
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedMechanic?._id) {
      toast.error("Mechanic ID not found");
      return;
    }

    if (!formData.services.length) {
      toast.error("Please select at least one service");
      return;
    }

    const mechanicData = {
      ...formData,
      experience: Number(formData.experience),
      serviceCharges: Number(formData.serviceCharges),
    };

    try {
      const result = await dispatch(
        UpdateMechanicThunk({
          id: selectedMechanic._id,
          mechanicData,
        }),
      );

      if (UpdateMechanicThunk.fulfilled.match(result)) {
        toast.success(
          result.payload?.message || "Mechanic updated successfully",
        );

        dispatch(closeEditMechanicPopup());
      } else {
        toast.error(result.payload?.message || "Unable to update mechanic");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    }
  };

  if (!selectedMechanic) return null;

  const inputBaseClass =
    "w-full rounded-xl border border-[#DBEAFE] bg-white px-3.5 py-2.5 text-sm font-medium text-[#0B1B3A] placeholder-[#8C9BB5] shadow-2xs transition-all focus:border-[#2563EB] focus:bg-[#FAFCFF] focus:outline-none focus:ring-4 focus:ring-[#2563EB]/10";

  const labelClass =
    "mb-1.5 block text-xs font-bold tracking-wide text-[#3B4E72]";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

        .fx-modal-display { font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; }

        @keyframes fxModalPopIn {
          0%   { opacity: 0; transform: translateY(18px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fxPrimaryShimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes fxSectionFade {
          0%   { opacity: 0; transform: translateY(8px); }
          100% { opacity: 1; transform: translateY(0); }
        }

        .fx-modal-card {
          animation: fxModalPopIn 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .fx-primary-shimmer {
          background: linear-gradient(90deg, #1D4ED8, #3B82F6, #DBEAFE, #3B82F6, #1D4ED8);
          background-size: 200% 100%;
          animation: fxPrimaryShimmer 3.5s linear infinite;
        }
        .fx-sec-1 { animation: fxSectionFade 0.35s ease-out 0.04s both; }
        .fx-sec-2 { animation: fxSectionFade 0.35s ease-out 0.09s both; }
        .fx-sec-3 { animation: fxSectionFade 0.35s ease-out 0.14s both; }
        .fx-sec-4 { animation: fxSectionFade 0.35s ease-out 0.19s both; }
        .fx-sec-5 { animation: fxSectionFade 0.35s ease-out 0.24s both; }

        /* Custom subtle scrollbar */
        .fx-scroll::-webkit-scrollbar { width: 6px; }
        .fx-scroll::-webkit-scrollbar-track { background: #F4F8FF; }
        .fx-scroll::-webkit-scrollbar-thumb { background: #CBD9F4; border-radius: 9999px; }
        .fx-scroll::-webkit-scrollbar-thumb:hover { background: #93B4EB; }

        @media (prefers-reduced-motion: reduce) {
          [class*="fx-"] { animation: none !important; }
        }
      `}</style>

      <div
        style={{ fontFamily: "'DM Sans', sans-serif" }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B1B3A]/55 p-3 sm:p-4 backdrop-blur-xs"
      >
        {/* MODAL CARD */}
        <div className="fx-modal-card relative flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-[26px] border border-[#DBEAFE] bg-white shadow-[0_28px_80px_-12px_rgba(11,27,58,0.45)]">
          {/* HEADER */}
          <div className="border-b border-[#E4ECFA] bg-gradient-to-r from-[#F0F6FF] via-[#F7FAFF] to-white px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DBEAFE] text-[#1D4ED8] shadow-2xs">
                  <Store size={21} />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="fx-modal-display text-lg font-extrabold tracking-tight text-[#0B1B3A] sm:text-xl">
                      Edit Mechanic Profile
                    </h2>
                    <span className="hidden rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold text-[#1D4ED8] sm:inline-block">
                      FixNear Partner
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#506386]">
                    Update partner credentials, shop details, services & address
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={actionLoading}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4ECFA] bg-white text-[#6B7C99] transition hover:rotate-90 hover:border-[#BFDBFE] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>
          </div>

          <div className="fx-primary-shimmer h-[3px] shrink-0" />

          {/* FORM BODY */}
          <form
            id="edit-mechanic-form"
            onSubmit={handleSubmit}
            className="fx-scroll flex-1 space-y-5 overflow-y-auto bg-[#FAFCFF] p-5 sm:p-6"
          >
            {/* 1. PERSONAL INFORMATION */}
            <section className="fx-sec-1 rounded-2xl border border-[#E4ECFA] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(11,27,58,0.05)]">
              <div className="mb-4 flex items-center gap-2.5 border-b border-[#F0F5FF] pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <UserRound size={17} />
                </div>
                <div>
                  <h3 className="fx-modal-display text-sm font-extrabold text-[#0B1B3A] sm:text-base">
                    Personal Information
                  </h3>
                  <p className="text-[11px] font-medium text-[#6B7C99]">
                    Account owner contact details
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className={labelClass}>Full Name *</label>
                  <div className="relative">
                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Rajesh Sharma"
                      className={inputBaseClass}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Email Address *</label>
                  <div className="relative">
                    <Mail
                      size={15}
                      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#8C9BB5]"
                    />
                    <input
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="mechanic@fixnear.in"
                      className={`${inputBaseClass} pl-9`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Phone Number *</label>
                  <div className="relative">
                    <Phone
                      size={15}
                      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#8C9BB5]"
                    />
                    <input
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      className={`${inputBaseClass} pl-9`}
                      required
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 2. SHOP INFORMATION */}
            <section className="fx-sec-2 rounded-2xl border border-[#E4ECFA] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(11,27,58,0.05)]">
              <div className="mb-4 flex items-center gap-2.5 border-b border-[#F0F5FF] pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <Store size={17} />
                </div>
                <div>
                  <h3 className="fx-modal-display text-sm font-extrabold text-[#0B1B3A] sm:text-base">
                    Shop Information
                  </h3>
                  <p className="text-[11px] font-medium text-[#6B7C99]">
                    Storefront name, experience & base pricing
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className={labelClass}>Shop Name *</label>
                  <input
                    name="shopName"
                    value={formData.shopName}
                    onChange={handleChange}
                    placeholder="e.g. Sharma Cooling & Appliances"
                    className={inputBaseClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Experience (Years) *</label>
                  <div className="relative">
                    <Briefcase
                      size={15}
                      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#8C9BB5]"
                    />
                    <input
                      name="experience"
                      type="number"
                      min="0"
                      value={formData.experience}
                      onChange={handleChange}
                      placeholder="e.g. 5"
                      className={`${inputBaseClass} pl-9`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Service Charges (₹) *</label>
                  <div className="relative">
                    <IndianRupee
                      size={15}
                      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#8C9BB5]"
                    />
                    <input
                      name="serviceCharges"
                      type="number"
                      min="0"
                      value={formData.serviceCharges}
                      onChange={handleChange}
                      placeholder="e.g. 299"
                      className={`${inputBaseClass} pl-9`}
                      required
                    />
                  </div>
                </div>

                <div className="md:col-span-3">
                  <label className={labelClass}>Shop Bio / Description</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Briefly describe shop specialties, turnaround time, and service guarantee..."
                    className={`${inputBaseClass} resize-none`}
                    rows={2}
                  />
                </div>
              </div>
            </section>

            {/* 3. SERVICES */}
            <section className="fx-sec-3 rounded-2xl border border-[#E4ECFA] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(11,27,58,0.05)]">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F5FF] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                    <Wrench size={17} />
                  </div>
                  <div>
                    <h3 className="fx-modal-display text-sm font-extrabold text-[#0B1B3A] sm:text-base">
                      Services Offered *
                    </h3>
                    <p className="text-[11px] font-medium text-[#6B7C99]">
                      Select all repair categories supported by this shop
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#1D4ED8]">
                  {formData.services.length} Selected
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {servicesList.map((service) => {
                  const isSelected = formData.services.includes(service);
                  return (
                    <button
                      type="button"
                      key={service}
                      onClick={() => handleServiceChange(service)}
                      className={`group flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition-all active:scale-[0.98] ${
                        isSelected
                          ? "border-[#2563EB] bg-gradient-to-r from-[#EFF6FF] to-[#DBEAFE]/60 text-[#1D4ED8] shadow-[0_4px_12px_rgba(37,99,235,0.12)]"
                          : "border-[#E4ECFA] bg-white text-[#506386] hover:border-[#BFDBFE] hover:bg-[#F8FAFF] hover:text-[#0B1B3A]"
                      }`}
                    >
                      <span className="truncate">{service}</span>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
                          isSelected
                            ? "border-[#2563EB] bg-[#2563EB] text-white"
                            : "border-[#CBD9F4] bg-white group-hover:border-[#93B4EB]"
                        }`}
                      >
                        {isSelected && <Check size={12} strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4. MECHANIC SKILLS */}
            <section className="fx-sec-4 rounded-2xl border border-[#E4ECFA] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(11,27,58,0.05)]">
              <div className="mb-3 flex items-center gap-2.5 border-b border-[#F0F5FF] pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <Sparkles size={17} />
                </div>
                <div>
                  <h3 className="fx-modal-display text-sm font-extrabold text-[#0B1B3A] sm:text-base">
                    Technical Skills & Tags
                  </h3>
                  <p className="text-[11px] font-medium text-[#6B7C99]">
                    Comma-separated specializations (e.g. Motor Repair, Wiring,
                    PCB Repair)
                  </p>
                </div>
              </div>

              <textarea
                name="skills"
                value={skillsInput}
                onChange={handleSkillsChange}
                placeholder="Motor Repair, Gas Refilling, PCB Repair, Inverter AC..."
                className={`${inputBaseClass} resize-none`}
                rows={2}
              />

              {formData.skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {formData.skills.map((skill, idx) => (
                    <span
                      key={`${skill}-${idx}`}
                      className="inline-flex items-center rounded-lg border border-[#DBEAFE] bg-[#F4F8FF] px-2.5 py-1 text-[11px] font-bold text-[#1D4ED8]"
                    >
                      #{skill}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* 5. SHOP ADDRESS */}
            <section className="fx-sec-5 rounded-2xl border border-[#E4ECFA] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(11,27,58,0.05)]">
              <div className="mb-4 flex items-center gap-2.5 border-b border-[#F0F5FF] pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <MapPin size={17} />
                </div>
                <div>
                  <h3 className="fx-modal-display text-sm font-extrabold text-[#0B1B3A] sm:text-base">
                    Shop Address
                  </h3>
                  <p className="text-[11px] font-medium text-[#6B7C99]">
                    Physical storefront location for nearby customer discovery
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Street / Building Address *
                  </label>
                  <input
                    name="addressLine"
                    value={formData.addressLine}
                    onChange={handleChange}
                    placeholder="Shop No. 12, Main Market Road"
                    className={inputBaseClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Landmark</label>
                  <input
                    name="landmark"
                    value={formData.landmark}
                    onChange={handleChange}
                    placeholder="Near Metro Station / Bus Stop"
                    className={inputBaseClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>City *</label>
                  <input
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="City"
                    className={inputBaseClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>State *</label>
                  <input
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="State"
                    className={inputBaseClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Pincode</label>
                  <input
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    placeholder="e.g. 400001"
                    className={inputBaseClass}
                  />
                </div>
              </div>
            </section>
          </form>

          {/* FOOTER */}
          <div className="flex items-center justify-end gap-3 border-t border-[#E4ECFA] bg-[#F8FAFF] px-6 py-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={actionLoading}
              className="rounded-xl border border-[#DBEAFE] bg-white px-5 py-2.5 text-sm font-bold text-[#506386] transition hover:bg-[#EAF2FF] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="edit-mechanic-form"
              disabled={actionLoading}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] px-6 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(37,99,235,0.28)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(37,99,235,0.38)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {actionLoading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <Save size={17} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
