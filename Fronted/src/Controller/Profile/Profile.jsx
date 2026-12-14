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
    className="fx-rise group relative overflow-hidden rounded-2xl border border-[#DBEAFE] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-[0_18px_36px_rgba(37,99,235,0.16)]"
  >
    <span className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] transition-transform duration-500 group-hover:scale-x-100" />

    <div className="flex items-start gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#2563EB] transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-[#2563EB] group-hover:to-[#0EA5E9] group-hover:text-white">
        <Icon size={21} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-[#6B7C99]">{label}</p>
        <p
          className={`mt-1 break-words text-[15px] font-semibold sm:text-base ${
            muted ? "text-[#9BA9C2]" : "text-[#0B1B3A]"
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
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#2563EB] transition-all duration-200 hover:bg-[#2563EB] hover:text-white focus-visible:opacity-100 active:scale-90 sm:opacity-0 sm:group-hover:opacity-100"
        >
          {copied ? (
            <Check key="done" size={15} className="fx-tick" strokeWidth={2.8} />
          ) : (
            <Copy size={14} />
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

  const fontStyle = { fontFamily: "'DM Sans', sans-serif" };

  const styles = (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

      .fx-display { font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; }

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
        50%      { transform: translateY(-12px); }
      }
      @keyframes fxAurora {
        0%   { background-position: 0% 50%; }
        100% { background-position: 100% 50%; }
      }
      @keyframes fxBlob {
        0%, 100% { transform: translate(0, 0) scale(1); }
        33%      { transform: translate(30px, -14px) scale(1.12); }
        66%      { transform: translate(-22px, 12px) scale(0.94); }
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
      .fx-spin       { animation: fxSpin 7s linear infinite; }
      .fx-spin-slow  { animation: fxSpin 40s linear infinite; }
      .fx-float      { animation: fxFloat 6s ease-in-out infinite; }
      .fx-blob       { animation: fxBlob 14s ease-in-out infinite; }
      .fx-ping       { animation: fxPing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite; }
      .fx-radar      { animation: fxRadar 2.4s ease-out infinite; }
      .fx-tick       { animation: fxTick 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
      .fx-backdrop   { animation: fxFade 0.25s ease both; }
      .fx-modal      { animation: fxModalIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
      .fx-shake      { animation: fxShake 0.6s ease 0.35s both; }

      .fx-aurora {
        background: linear-gradient(115deg, #1E3A8A, #1D4ED8, #2563EB, #0EA5E9, #2563EB, #1D4ED8, #1E3A8A);
        background-size: 300% 300%;
        animation: fxAurora 14s ease-in-out infinite alternate;
      }
      .fx-dots {
        background-image: radial-gradient(rgba(255, 255, 255, 0.18) 1.2px, transparent 1.2px);
        background-size: 20px 20px;
      }
      .fx-shimmer-line {
        background: linear-gradient(90deg, #1D4ED8, #38BDF8, #E0F2FE, #38BDF8, #1D4ED8);
        background-size: 200% 100%;
        animation: fxShimmer 4s linear infinite;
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
        [class*="fx-"], [class*="fx-"]::before { animation: none !important; }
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
          className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#EAF2FF] to-[#F6F9FF] p-5"
        >
          <div className="fx-card w-full max-w-sm overflow-hidden rounded-[28px] bg-white text-center shadow-[0_24px_60px_rgba(37,99,235,0.18)]">
            <div className="fx-shimmer-line h-2 w-full" />
            <div className="p-8">
              <div className="fx-float mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_10px_24px_rgba(37,99,235,0.35)]">
                <UserRound size={30} />
              </div>
              <h2 className="fx-display text-2xl font-extrabold text-[#0B1B3A]">
                Log in to see your profile
              </h2>
              <p className="mt-2 text-sm text-[#6B7C99]">
                Your profile and account details are available after you log in.
              </p>
              <button
                onClick={() => navigate(-1)}
                className="fx-shine mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] py-3.5 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.30)] transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:scale-[0.98]"
              >
                <ArrowLeft size={18} />
                Go back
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
        className="relative min-h-screen overflow-x-hidden bg-gradient-to-b from-[#EAF2FF] to-[#F6F9FF] px-4 py-6 sm:px-6 sm:py-10"
      >
        {/* Soft background glows */}
        <div className="fx-blob pointer-events-none fixed -left-28 top-10 h-80 w-80 rounded-full bg-[#93C5FD]/30 blur-3xl" />
        <div
          className="fx-blob pointer-events-none fixed -bottom-28 -right-20 h-96 w-96 rounded-full bg-[#7DD3FC]/30 blur-3xl"
          style={{ animationDelay: "-6s" }}
        />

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
              className="group inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#1D4ED8] shadow-[0_2px_8px_rgba(37,99,235,0.10)] transition hover:bg-[#2563EB] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:scale-[0.98]"
            >
              <ArrowLeft
                size={17}
                className="transition-transform duration-200 group-hover:-translate-x-1"
              />
              Back
            </button>

            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-[#1F7A56] shadow-[0_2px_8px_rgba(37,99,235,0.08)]">
              <span className="relative flex h-2 w-2">
                <span className="fx-ping absolute inline-flex h-full w-full rounded-full bg-[#34D399]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#1F9D6B]" />
              </span>
              Account active
            </div>
          </div>

          {/* MAIN CARD */}
          <div className="fx-card overflow-hidden rounded-[28px] bg-white shadow-[0_30px_80px_rgba(37,99,235,0.20)]">
            {/* ============ COVER BANNER ============ */}
            <div className="fx-banner fx-aurora relative h-44 overflow-hidden sm:h-56">
              <div className="fx-dots pointer-events-none absolute inset-0" />

              <div className="fx-blob pointer-events-none absolute -left-10 -top-16 h-56 w-56 rounded-full bg-[#7DD3FC]/45 blur-2xl" />
              <div
                className="fx-blob pointer-events-none absolute -bottom-20 right-1/4 h-60 w-60 rounded-full bg-[#2563EB]/60 blur-2xl"
                style={{ animationDelay: "-5s" }}
              />

              {/* Decorative rings */}
              <span className="fx-spin-slow pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-2 border-dashed border-white/25" />
              <span className="fx-spin-slow pointer-events-none absolute -right-4 -top-8 h-48 w-48 rounded-full border border-white/20 [animation-direction:reverse]" />

              {/* Wrench watermark */}
              <Wrench
                size={150}
                strokeWidth={1.2}
                className="fx-float pointer-events-none absolute bottom-[-24px] right-[12%] hidden rotate-12 text-white/15 sm:block"
              />

              {/* Edit profile */}
              <button
                type="button"
                onClick={() => dispatch(openEditProfilePopup())}
                className="group absolute right-4 top-4 inline-flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2.5 text-sm font-bold text-white backdrop-blur-md transition-all duration-200 hover:bg-white hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 sm:right-6 sm:top-6"
              >
                <Pencil
                  size={15}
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
                        "conic-gradient(from 0deg, #2563EB, #38BDF8, #E0F2FE, #38BDF8, #2563EB)",
                    }}
                  />

                  <div className="relative h-full w-full overflow-hidden rounded-full border-[5px] border-white bg-[#DBEAFE] shadow-[0_18px_40px_rgba(37,99,235,0.30)]">
                    {hasProfilePhoto ? (
                      <img
                        src={user.profilePhoto}
                        alt={`${user.name}'s profile`}
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#DBEAFE] to-[#BAE6FD] text-[#2563EB]">
                        <UserRound size={60} strokeWidth={1.4} />
                      </div>
                    )}

                    {loading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-[#0B1B3A]/60">
                        <Loader2
                          size={28}
                          className="animate-spin text-white"
                        />
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Change profile photo"
                    className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_8px_18px_rgba(37,99,235,0.40)] transition-all duration-200 hover:scale-110 hover:rotate-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:scale-95 disabled:opacity-50"
                  >
                    <Camera size={15} />
                  </button>
                </div>

                {/* Name + chips */}
                <div className="min-w-0 flex-1 md:pt-5">
                  <h1
                    style={{ "--d": "0.6s" }}
                    className="fx-rise fx-display break-words text-3xl font-extrabold leading-tight tracking-tight text-[#0B1B3A] sm:text-[34px]"
                  >
                    {user.name}
                  </h1>

                  <p
                    style={{ "--d": "0.68s" }}
                    className="fx-rise mt-1 break-all text-sm text-[#6B7C99]"
                  >
                    {user.email}
                  </p>

                  <div
                    style={{ "--d": "0.76s" }}
                    className="fx-rise mt-3 flex flex-wrap items-center justify-center gap-2 md:justify-start"
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_6px_14px_rgba(37,99,235,0.28)]">
                      <RoleIcon role={user.role} size={13} />
                      {roleLabel[user.role] || user.role}
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2FF] px-3.5 py-1.5 text-xs font-bold text-[#1D4ED8]">
                      <BadgeCheck size={14} className="text-[#1F9D6B]" />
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
                    className="fx-shine group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] px-5 py-2.5 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.30)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(37,99,235,0.40)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:scale-[0.98] disabled:opacity-50"
                  >
                    <ImagePlus
                      size={16}
                      className="transition-transform duration-200 group-hover:scale-110"
                    />
                    {hasProfilePhoto ? "Change photo" : "Upload photo"}
                  </button>

                  {hasProfilePhoto && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => setIsDeletePopupOpen(true)}
                      className="group inline-flex items-center justify-center gap-2 rounded-xl border border-[#F5C2C2] bg-white px-4 py-2.5 text-sm font-semibold text-[#D64545] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FDECEC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D64545] active:scale-[0.98] disabled:opacity-50"
                    >
                      <Trash2
                        size={16}
                        className="transition-transform duration-200 group-hover:-rotate-12"
                      />
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <p
                style={{ "--d": "0.9s" }}
                className="fx-rise mt-4 flex items-center justify-center gap-1.5 text-xs text-[#8A98B3] md:justify-end"
              >
                <BadgeInfo size={13} />
                JPG, PNG or WebP, up to 2 MB
              </p>
            </div>

            <div className="fx-shimmer-line mx-6 mt-5 h-px sm:mx-10" />

            {/* ============ DETAILS ============ */}
            <div className="grid gap-8 px-6 py-8 sm:px-10 lg:grid-cols-[1fr_300px]">
              {/* Personal information */}
              <section>
                <div style={{ "--d": "0.95s" }} className="fx-rise mb-5">
                  <h2 className="fx-display text-2xl font-extrabold tracking-tight text-[#0B1B3A]">
                    Personal information
                  </h2>
                  <p className="mt-1 text-sm text-[#6B7C99]">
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
                className="fx-rise h-fit rounded-3xl border border-[#DBEAFE] bg-gradient-to-b from-[#F3F8FF] to-white p-6"
              >
                <h3 className="fx-display text-lg font-extrabold text-[#0B1B3A]">
                  Profile strength
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#6B7C99]">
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
                        <stop offset="0%" stopColor="#2563EB" />
                        <stop offset="100%" stopColor="#0EA5E9" />
                      </linearGradient>
                    </defs>
                    <circle
                      cx="64"
                      cy="64"
                      r={RING_RADIUS}
                      fill="none"
                      stroke="#DBEAFE"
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
                      className="fx-display text-3xl font-extrabold text-[#0B1B3A]"
                      aria-label={`${percent} percent complete`}
                    >
                      {shownPercent}%
                    </span>
                    <span className="text-[11px] font-medium text-[#6B7C99]">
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
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white">
                            <Check size={13} strokeWidth={3} />
                          </span>
                          <span className="text-sm font-semibold text-[#0B1B3A]">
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
                          className="group flex w-full items-center gap-3 rounded-xl border border-dashed border-[#93C5FD] bg-white px-3 py-2 text-left transition-all duration-200 hover:border-solid hover:border-[#2563EB] hover:bg-[#EAF2FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[#2563EB] transition-all duration-200 group-hover:rotate-90 group-hover:bg-[#2563EB] group-hover:text-white">
                            <Plus size={14} strokeWidth={2.8} />
                          </span>
                          <span className="flex-1 text-sm font-semibold text-[#1D4ED8]">
                            {item.label}
                          </span>
                          <ChevronRight
                            size={15}
                            className="text-[#2563EB] transition-transform duration-200 group-hover:translate-x-1"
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
                  className="fx-rise relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9] p-6 text-white shadow-[0_20px_44px_rgba(37,99,235,0.30)]"
                >
                  <div className="fx-dots pointer-events-none absolute inset-0" />
                  <span className="fx-spin-slow pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full border-2 border-dashed border-white/25" />

                  <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-5">
                      {/* Radar pin */}
                      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                        <span className="fx-radar absolute inset-0 rounded-full bg-white/40" />
                        <span
                          className="fx-radar absolute inset-0 rounded-full bg-white/40"
                          style={{ animationDelay: "1.2s" }}
                        />
                        <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#2563EB] shadow-[0_10px_24px_rgba(15,23,80,0.30)]">
                          <MapPin size={26} />
                        </span>
                      </div>

                      <div>
                        <h3 className="fx-display text-xl font-extrabold">
                          Shop location
                        </h3>
                        <p className="mt-1 max-w-md text-sm leading-6 text-white/85">
                          Customers nearby find you using this address. Keep it
                          up to date so they can reach your workshop.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => dispatch(openEditAddressPopup())}
                      className="fx-shine group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#1D4ED8] shadow-[0_10px_22px_rgba(15,23,80,0.25)] transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98]"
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
            <div className="border-t border-[#E4ECFA] bg-[#F8FAFF] px-6 py-4 text-xs text-[#8A98B3] sm:px-10">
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
            className="fx-backdrop fixed inset-0 z-40 flex items-center justify-center bg-[#0B1B3A]/55 p-4 backdrop-blur-sm"
          >
            <div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="fx-modal w-full max-w-sm overflow-hidden rounded-[24px] bg-white text-center shadow-2xl"
            >
              <div className="fx-shimmer-line h-2 w-full" />
              <div className="p-7">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#2563EB]">
                  <MapPin size={26} />
                </div>
                <h3 className="fx-display text-xl font-extrabold text-[#0B1B3A]">
                  Update shop address
                </h3>
                <p className="mt-2 text-sm text-[#6B7C99]">
                  Connect your UpdateAddressPopup component here.
                </p>
                <button
                  type="button"
                  onClick={() => dispatch(closeEditAddressPopup())}
                  className="mt-6 w-full rounded-xl bg-[#2563EB] py-3 text-sm font-bold text-white transition hover:bg-[#1D4ED8] active:scale-[0.98]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DELETE PHOTO CONFIRMATION */}
        {isDeletePopupOpen && (
          <div
            className="fx-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#0B1B3A]/55 p-4 backdrop-blur-sm"
            onClick={() => !isDeletingPhoto && setIsDeletePopupOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="fx-modal w-full max-w-sm overflow-hidden rounded-[24px] bg-white shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="fx-shimmer-line h-1.5 w-full" />

              <div className="flex items-center justify-between px-6 pt-5">
                <span className="text-sm font-bold text-[#0B1B3A]">
                  Remove profile photo
                </span>
                <button
                  type="button"
                  onClick={() => setIsDeletePopupOpen(false)}
                  disabled={isDeletingPhoto}
                  aria-label="Close"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B7C99] transition hover:rotate-90 hover:bg-[#EAF2FF] hover:text-[#1D4ED8] disabled:opacity-50"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 text-center">
                <div className="fx-shake mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDECEC] text-[#D64545]">
                  <AlertTriangle size={26} />
                </div>

                <h3 className="fx-display text-xl font-extrabold text-[#0B1B3A]">
                  Remove your photo?
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#6B7C99]">
                  Your profile will show a default icon until you upload a new
                  photo.
                </p>

                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsDeletePopupOpen(false)}
                    disabled={isDeletingPhoto}
                    className="flex-1 rounded-xl border border-[#CFE0FB] bg-white py-3 text-sm font-semibold text-[#1D4ED8] transition hover:bg-[#EAF2FF] active:scale-[0.98] disabled:opacity-50"
                  >
                    Keep photo
                  </button>

                  <button
                    type="button"
                    onClick={handleDeletePhoto}
                    disabled={isDeletingPhoto}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#EF4444] to-[#D64545] py-3 text-sm font-bold text-white shadow-[0_10px_22px_rgba(214,69,69,0.30)] transition hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-60 disabled:hover:translate-y-0"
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
