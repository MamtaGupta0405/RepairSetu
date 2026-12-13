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

const InfoRow = ({ icon: Icon, label, value, muted }) => (
  <div className="flex items-center gap-4 border-b border-[#E4ECFA] py-4 last:border-b-0">
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF2FF] text-[#2563EB]">
      <Icon size={19} />
    </div>
    <div className="min-w-0">
      <p className="text-xs font-medium text-[#6B7C99]">{label}</p>
      <p
        className={`mt-0.5 break-words text-[15px] font-semibold sm:text-base ${
          muted ? "text-[#9BA9C2]" : "text-[#0B1B3A]"
        }`}
      >
        {value}
      </p>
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

  const hasProfilePhoto = Boolean(user?.profilePhoto);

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

  // NOT AUTHORIZED
  if (!isAuthorized || !user) {
    return (
      <div
        style={fontStyle}
        className="flex min-h-screen items-center justify-center bg-[#EAF2FF] p-5"
      >
        <div className="w-full max-w-sm overflow-hidden rounded-[28px] bg-white text-center shadow-[0_24px_60px_rgba(37,99,235,0.15)]">
          <div className="h-2 w-full bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9]" />
          <div className="p-8">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_10px_24px_rgba(37,99,235,0.35)]">
              <UserRound size={30} />
            </div>
            <h2 className="text-xl font-bold text-[#0B1B3A]">
              Log in to see your profile
            </h2>
            <p className="mt-2 text-sm text-[#6B7C99]">
              Your profile and account details are available after you log in.
            </p>
            <button
              onClick={() => navigate(-1)}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] py-3.5 text-sm font-bold text-white transition hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:scale-[0.98]"
            >
              <ArrowLeft size={18} />
              Go back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

        .fx-display { font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; }

        @keyframes fxCardIn {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fxAvatarIn {
          0%   { opacity: 0; transform: scale(0.85); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes fxModalIn {
          from { opacity: 0; transform: translateY(14px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        .fx-card   { animation: fxCardIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .fx-avatar { animation: fxAvatarIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.2s both; }
        .fx-modal  { animation: fxModalIn 0.25s cubic-bezier(0.22, 1, 0.36, 1) both; }

        .fx-panel {
          background:
            radial-gradient(circle at 85% 8%, rgba(125, 211, 252, 0.45), transparent 42%),
            radial-gradient(circle at 0% 100%, rgba(30, 64, 175, 0.9), transparent 55%),
            linear-gradient(160deg, #2563EB 0%, #1D4ED8 55%, #1E3A8A 100%);
        }
        .fx-dots {
          background-image: radial-gradient(rgba(255, 255, 255, 0.16) 1.2px, transparent 1.2px);
          background-size: 20px 20px;
        }

        @media (prefers-reduced-motion: reduce) {
          .fx-card, .fx-avatar, .fx-modal { animation: none; }
        }
      `}</style>

      <div
        style={fontStyle}
        className="min-h-screen bg-gradient-to-b from-[#EAF2FF] to-[#F6F9FF] px-4 py-6 sm:px-6 sm:py-10"
      >
        <div className="mx-auto max-w-5xl">
          {/* TOP BAR */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#1D4ED8] shadow-[0_2px_8px_rgba(37,99,235,0.10)] transition hover:bg-[#2563EB] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:scale-[0.98]"
            >
              <ArrowLeft size={17} />
              Back
            </button>

            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-[#1F7A56] shadow-[0_2px_8px_rgba(37,99,235,0.08)]">
              <span className="h-2 w-2 rounded-full bg-[#1F9D6B]" />
              Account active
            </div>
          </div>

          {/* MAIN CARD */}
          <div className="fx-card grid overflow-hidden rounded-[28px] bg-white shadow-[0_28px_70px_rgba(37,99,235,0.18)] lg:grid-cols-[340px_1fr]">
            {/* LEFT: IDENTITY PANEL */}
            <aside className="fx-panel relative flex flex-col overflow-hidden text-white">
              <div className="fx-dots pointer-events-none absolute inset-0" />

              <div className="relative flex flex-1 flex-col items-center px-8 pb-8 pt-12 text-center lg:items-start lg:text-left">
                {/* Avatar */}
                <div className="fx-avatar relative">
                  <div className="relative h-36 w-36 overflow-hidden rounded-full border-4 border-white bg-[#1E40AF] shadow-[0_18px_40px_rgba(15,23,80,0.45)] ring-8 ring-white/20">
                    {hasProfilePhoto ? (
                      <img
                        src={user.profilePhoto}
                        alt={`${user.name}'s profile`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#DBEAFE] to-[#BAE6FD] text-[#2563EB]">
                        <UserRound size={62} strokeWidth={1.4} />
                      </div>
                    )}

                    {loading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-[#0B1B3A]/60">
                        <Loader2 size={28} className="animate-spin text-white" />
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Change profile photo"
                    className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-[#1D4ED8] bg-white text-[#2563EB] transition hover:bg-[#DBEAFE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 disabled:opacity-50"
                  >
                    <Camera size={15} />
                  </button>
                </div>

                {/* Identity */}
                <h1 className="fx-display mt-9 break-words text-[32px] font-extrabold leading-[1.05] tracking-tight">
                  {user.name}
                </h1>
                <p className="mt-2 break-all text-sm text-white/75">
                  {user.email}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#1D4ED8]">
                    <RoleIcon role={user.role} size={13} />
                    {roleLabel[user.role] || user.role}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                    <BadgeCheck size={13} className="text-[#86EFAC]" />
                    Verified
                  </span>
                </div>

                {/* Photo actions */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handlePhotoSelect}
                />

                <div className="mt-auto flex w-full flex-col gap-2.5 pt-10">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#1D4ED8] shadow-[0_8px_20px_rgba(15,23,80,0.25)] transition hover:-translate-y-0.5 hover:bg-[#EAF2FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98] disabled:opacity-50"
                  >
                    <ImagePlus size={16} />
                    {hasProfilePhoto ? "Change photo" : "Upload photo"}
                  </button>

                  {hasProfilePhoto && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => setIsDeletePopupOpen(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98] disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                      Remove photo
                    </button>
                  )}

                  <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-white/60 lg:justify-start">
                    <BadgeInfo size={13} />
                    JPG, PNG or WebP, up to 2 MB
                  </p>
                </div>
              </div>
            </aside>

            {/* RIGHT: DETAILS */}
            <section className="flex flex-col p-6 sm:p-10">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <h2 className="fx-display text-2xl font-extrabold tracking-tight text-[#0B1B3A] sm:text-[28px]">
                    Personal information
                  </h2>
                  <p className="mt-1 text-sm text-[#6B7C99]">
                    The name and contact details linked to your account.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => dispatch(openEditProfilePopup())}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] px-5 py-3 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.30)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(37,99,235,0.40)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:scale-[0.98]"
                >
                  <Pencil size={15} />
                  Edit profile
                </button>
              </div>

              <div className="mt-6">
                <InfoRow icon={UserRound} label="Full name" value={user.name} />
                <InfoRow icon={Mail} label="Email address" value={user.email} />
                <InfoRow
                  icon={Phone}
                  label="Phone number"
                  value={user.phone || "Not added yet"}
                  muted={!user.phone}
                />
                <InfoRow
                  icon={ShieldCheck}
                  label="Account type"
                  value={roleLabel[user.role] || user.role}
                />
              </div>

              {/* MECHANIC SHOP ADDRESS */}
              {user.role === "mechanic" && (
                <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-[#BFD7FF] border-l-[6px] border-l-[#2563EB] bg-gradient-to-r from-[#EAF2FF] to-[#F6FAFF] p-5 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#0B1B3A]">
                        Shop location
                      </h3>
                      <p className="mt-0.5 text-sm text-[#506386]">
                        Customers nearby find you using this address.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => dispatch(openEditAddressPopup())}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:scale-[0.98]"
                  >
                    <MapPin size={15} />
                    Change address
                  </button>
                </div>
              )}

              <p className="mt-auto pt-8 text-xs text-[#8A98B3]">
                Your details are only used to run your FixNear account.
              </p>
            </section>
          </div>
        </div>

        {/* EDIT PROFILE POPUP */}
        {isEditProfilePopupOpen && <UpdateProfilePopup />}

        {/* ADDRESS POPUP PLACEHOLDER */}
        {isEditAddressPopupOpen && (
          <div
            onClick={() => dispatch(closeEditAddressPopup())}
            className="fixed inset-0 z-40 flex items-center justify-center bg-[#0B1B3A]/55 p-4 backdrop-blur-sm"
          >
            <div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="fx-modal w-full max-w-sm overflow-hidden rounded-[24px] bg-white text-center shadow-2xl"
            >
              <div className="h-2 w-full bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9]" />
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1B3A]/55 p-4 backdrop-blur-sm"
            onClick={() => !isDeletingPhoto && setIsDeletePopupOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="fx-modal w-full max-w-sm overflow-hidden rounded-[24px] bg-white shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 pt-5">
                <span className="text-sm font-bold text-[#0B1B3A]">
                  Remove profile photo
                </span>
                <button
                  type="button"
                  onClick={() => setIsDeletePopupOpen(false)}
                  disabled={isDeletingPhoto}
                  aria-label="Close"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B7C99] transition hover:bg-[#EAF2FF] hover:text-[#1D4ED8] disabled:opacity-50"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDECEC] text-[#D64545]">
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
                    className="flex-1 rounded-xl border border-[#CFE0FB] bg-white py-3 text-sm font-semibold text-[#1D4ED8] transition hover:bg-[#EAF2FF] disabled:opacity-50"
                  >
                    Keep photo
                  </button>

                  <button
                    type="button"
                    onClick={handleDeletePhoto}
                    disabled={isDeletingPhoto}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D64545] py-3 text-sm font-bold text-white transition hover:bg-[#B93636] disabled:opacity-60"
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