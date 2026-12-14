import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
  ArrowLeft,
  Camera,
  Trash2,
  Pencil,
  MapPin,
  UserRound,
  ShieldCheck,
  Wrench,
  X,
  Loader2,
  Mail,
  Phone,
  ImagePlus,
  AlertTriangle,
  BadgeCheck,
  BadgeInfo,
  Copy,
  Check,
  Plus,
  ChevronRight,
} from "lucide-react";

import { UpdateProfilePopup } from "./UpdateProfilePopup";

import {
  UpdateProfilePhotoThunk,
  DeleteProfilePhotoThunk,
} from "../../Store/User/userApi";

import {
  openEditProfilePopup,
  openEditAddressPopup,
  closeEditAddressPopup,
} from "../../Store/User/userSlice";

const roleLabel = {
  admin: "Administrator",
  user: "Customer",
  mechanic: "Mechanic",
};

const RoleIcon = ({ role, size = 14 }) => {
  if (role === "admin") return <ShieldCheck size={size} />;
  if (role === "mechanic") return <Wrench size={size} />;
  return <UserRound size={size} />;
};

const RING_RADIUS = 52;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const InfoCard = ({
  icon: Icon,
  label,
  value,
  muted,
  delay,
  onCopy,
  copied,
}) => (
  <div
    style={{ "--d": delay }}
    className="fx-rise group relative overflow-hidden rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#0D3B38]/35 hover:bg-white hover:shadow-[0_18px_36px_rgba(13,59,56,0.12)]"
  >
    <span className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#0D3B38] via-[#EAB308] to-[#0D3B38] transition-transform duration-500 group-hover:scale-x-100" />

    <div className="flex items-start gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/35 bg-[#0D3B38] text-[#EAB308] shadow-2xs transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110">
        <Icon size={20} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
          {label}
        </p>
        <p
          className={`mt-1 break-words text-[15px] font-bold sm:text-base ${
            muted ? "text-[#71717A]/70" : "text-[#141413]"
          }`}
        >
          {value}
        </p>
      </div>

      {onCopy && (
        <button
          type="button"
          onClick={onCopy}
          aria-label={`Copy ${label.toLowerCase()}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#0D3B38]/15 bg-white text-[#0D3B38] transition-all duration-200 hover:border-[#EAB308] hover:bg-[#0D3B38] hover:text-[#FEF08A] focus-visible:opacity-100 active:scale-90 sm:opacity-0 sm:group-hover:opacity-100"
        >
          {copied ? (
            <Check key="done" size={14} className="fx-tick" strokeWidth={2.8} />
          ) : (
            <Copy size={13} />
          )}
        </button>
      )}
    </div>
  </div>
);

export const Profile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const {
    isAuthorized,
    user,
    isEditProfilePopupOpen,
    isEditAddressPopupOpen,
    loading,
  } = useSelector((state) => state.userReducer);

  const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);
  const [shownPercent, setShownPercent] = useState(0);

  const shownRef = useRef(0);
  const copyTimer = useRef(null);

  const hasProfilePhoto = Boolean(user?.profilePhoto);

  // PROFILE STRENGTH
  const checklist = [
    { key: "name", label: "Name", done: Boolean(user?.name) },
    { key: "email", label: "Email address", done: Boolean(user?.email) },
    {
      key: "phone",
      label: "Phone number",
      done: Boolean(user?.phone),
      action: () => dispatch(openEditProfilePopup()),
    },
    {
      key: "photo",
      label: "Profile photo",
      done: hasProfilePhoto,
      action: () => fileInputRef.current?.click(),
    },
  ];

  const completedCount = checklist.filter((item) => item.done).length;
  const percent = Math.round((completedCount / checklist.length) * 100);
  const stepsLeft = checklist.length - completedCount;

  // COUNT-UP FOR PROFILE STRENGTH
  useEffect(() => {
    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    )?.matches;

    if (reduceMotion) {
      shownRef.current = percent;
      setShownPercent(percent);
      return;
    }

    const from = shownRef.current;
    const delta = percent - from;
    const duration = 1100;
    const startAt = performance.now() + 550;
    let frame;

    const tick = (now) => {
      const t = Math.min(Math.max((now - startAt) / duration, 0), 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.round(from + delta * eased);

      shownRef.current = value;
      setShownPercent(value);

      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [percent]);

  // CLEAR COPY TIMER ON UNMOUNT
  useEffect(() => () => clearTimeout(copyTimer.current), []);

  // ESCAPE KEY FOR MODALS
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (isDeletePopupOpen && !isDeletingPhoto) setIsDeletePopupOpen(false);
        if (isEditAddressPopupOpen) dispatch(closeEditAddressPopup());
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDeletePopupOpen, isDeletingPhoto, isEditAddressPopupOpen, dispatch]);

  // COPY TO CLIPBOARD
  const handleCopy = async (key, text) => {
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success("Copied to clipboard");

      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      toast.error("Could not copy. Please copy it manually.");
    }
  };

  // UPLOAD PROFILE PHOTO
  const handlePhotoSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be below 2 MB");
      event.target.value = "";
      return;
    }

    try {
      await dispatch(UpdateProfilePhotoThunk(file)).unwrap();
      toast.success("Profile photo updated");
    } catch (error) {
      toast.error(error?.message || "Failed to upload photo");
    }

    event.target.value = "";
  };

  // DELETE PROFILE PHOTO
  const handleDeletePhoto = async () => {
    setIsDeletingPhoto(true);
    try {
      await dispatch(DeleteProfilePhotoThunk()).unwrap();
      toast.success("Profile photo removed");
      setIsDeletePopupOpen(false);
    } catch (error) {
      toast.error(error?.message || "Failed to remove photo");
    } finally {
      setIsDeletingPhoto(false);
    }
  };

  const fontStyle = { fontFamily: "'Sora', sans-serif" };

  const styles = (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

      .fx-display { font-family: 'Sora', sans-serif; }

      /* ---------- KEYFRAMES ---------- */
      @keyframes fxRise {
        from { opacity: 0; transform: translateY(24px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes fxCardIn {
        0%   { opacity: 0; transform: translateY(30px) scale(0.98); }
        70%  { opacity: 1; transform: translateY(-3px) scale(1.002); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes fxBanner {
        from { clip-path: inset(0 0 100% 0); }
        to   { clip-path: inset(0 0 0 0); }
      }
      @keyframes fxAvatarPop {
        0%   { opacity: 0; transform: scale(0.55) rotate(-10deg); }
        70%  { opacity: 1; transform: scale(1.06) rotate(2deg); }
        100% { opacity: 1; transform: scale(1) rotate(0); }
      }
      @keyframes fxSpin {
        to { transform: rotate(360deg); }
      }
      @keyframes fxFloat {
        0%, 100% { transform: translateY(0); }
        50%      { transform: translateY(-10px); }
      }
      @keyframes fxAurora {
        0%   { background-position: 0% 50%; }
        100% { background-position: 100% 50%; }
      }
      @keyframes fxPing {
        0%        { transform: scale(1); opacity: 0.7; }
        80%, 100% { transform: scale(2.6); opacity: 0; }
      }
      @keyframes fxRadar {
        0%   { transform: scale(0.6); opacity: 0.6; }
        100% { transform: scale(2.1); opacity: 0; }
      }
      @keyframes fxShine {
        0%        { transform: translateX(-150%) skewX(-18deg); }
        55%, 100% { transform: translateX(280%) skewX(-18deg); }
      }
      @keyframes fxTick {
        0%   { transform: scale(0.3) rotate(-25deg); opacity: 0; }
        70%  { transform: scale(1.3) rotate(5deg); opacity: 1; }
        100% { transform: scale(1) rotate(0); opacity: 1; }
      }
      @keyframes fxFade {
        from { opacity: 0; }
        to   { opacity: 1; }
      }
      @keyframes fxModalIn {
        0%   { opacity: 0; transform: translateY(26px) scale(0.92); }
        65%  { opacity: 1; transform: translateY(-4px) scale(1.01); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes fxShake {
        0%, 100% { transform: rotate(0); }
        20% { transform: rotate(-12deg); }
        40% { transform: rotate(10deg); }
        60% { transform: rotate(-6deg); }
        80% { transform: rotate(4deg); }
      }
      @keyframes fxShimmer {
        0%   { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }

      /* ---------- ANIMATION CLASSES ---------- */
      .fx-rise       { animation: fxRise 0.65s cubic-bezier(0.22, 1, 0.36, 1) var(--d, 0s) both; }
      .fx-card       { animation: fxCardIn 0.75s cubic-bezier(0.22, 1, 0.36, 1) both; }
      .fx-banner     { animation: fxBanner 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.1s both; }
      .fx-avatar-pop { animation: fxAvatarPop 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.45s both; }
      .fx-spin       { animation: fxSpin 8s linear infinite; }
      .fx-spin-slow  { animation: fxSpin 36s linear infinite; }
      .fx-float      { animation: fxFloat 6s ease-in-out infinite; }
      .fx-ping       { animation: fxPing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite; }
      .fx-radar      { animation: fxRadar 2.4s ease-out infinite; }
      .fx-tick       { animation: fxTick 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
      .fx-backdrop   { animation: fxFade 0.25s ease both; }
      .fx-modal      { animation: fxModalIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
      .fx-shake      { animation: fxShake 0.6s ease 0.35s both; }

      .fx-shell-bg {
        background: radial-gradient(circle at 12% 10%, #F0F5F3 0%, #FAF9F6 50%, #F5F2EA 100%);
      }
      .fx-bg-dots {
        background-image: radial-gradient(rgba(13, 59, 56, 0.085) 1px, transparent 1px);
        background-size: 26px 26px;
      }
      .fx-aurora {
        background: linear-gradient(125deg, #072422, #0D3B38, #134E4A, #0D3B38, #072422);
        background-size: 250% 250%;
        animation: fxAurora 14s ease-in-out infinite alternate;
      }
      .fx-dots {
        background-image: radial-gradient(rgba(234, 179, 8, 0.28) 1px, transparent 1px);
        background-size: 20px 20px;
      }
      .fx-shimmer-line {
        background: linear-gradient(90deg, #0D3B38, #EAB308, #FEF08A, #EAB308, #0D3B38);
        background-size: 200% 100%;
        animation: fxShimmer 4s linear infinite;
      }

      /* Luxury Pill CTA (Forest Teal -> Metallic Gold Sweep + Shimmer) */
      .fx-luxury-btn {
        position: relative;
        overflow: hidden;
        background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
        border: 1.5px solid rgba(234, 179, 8, 0.55);
        color: #FFFFFF;
        transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                    box-shadow 0.32s ease,
                    color 0.3s ease;
      }
      .fx-luxury-btn::before {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
        transform: translateX(-101%);
        transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        z-index: 0;
      }
      .fx-luxury-btn:hover:not(:disabled)::before {
        transform: translateX(0);
      }
      .fx-luxury-btn:hover:not(:disabled) {
        color: #141413;
        box-shadow: 0 14px 28px -8px rgba(217, 119, 6, 0.45);
      }
      .fx-luxury-btn::after {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        width: 40%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.35), transparent);
        animation: fxShine 3.2s ease-in-out infinite;
        z-index: 1;
        pointer-events: none;
      }
      .fx-luxury-btn > * {
        position: relative;
        z-index: 2;
      }

      .fx-shine { position: relative; overflow: hidden; }
      .fx-shine::before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        width: 40%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.45), transparent);
        animation: fxShine 3.2s ease-in-out infinite;
      }

      @media (prefers-reduced-motion: reduce) {
        [class*="fx-"], [class*="fx-"]::before, [class*="fx-"]::after { animation: none !important; }
      }
    `}</style>
  );

  // NOT AUTHORIZED
  if (!isAuthorized || !user) {
    return (
      <>
        {styles}
        <div
          style={fontStyle}
          className="fx-shell-bg flex min-h-screen items-center justify-center p-5"
        >
          <div className="fx-card w-full max-w-sm overflow-hidden rounded-[30px] border border-[#0D3B38]/15 bg-white text-center shadow-[0_24px_60px_-15px_rgba(13,59,56,0.18)]">
            <div className="fx-shimmer-line h-1.5 w-full" />
            <div className="p-8">
              <div className="fx-float mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#EAB308]/50 bg-[#0D3B38] text-[#EAB308] shadow-lg">
                <UserRound size={30} />
              </div>
              <h2 className="fx-display text-2xl font-extrabold text-[#141413]">
                Log in to see your profile
              </h2>
              <p className="mt-2 text-sm text-[#71717A]">
                Your profile and account details are available after you log in.
              </p>
              <button
                onClick={() => navigate(-1)}
                className="fx-luxury-btn mt-6 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-extrabold shadow-[0_12px_26px_-8px_rgba(13,59,56,0.4)] hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <ArrowLeft size={17} />
                <span>Go back</span>
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  const ringOffset = RING_CIRCUMFERENCE * (1 - shownPercent / 100);

  return (
    <>
      {styles}

      <div
        style={fontStyle}
        className="fx-shell-bg relative min-h-screen overflow-x-hidden px-4 py-6 text-[#141413] sm:px-6 sm:py-10"
      >
        <div className="fx-bg-dots pointer-events-none fixed inset-0 z-0" />

        <div className="relative z-10 mx-auto max-w-5xl">
          {/* TOP BAR */}
          <div
            style={{ "--d": "0s" }}
            className="fx-rise mb-5 flex items-center justify-between gap-3"
          >
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="group inline-flex items-center gap-2 rounded-full border border-[#0D3B38]/18 bg-white/95 px-4 py-2 text-sm font-bold text-[#0D3B38] shadow-2xs transition hover:-translate-x-1 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-white active:scale-[0.98]"
            >
              <ArrowLeft
                size={16}
                strokeWidth={2.5}
                className="transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-[#EAB308]"
              />
              Back
            </button>

            <div className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/30 bg-white px-4 py-1.5 text-xs font-extrabold text-[#059669] shadow-2xs">
              <span className="relative flex h-2 w-2">
                <span className="fx-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#059669]" />
              </span>
              Account active
            </div>
          </div>

          {/* MAIN CARD */}
          <div className="fx-card overflow-hidden rounded-[30px] border border-[#0D3B38]/14 bg-white shadow-[0_28px_75px_-18px_rgba(13,59,56,0.18)]">
            {/* ============ COVER BANNER ============ */}
            <div className="fx-banner fx-aurora relative h-44 overflow-hidden sm:h-56">
              <div className="fx-dots pointer-events-none absolute inset-0" />

              {/* Decorative gold rings */}
              <span className="fx-spin-slow pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-2 border-dashed border-[#EAB308]/35" />
              <span className="fx-spin-slow pointer-events-none absolute -right-4 -top-8 h-48 w-48 rounded-full border border-white/15 [animation-direction:reverse]" />

              {/* Wrench watermark */}
              <Wrench
                size={150}
                strokeWidth={1.2}
                className="fx-float pointer-events-none absolute bottom-[-24px] right-[12%] hidden rotate-12 text-[#EAB308]/15 sm:block"
              />

              {/* Edit profile */}
              <button
                type="button"
                onClick={() => dispatch(openEditProfilePopup())}
                className="group absolute right-4 top-4 inline-flex items-center gap-2 rounded-full border border-[#EAB308]/50 bg-[#EAB308]/15 px-4 py-2 text-xs font-extrabold text-[#FEF08A] backdrop-blur-md transition-all duration-200 hover:bg-[#EAB308] hover:text-[#141413] active:scale-95 sm:right-6 sm:top-6 sm:text-sm"
              >
                <Pencil
                  size={14}
                  className="transition-transform duration-200 group-hover:-rotate-12"
                />
                Edit profile
              </button>
            </div>

            {/* ============ IDENTITY ROW ============ */}
            <div className="relative px-6 pb-2 sm:px-10">
              <div className="flex flex-col items-center gap-5 text-center md:flex-row md:items-start md:text-left">
                {/* Avatar */}
                <div className="fx-avatar-pop relative -mt-16 h-32 w-32 shrink-0 sm:-mt-[72px] sm:h-36 sm:w-36">
                  <span
                    className="fx-spin absolute -inset-[6px] rounded-full"
                    style={{
                      background:
                        "conic-gradient(from 0deg, #0D3B38, #EAB308, #FEF08A, #EAB308, #0D3B38)",
                    }}
                  />

                  <div className="relative h-full w-full overflow-hidden rounded-full border-[5px] border-white bg-[#FAF9F6] shadow-[0_18px_40px_rgba(13,59,56,0.28)]">
                    {hasProfilePhoto ? (
                      <img
                        src={user.profilePhoto}
                        alt={`${user.name}'s profile`}
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#0D3B38] text-[#EAB308]">
                        <UserRound size={60} strokeWidth={1.4} />
                      </div>
                    )}

                    {loading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-[#072422]/65">
                        <Loader2
                          size={28}
                          className="animate-spin text-[#EAB308]"
                        />
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Change profile photo"
                    className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-[#0D3B38] text-[#EAB308] shadow-[0_8px_18px_rgba(13,59,56,0.38)] transition-all duration-200 hover:scale-110 hover:rotate-6 hover:bg-[#EAB308] hover:text-[#141413] active:scale-95 disabled:opacity-50"
                  >
                    <Camera size={15} />
                  </button>
                </div>

                {/* Name + chips */}
                <div className="min-w-0 flex-1 md:pt-5">
                  <h1
                    style={{ "--d": "0.6s" }}
                    className="fx-rise fx-display break-words text-3xl font-extrabold leading-tight tracking-tight text-[#141413] sm:text-[34px]"
                  >
                    {user.name}
                  </h1>

                  <p
                    style={{ "--d": "0.68s" }}
                    className="fx-rise mt-1 break-all text-sm font-medium text-[#71717A]"
                  >
                    {user.email}
                  </p>

                  <div
                    style={{ "--d": "0.76s" }}
                    className="fx-rise mt-3 flex flex-wrap items-center justify-center gap-2 md:justify-start"
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAB308]/50 bg-[#0D3B38] px-3.5 py-1.5 text-xs font-extrabold text-[#FEF08A] shadow-2xs">
                      <RoleIcon role={user.role} size={13} />
                      {roleLabel[user.role] || user.role}
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#ECFDF5] px-3.5 py-1.5 text-xs font-extrabold text-[#059669]">
                      <BadgeCheck size={14} className="text-[#10B981]" />
                      Verified
                    </span>
                  </div>
                </div>

                {/* Photo actions */}
                <div
                  style={{ "--d": "0.84s" }}
                  className="fx-rise flex flex-wrap items-center justify-center gap-2.5 md:justify-end md:pt-5"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handlePhotoSelect}
                  />

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => fileInputRef.current?.click()}
                    className="fx-luxury-btn group inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold shadow-[0_10px_22px_-6px_rgba(13,59,56,0.36)] hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50 sm:text-sm"
                  >
                    <ImagePlus
                      size={16}
                      className="transition-transform duration-200 group-hover:scale-110"
                    />
                    <span>
                      {hasProfilePhoto ? "Change photo" : "Upload photo"}
                    </span>
                  </button>

                  {hasProfilePhoto && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => setIsDeletePopupOpen(true)}
                      className="group inline-flex items-center justify-center gap-2 rounded-full border border-red-200 bg-white px-4 py-2.5 text-xs font-extrabold text-red-600 transition-all duration-200 hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50 active:scale-[0.98] disabled:opacity-50 sm:text-sm"
                    >
                      <Trash2
                        size={15}
                        className="transition-transform duration-200 group-hover:-rotate-12"
                      />
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <p
                style={{ "--d": "0.9s" }}
                className="fx-rise mt-4 flex items-center justify-center gap-1.5 text-xs font-medium text-[#71717A] md:justify-end"
              >
                <BadgeInfo size={13} className="text-[#D97706]" />
                JPG, PNG or WebP, up to 2 MB
              </p>
            </div>

            <div className="fx-shimmer-line mx-6 mt-5 h-px sm:mx-10" />

            {/* ============ DETAILS ============ */}
            <div className="grid gap-8 px-6 py-8 sm:px-10 lg:grid-cols-[1fr_300px]">
              {/* Personal information */}
              <section>
                <div style={{ "--d": "0.95s" }} className="fx-rise mb-5">
                  <h2 className="fx-display text-2xl font-extrabold tracking-tight text-[#141413]">
                    Personal information
                  </h2>
                  <p className="mt-1 text-sm text-[#71717A]">
                    The name and contact details linked to your account.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <InfoCard
                    icon={UserRound}
                    label="Full name"
                    value={user.name}
                    delay="1s"
                  />
                  <InfoCard
                    icon={Mail}
                    label="Email address"
                    value={user.email}
                    delay="1.08s"
                    onCopy={() => handleCopy("email", user.email)}
                    copied={copiedKey === "email"}
                  />
                  <InfoCard
                    icon={Phone}
                    label="Phone number"
                    value={user.phone || "Not added yet"}
                    muted={!user.phone}
                    delay="1.16s"
                    onCopy={
                      user.phone
                        ? () => handleCopy("phone", user.phone)
                        : undefined
                    }
                    copied={copiedKey === "phone"}
                  />
                  <InfoCard
                    icon={ShieldCheck}
                    label="Account type"
                    value={roleLabel[user.role] || user.role}
                    delay="1.24s"
                  />
                </div>
              </section>

              {/* Profile strength */}
              <aside
                style={{ "--d": "1.05s" }}
                className="fx-rise h-fit rounded-[26px] border border-[#0D3B38]/12 bg-[#FAF9F6] p-6"
              >
                <h3 className="fx-display text-lg font-extrabold text-[#141413]">
                  Profile strength
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#71717A]">
                  A complete profile makes it easier for people to reach you.
                </p>

                {/* Ring */}
                <div className="relative mx-auto mt-5 h-36 w-36">
                  <svg
                    viewBox="0 0 128 128"
                    className="h-full w-full -rotate-90"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="fxRing" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#0D3B38" />
                        <stop offset="55%" stopColor="#D97706" />
                        <stop offset="100%" stopColor="#EAB308" />
                      </linearGradient>
                    </defs>
                    <circle
                      cx="64"
                      cy="64"
                      r={RING_RADIUS}
                      fill="none"
                      stroke="rgba(13, 59, 56, 0.12)"
                      strokeWidth="10"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r={RING_RADIUS}
                      fill="none"
                      stroke="url(#fxRing)"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      className="fx-display text-3xl font-extrabold text-[#141413]"
                      aria-label={`${percent} percent complete`}
                    >
                      {shownPercent}%
                    </span>
                    <span className="text-[11px] font-bold text-[#0D3B38]">
                      {percent === 100 ? "Complete" : `${stepsLeft} left`}
                    </span>
                  </div>
                </div>

                {/* Checklist */}
                <ul className="mt-5 space-y-2">
                  {checklist.map((item, index) => {
                    const rowStyle = { "--d": `${1.3 + index * 0.08}s` };

                    if (item.done) {
                      return (
                        <li
                          key={item.key}
                          style={rowStyle}
                          className="fx-rise flex items-center gap-3 rounded-xl px-3 py-2"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#EAB308]/50 bg-[#0D3B38] text-[#EAB308]">
                            <Check size={13} strokeWidth={3} />
                          </span>
                          <span className="text-sm font-bold text-[#141413]">
                            {item.label}
                          </span>
                        </li>
                      );
                    }

                    return (
                      <li key={item.key} style={rowStyle} className="fx-rise">
                        <button
                          type="button"
                          onClick={item.action}
                          className="group flex w-full items-center gap-3 rounded-xl border border-dashed border-[#0D3B38]/30 bg-white px-3 py-2 text-left transition-all duration-200 hover:border-solid hover:border-[#0D3B38] hover:bg-[#0D3B38]/5"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0D3B38]/10 text-[#0D3B38] transition-all duration-200 group-hover:rotate-90 group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]">
                            <Plus size={14} strokeWidth={2.8} />
                          </span>
                          <span className="flex-1 text-sm font-bold text-[#0D3B38]">
                            {item.label}
                          </span>
                          <ChevronRight
                            size={15}
                            className="text-[#D97706] transition-transform duration-200 group-hover:translate-x-1"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </aside>
            </div>

            {/* ============ MECHANIC SHOP ADDRESS ============ */}
            {user.role === "mechanic" && (
              <div className="px-6 pb-8 sm:px-10">
                <div
                  style={{ "--d": "1.5s" }}
                  className="fx-rise relative overflow-hidden rounded-[28px] border border-[#EAB308]/45 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] p-6 text-white shadow-[0_22px_50px_-14px_rgba(13,59,56,0.38)]"
                >
                  <div className="fx-dots pointer-events-none absolute inset-0 opacity-25" />
                  <span className="fx-spin-slow pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full border-2 border-dashed border-[#EAB308]/35" />

                  <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-5">
                      {/* Radar pin */}
                      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                        <span className="fx-radar absolute inset-0 rounded-full bg-[#EAB308]/35" />
                        <span
                          className="fx-radar absolute inset-0 rounded-full bg-[#EAB308]/35"
                          style={{ animationDelay: "1.2s" }}
                        />
                        <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[#EAB308]/60 bg-[#EAB308] text-[#141413] shadow-[0_10px_24px_rgba(217,119,6,0.35)]">
                          <MapPin size={26} />
                        </span>
                      </div>

                      <div>
                        <h3 className="fx-display text-xl font-extrabold text-white">
                          Shop location
                        </h3>
                        <p className="mt-1 max-w-md text-sm leading-6 text-white/80">
                          Customers nearby find you using this address. Keep it
                          up to date so they can reach your workshop.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => dispatch(openEditAddressPopup())}
                      className="fx-shine group inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[#EAB308] bg-gradient-to-r from-[#D97706] via-[#EAB308] to-[#FACC15] px-6 py-3 text-sm font-extrabold text-[#141413] shadow-[0_12px_26px_rgba(217,119,6,0.38)] transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                    >
                      <MapPin size={16} />
                      Change address
                      <ChevronRight
                        size={16}
                        className="transition-transform duration-200 group-hover:translate-x-1"
                      />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* FOOTER */}
            <div className="border-t border-[#0D3B38]/10 bg-[#FAF9F6] px-6 py-4 text-xs font-medium text-[#71717A] sm:px-10">
              Your details are only used to run your FixNear account.
            </div>
          </div>
        </div>

        {/* EDIT PROFILE POPUP */}
        {isEditProfilePopupOpen && <UpdateProfilePopup />}

        {/* ADDRESS POPUP PLACEHOLDER */}
        {isEditAddressPopupOpen && (
          <div
            onClick={() => dispatch(closeEditAddressPopup())}
            className="fx-backdrop fixed inset-0 z-40 flex items-center justify-center bg-[#072422]/65 p-4 backdrop-blur-md"
          >
            <div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="fx-modal w-full max-w-sm overflow-hidden rounded-[28px] border border-[#EAB308]/40 bg-white text-center shadow-[0_32px_80px_rgba(7,36,34,0.4)]"
            >
              <div className="fx-shimmer-line h-1.5 w-full" />
              <div className="p-7">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#EAB308]/50 bg-[#0D3B38] text-[#EAB308]">
                  <MapPin size={26} />
                </div>
                <h3 className="fx-display text-xl font-extrabold text-[#141413]">
                  Update shop address
                </h3>
                <p className="mt-2 text-sm text-[#71717A]">
                  Connect your UpdateAddressPopup component here.
                </p>
                <button
                  type="button"
                  onClick={() => dispatch(closeEditAddressPopup())}
                  className="fx-luxury-btn mt-6 w-full rounded-full py-3 text-sm font-extrabold active:scale-[0.98]"
                >
                  <span>Close</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DELETE PHOTO CONFIRMATION */}
        {isDeletePopupOpen && (
          <div
            className="fx-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#072422]/65 p-4 backdrop-blur-md"
            onClick={() => !isDeletingPhoto && setIsDeletePopupOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="fx-modal w-full max-w-sm overflow-hidden rounded-[28px] border border-red-200 bg-white shadow-[0_32px_80px_rgba(7,36,34,0.4)]"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="h-1.5 w-full bg-gradient-to-r from-[#B91C1C] to-[#DC2626]" />

              <div className="flex items-center justify-between px-6 pt-5">
                <span className="text-sm font-extrabold text-[#141413]">
                  Remove profile photo
                </span>
                <button
                  type="button"
                  onClick={() => setIsDeletePopupOpen(false)}
                  disabled={isDeletingPhoto}
                  aria-label="Close"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0D3B38]/12 bg-[#FAF9F6] text-[#3F3F46] transition hover:rotate-90 hover:bg-[#0D3B38] hover:text-[#EAB308] disabled:opacity-50"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-6 text-center">
                <div className="fx-shake mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
                  <AlertTriangle size={26} />
                </div>

                <h3 className="fx-display text-xl font-extrabold text-[#141413]">
                  Remove your photo?
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#71717A]">
                  Your profile will show a default icon until you upload a new
                  photo.
                </p>

                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsDeletePopupOpen(false)}
                    disabled={isDeletingPhoto}
                    className="flex-1 rounded-full border border-[#0D3B38]/18 bg-white py-3 text-sm font-extrabold text-[#0D3B38] transition hover:bg-[#FAF9F6] active:scale-[0.98] disabled:opacity-50"
                  >
                    Keep photo
                  </button>

                  <button
                    type="button"
                    onClick={handleDeletePhoto}
                    disabled={isDeletingPhoto}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#B91C1C] to-[#DC2626] py-3 text-sm font-extrabold text-white shadow-[0_10px_22px_rgba(220,38,38,0.3)] transition hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    {isDeletingPhoto ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Removing...
                      </>
                    ) : (
                      <>
                        <Trash2 size={16} />
                        Remove
                      </>
                    )}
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
