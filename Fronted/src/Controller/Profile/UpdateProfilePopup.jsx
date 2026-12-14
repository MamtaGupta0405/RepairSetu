import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";

import {
  X,
  UserRound,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  Loader2,
  Save,
  ShieldCheck,
  Mail,
  ArrowRight,
  KeyRound,
  Sparkles,
} from "lucide-react";

import { closeEditProfilePopup } from "../../Store/User/userSlice";
import { UpdateProfileThunk } from "../../Store/User/userApi";

const getPasswordStrength = (pwd) => {
  if (!pwd) return { score: 0, label: "", color: "bg-[#0D3B38]/12", text: "" };

  let score = 0;
  if (pwd.length >= 8) score += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

  const levels = {
    1: { label: "Weak", color: "bg-red-500", text: "text-red-600" },
    2: { label: "Fair", color: "bg-[#D97706]", text: "text-[#B45309]" },
    3: { label: "Good", color: "bg-[#0D3B38]", text: "text-[#0D3B38]" },
    4: { label: "Strong", color: "bg-[#10B981]", text: "text-[#059669]" },
  };

  return { score, ...(levels[score] || levels[1]) };
};

export const UpdateProfilePopup = () => {
  const dispatch = useDispatch();

  const { user, loading } = useSelector((state) => state.userReducer);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    currentPassword: "",
    newPassword: "",
  });

  // INITIAL DATA
  useEffect(() => {
    if (!user) return;

    setFormData({
      name: user.name || "",
      phone: user.phone || "",
      currentPassword: "",
      newPassword: "",
    });
  }, [user]);

  // CLOSE POPUP
  const handleClose = () => {
    if (loading) return;
    dispatch(closeEditProfilePopup());
  };

  // ESCAPE KEY CLOSE
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const strength = useMemo(
    () => getPasswordStrength(formData.newPassword),
    [formData.newPassword],
  );

  // SUBMIT FORM
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const name = formData.name.trim();
    const phone = formData.phone.trim();

    if (!name) {
      toast.error("Name is required");
      return;
    }

    if (!phone) {
      toast.error("Phone number is required");
      return;
    }

    const isPasswordChanging =
      formData.currentPassword.trim() !== "" || formData.newPassword !== "";

    if (isPasswordChanging) {
      if (!formData.currentPassword || !formData.newPassword) {
        toast.error("Enter both current and new password");
        return;
      }

      if (formData.newPassword.length < 8) {
        toast.error("New password must be at least 8 characters");
        return;
      }
    }

    const payload = {
      name,
      phone,
    };

    if (isPasswordChanging) {
      payload.currentPassword = formData.currentPassword;
      payload.newPassword = formData.newPassword;
    }

    try {
      await dispatch(UpdateProfileThunk(payload)).unwrap();

      toast.success("Profile updated successfully");
      dispatch(closeEditProfilePopup());
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Profile update failed",
      );
    }
  };

  if (!user) return null;

  const inputClass =
    "peer w-full rounded-2xl border border-[#0D3B38]/15 bg-[#FAF9F6] py-3.5 pl-11 pr-4 text-sm font-semibold text-[#141413] outline-none transition-all duration-250 placeholder:font-normal placeholder:text-[#71717A] focus:-translate-y-0.5 focus:border-[#0D3B38] focus:bg-white focus:shadow-[0_10px_22px_rgba(13,59,56,0.08)] focus:ring-4 focus:ring-[#EAB308]/25";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes uppOverlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes uppModalSpring {
          0% {
            opacity: 0;
            transform: translateY(30px) scale(0.92);
          }
          68% {
            opacity: 1;
            transform: translateY(-4px) scale(1.01);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes uppSectionSlide {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes uppOrbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes uppBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          50%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .upp-overlay {
          font-family: 'Sora', sans-serif;
          animation: uppOverlayIn 0.25s ease-out forwards;
        }

        .upp-modal {
          animation: uppModalSpring 0.52s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .upp-sec-1 {
          opacity: 0;
          animation: uppSectionSlide 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.14s forwards;
        }

        .upp-sec-2 {
          opacity: 0;
          animation: uppSectionSlide 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.24s forwards;
        }

        .upp-orbit-cw {
          animation: uppOrbitSpin 24s linear infinite;
        }

        .upp-orbit-ccw {
          animation: uppOrbitSpin 16s linear infinite reverse;
        }

        /* Luxury Pill Save CTA (Forest Teal -> Metallic Gold Sweep + Shimmer) */
        .upp-luxury-save {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1.5px solid rgba(234, 179, 8, 0.55);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }

        .upp-luxury-save::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }

        .upp-luxury-save:hover:not(:disabled)::before {
          transform: translateX(0);
        }

        .upp-luxury-save:hover:not(:disabled) {
          color: #141413;
          box-shadow: 0 16px 32px -8px rgba(217, 119, 6, 0.48);
        }

        .upp-luxury-save::after {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.36),
            transparent
          );
          animation: uppBtnShine 3s infinite;
          z-index: 1;
          pointer-events: none;
        }

        .upp-luxury-save > * {
          position: relative;
          z-index: 2;
        }
      `}</style>

      <div
        className="upp-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#072422]/65 p-3 backdrop-blur-md sm:p-5"
        onClick={handleClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          className="upp-modal flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-[30px] border border-[#EAB308]/40 bg-white shadow-[0_32px_80px_rgba(7,36,34,0.42)]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* DEEP FOREST TEAL HERO HEADER */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] px-5 py-5 text-white sm:px-7">
            <div
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(234, 179, 8, 0.28) 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            />

            <div className="upp-orbit-cw pointer-events-none absolute -bottom-16 -right-12 h-44 w-44 rounded-full border-2 border-dashed border-[#EAB308]/35" />
            <div className="upp-orbit-ccw pointer-events-none absolute -bottom-10 -right-6 h-28 w-28 rounded-full border border-white/15" />

            <div className="relative z-10 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/50 bg-[#EAB308]/14 text-[#EAB308] backdrop-blur-xs transition-transform duration-300 hover:scale-110 hover:rotate-3">
                  <UserRound size={22} />
                </div>

                <div>
                  <div className="mb-0.5 inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[1.6px] text-[#FEF08A]">
                    <Sparkles
                      size={11}
                      className="animate-spin text-[#EAB308]"
                      style={{ animationDuration: "6s" }}
                    />
                    Account Settings
                  </div>

                  <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                    Edit Profile
                  </h2>

                  <p className="mt-0.5 text-xs font-medium text-white/75">
                    Update your personal details & security
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                aria-label="Close modal"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-all duration-200 hover:rotate-90 hover:border-[#EAB308] hover:bg-[#EAB308] hover:text-[#141413] active:scale-90 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* FORM */}
          <form
            id="profile-update-form"
            onSubmit={handleSubmit}
            className="flex-1 space-y-7 overflow-y-auto px-5 py-6 sm:px-7"
          >
            {/* PERSONAL INFORMATION */}
            <section className="upp-sec-1">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAB308]/35 bg-[#0D3B38] text-[#EAB308]">
                  <UserRound size={16} />
                </div>

                <div>
                  <h3 className="text-sm font-extrabold text-[#141413]">
                    Personal Information
                  </h3>

                  <p className="text-xs font-medium text-[#71717A]">
                    Your basic FixNear profile details
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {/* NAME */}
                <div>
                  <label className="mb-2 block text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#0D3B38]">
                    Full Name
                  </label>

                  <div className="relative">
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      maxLength={100}
                      autoComplete="name"
                      required
                      className={inputClass}
                    />

                    <UserRound
                      size={17}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#71717A] transition-all duration-200 peer-focus:scale-110 peer-focus:text-[#0D3B38]"
                    />
                  </div>
                </div>

                {/* PHONE */}
                <div>
                  <label className="mb-2 block text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#0D3B38]">
                    Phone Number
                  </label>

                  <div className="relative">
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter your phone number"
                      maxLength={15}
                      autoComplete="tel"
                      required
                      className={inputClass}
                    />

                    <Phone
                      size={17}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#71717A] transition-all duration-200 peer-focus:scale-110 peer-focus:text-[#0D3B38]"
                    />
                  </div>
                </div>

                {/* EMAIL */}
                <div>
                  <label className="mb-2 block text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#0D3B38]">
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#71717A]"
                    />

                    <input
                      type="email"
                      value={user.email || ""}
                      disabled
                      className="w-full cursor-not-allowed rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6]/70 py-3.5 pl-11 pr-4 text-sm font-semibold text-[#71717A]"
                    />
                  </div>

                  <p className="mt-1.5 text-[11px] font-medium text-[#71717A]">
                    Primary email address cannot be modified.
                  </p>
                </div>
              </div>
            </section>

            {/* SECURITY */}
            <section className="upp-sec-2 border-t border-[#0D3B38]/10 pt-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAB308]/35 bg-[#0D3B38] text-[#EAB308]">
                  <ShieldCheck size={17} />
                </div>

                <div>
                  <h3 className="text-sm font-extrabold text-[#141413]">
                    Account Security
                  </h3>

                  <p className="text-xs font-medium text-[#71717A]">
                    Update your login password
                  </p>
                </div>
              </div>

              {/* PASSWORD INFO */}
              <div className="mb-4 flex items-start gap-3 rounded-2xl border border-[#EAB308]/45 bg-[#FAF9F6] p-3.5">
                <KeyRound
                  size={16}
                  className="mt-0.5 shrink-0 text-[#D97706]"
                />

                <p className="text-xs font-medium leading-5 text-[#3F3F46]">
                  Leave both password fields blank if you only want to update
                  your name or phone number.
                </p>
              </div>

              <div className="space-y-4">
                {/* CURRENT PASSWORD */}
                <div>
                  <label className="mb-2 block text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#0D3B38]">
                    Current Password
                  </label>

                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      name="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleChange}
                      placeholder="Enter current password"
                      autoComplete="current-password"
                      className={`${inputClass} pr-12`}
                    />

                    <LockKeyhole
                      size={17}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#71717A] transition-all duration-200 peer-focus:scale-110 peer-focus:text-[#0D3B38]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword((prev) => !prev)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#71717A] transition-transform duration-200 hover:scale-110 hover:text-[#0D3B38]"
                    >
                      {showCurrentPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {/* NEW PASSWORD */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#0D3B38]">
                      New Password
                    </label>

                    {strength.label && (
                      <span
                        className={`rounded-full border border-[#0D3B38]/12 bg-[#FAF9F6] px-2.5 py-0.5 text-[11px] font-extrabold transition-all duration-300 ${strength.text}`}
                      >
                        {strength.label}
                      </span>
                    )}
                  </div>

                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleChange}
                      placeholder="Enter new password (min 8 chars)"
                      autoComplete="new-password"
                      className={`${inputClass} pr-12`}
                    />

                    <LockKeyhole
                      size={17}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#71717A] transition-all duration-200 peer-focus:scale-110 peer-focus:text-[#0D3B38]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#71717A] transition-transform duration-200 hover:scale-110 hover:text-[#0D3B38]"
                    >
                      {showNewPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  {/* LIVE 4-SEGMENT STRENGTH METER */}
                  {formData.newPassword && (
                    <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            level <= strength.score
                              ? `${strength.color} scale-y-110`
                              : "bg-[#0D3B38]/12"
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  <p className="mt-1.5 text-[11px] font-medium text-[#71717A]">
                    Use at least 8 characters with uppercase, numbers & symbols.
                  </p>
                </div>
              </div>
            </section>
          </form>

          {/* FOOTER */}
          <div className="border-t border-[#0D3B38]/10 bg-[#FAF9F6] px-5 py-4 sm:px-7">
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="rounded-full border border-[#0D3B38]/18 bg-white px-6 py-3 text-sm font-extrabold text-[#0D3B38] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#FAF9F6] active:scale-95 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                form="profile-update-form"
                disabled={loading}
                className="upp-luxury-save group inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-extrabold shadow-[0_14px_28px_-8px_rgba(13,59,56,0.4)] hover:-translate-y-0.5 active:scale-95 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    <span>Save Changes</span>
                    <ArrowRight
                      size={16}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
