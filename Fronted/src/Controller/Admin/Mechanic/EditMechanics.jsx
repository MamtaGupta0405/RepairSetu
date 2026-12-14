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
    "w-full rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-medium text-[#141413] placeholder-[#71717A] transition-all focus:border-[#0D3B38] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0D3B38]/10";

  const labelClass =
    "mb-1.5 block text-xs font-bold tracking-wide text-[#3F3F46]";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes fxModalPopIn {
          0%   { opacity: 0; transform: translateY(20px) scale(0.955); }
          70%  { opacity: 1; transform: translateY(-2px) scale(1.003); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fxModalShimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes fxModalSpin {
          to { transform: rotate(360deg); }
        }
        @keyframes fxSectionFade {
          0%   { opacity: 0; transform: translateY(8px); }
          100% { opacity: 1; transform: translateY(0); }
        }

        .fx-modal-card {
          animation: fxModalPopIn 0.34s cubic-bezier(0.22, 1, 0.36, 1) both;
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
        .fx-sec-1 { animation: fxSectionFade 0.35s ease-out 0.04s both; }
        .fx-sec-2 { animation: fxSectionFade 0.35s ease-out 0.09s both; }
        .fx-sec-3 { animation: fxSectionFade 0.35s ease-out 0.14s both; }
        .fx-sec-4 { animation: fxSectionFade 0.35s ease-out 0.19s both; }
        .fx-sec-5 { animation: fxSectionFade 0.35s ease-out 0.24s both; }

        /* Custom subtle scrollbar */
        .fx-scroll::-webkit-scrollbar { width: 6px; }
        .fx-scroll::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #0D3B38, #D97706);
          border-radius: 9999px;
        }

        @media (prefers-reduced-motion: reduce) {
          [class*="fx-"] { animation: none !important; }
        }
      `}</style>

      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#072422]/65 p-3 backdrop-blur-xs sm:p-4"
      >
        {/* MODAL CARD */}
        <div className="fx-modal-card relative flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-[26px] border border-[#E2DFD7] bg-white shadow-[0_28px_80px_-12px_rgba(7,36,34,0.48)]">
          {/* HEADER */}
          <div className="fx-modal-hero relative shrink-0 overflow-hidden px-6 py-4 text-white">
            <div className="fx-modal-grid pointer-events-none absolute inset-0" />
            <div className="fx-modal-orbit pointer-events-none absolute -right-12 -top-14 h-40 w-40 rounded-full border-[2px] border-dashed border-[#EAB308]/25" />

            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EAB308]/40 bg-white/10 text-[#EAB308] backdrop-blur-xs">
                  <Store size={21} />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-extrabold tracking-tight sm:text-xl">
                      Edit Mechanic Profile
                    </h2>
                    <span className="hidden rounded-full border border-[#EAB308]/40 bg-[#EAB308]/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#EAB308] sm:inline-block">
                      FixNear Partner
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-white/80">
                    Update partner credentials, shop details, services & address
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
                <X size={19} />
              </button>
            </div>
          </div>

          <div className="fx-modal-shimmer h-[3px] shrink-0" />

          {/* FORM BODY */}
          <form
            id="edit-mechanic-form"
            onSubmit={handleSubmit}
            className="fx-scroll flex-1 space-y-5 overflow-y-auto bg-[#FAF9F6] p-5 sm:p-6"
          >
            {/* 1. PERSONAL INFORMATION */}
            <section className="fx-sec-1 rounded-2xl border border-[#E2DFD7] bg-white p-5 shadow-[0_6px_20px_rgba(13,59,56,0.04)]">
              <div className="mb-4 flex items-center gap-2.5 border-b border-[#E2DFD7] pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                  <UserRound size={17} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#141413] sm:text-base">
                    Personal Information
                  </h3>
                  <p className="text-[11px] font-medium text-[#71717A]">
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
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0D3B38]"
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
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0D3B38]"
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
            <section className="fx-sec-2 rounded-2xl border border-[#E2DFD7] bg-white p-5 shadow-[0_6px_20px_rgba(13,59,56,0.04)]">
              <div className="mb-4 flex items-center gap-2.5 border-b border-[#E2DFD7] pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                  <Store size={17} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#141413] sm:text-base">
                    Shop Information
                  </h3>
                  <p className="text-[11px] font-medium text-[#71717A]">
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
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0D3B38]"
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
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0D3B38]"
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
            <section className="fx-sec-3 rounded-2xl border border-[#E2DFD7] bg-white p-5 shadow-[0_6px_20px_rgba(13,59,56,0.04)]">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DFD7] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                    <Wrench size={17} />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#141413] sm:text-base">
                      Services Offered *
                    </h3>
                    <p className="text-[11px] font-medium text-[#71717A]">
                      Select all repair categories supported by this shop
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-[#0D3B38]/20 bg-[#F1F6F4] px-3 py-1 text-xs font-extrabold text-[#0D3B38]">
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
                      className={`group flex items-center justify-between gap-2 rounded-xl border-2 px-3.5 py-2.5 text-left text-xs font-bold transition-all active:scale-[0.98] ${
                        isSelected
                          ? "border-[#0D3B38] bg-[#F1F6F4] text-[#0D3B38] shadow-[0_4px_12px_rgba(13,59,56,0.10)]"
                          : "border-[#E2DFD7] bg-[#FAF9F6] text-[#52525B] hover:border-[#0D3B38]/35 hover:bg-white hover:text-[#141413]"
                      }`}
                    >
                      <span className="truncate">{service}</span>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
                          isSelected
                            ? "border-[#0D3B38] bg-[#0D3B38] text-[#EAB308]"
                            : "border-[#CBD5E1] bg-white group-hover:border-[#0D3B38]/50"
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
            <section className="fx-sec-4 rounded-2xl border border-[#E2DFD7] bg-white p-5 shadow-[0_6px_20px_rgba(13,59,56,0.04)]">
              <div className="mb-3 flex items-center gap-2.5 border-b border-[#E2DFD7] pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                  <Sparkles size={17} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#141413] sm:text-base">
                    Technical Skills & Tags
                  </h3>
                  <p className="text-[11px] font-medium text-[#71717A]">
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
                      className="inline-flex items-center rounded-lg border border-[#0D3B38]/20 bg-[#F1F6F4] px-2.5 py-1 text-[11px] font-extrabold text-[#0D3B38]"
                    >
                      #{skill}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* 5. SHOP ADDRESS */}
            <section className="fx-sec-5 rounded-2xl border border-[#E2DFD7] bg-white p-5 shadow-[0_6px_20px_rgba(13,59,56,0.04)]">
              <div className="mb-4 flex items-center gap-2.5 border-b border-[#E2DFD7] pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                  <MapPin size={17} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#141413] sm:text-base">
                    Shop Address
                  </h3>
                  <p className="text-[11px] font-medium text-[#71717A]">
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
          <div className="flex items-center justify-end gap-3 border-t border-[#E2DFD7] bg-[#FAF9F6] px-6 py-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={actionLoading}
              className="rounded-xl border border-[#E2DFD7] bg-white px-5 py-2.5 text-sm font-extrabold text-[#0D3B38] transition hover:border-[#0D3B38] hover:bg-[#F1F6F4] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="edit-mechanic-form"
              disabled={actionLoading}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] px-6 py-2.5 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(13,59,56,0.26)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(13,59,56,0.36)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {actionLoading ? (
                <>
                  <Loader2 size={17} className="animate-spin text-[#EAB308]" />
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <Save size={17} className="text-[#EAB308]" />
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
