import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  CalendarDays,
  Wrench,
  User,
  IndianRupee,
  Eye,
  X,
  AlertTriangle,
  Loader2,
  Ban,
  MessageCircle,
  Star,
  Pencil,
  Trash2,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

import {
  cancelBookingThunk,
  getMyBookingsThunk,
} from "../../../Store/Booking/UserBooking/UserBookingApi";

import { getChatByBookingThunk } from "../../../Store/Chat/ChatApi";

import {
  openAddReviewPopup,
  openEditReviewPopup,
  openDeleteReviewPopup,
} from "../../../Store/Review/ReviewSlice";

import toast from "react-hot-toast";

export const MyBookingCard = ({ booking }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [showCancelPopup, setShowCancelPopup] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

  // CHAT REDUX STATE
  const { chats = [] } = useSelector((state) => state.chatReducer);

  // ESCAPE KEY FOR CANCEL POPUP
  useEffect(() => {
    if (!showCancelPopup) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !cancelLoading) {
        setShowCancelPopup(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showCancelPopup, cancelLoading]);

  // ======================================
  // MECHANIC DETAILS
  // ======================================

  const mechanic = booking?.mechanic || {};
  const mechanicUser = mechanic?.user || {};

  // ======================================
  // REVIEW DETAILS
  // ======================================

  const review = booking?.review || null;

  // ======================================
  // UNREAD MESSAGE COUNT
  // ======================================

  const currentChat = chats.find(
    (chat) =>
      String(chat.booking?._id || chat.booking) === String(booking?._id),
  );

  const unreadCount = currentChat?.unreadCount || 0;

  // ======================================
  // STATUS STYLE & PULSE META
  // ======================================

  const getStatusMeta = (status) => {
    const map = {
      pending: {
        badge: "border-amber-200 bg-amber-50 text-amber-700",
        dot: "bg-amber-500",
        bar: "from-amber-400 via-orange-400 to-amber-500",
        pulse: true,
      },
      accepted: {
        badge: "border-blue-200 bg-blue-50 text-blue-700",
        dot: "bg-blue-600",
        bar: "from-blue-600 via-blue-500 to-sky-400",
        pulse: true,
      },
      rejected: {
        badge: "border-red-200 bg-red-50 text-red-700",
        dot: "bg-red-500",
        bar: "from-red-500 to-rose-400",
        pulse: false,
      },
      cancelled: {
        badge: "border-slate-200 bg-slate-100 text-slate-600",
        dot: "bg-slate-400",
        bar: "from-slate-400 to-slate-300",
        pulse: false,
      },
      "in-progress": {
        badge: "border-sky-200 bg-sky-50 text-sky-700",
        dot: "bg-sky-500",
        bar: "from-sky-500 via-blue-500 to-indigo-500",
        pulse: true,
      },
      completed: {
        badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
        dot: "bg-emerald-500",
        bar: "from-emerald-500 via-teal-500 to-emerald-400",
        pulse: false,
      },
    };

    return (
      map[status] || {
        badge: "border-slate-200 bg-slate-100 text-slate-600",
        dot: "bg-slate-400",
        bar: "from-blue-600 to-sky-400",
        pulse: false,
      }
    );
  };

  // ======================================
  // FORMAT PRICE
  // ======================================

  const formatPrice = (price) => {
    if (price === null || price === undefined) {
      return "Not set";
    }

    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  // ======================================
  // FORMAT DATE
  // ======================================

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // ======================================
  // CURSOR SPOTLIGHT HANDLER
  // ======================================

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  // ======================================
  // CANCEL BOOKING
  // ======================================

  const handleCancelBooking = async () => {
    try {
      setCancelLoading(true);

      const response = await dispatch(cancelBookingThunk(booking._id)).unwrap();

      toast.success(response?.message || "Booking cancelled successfully!");

      setShowCancelPopup(false);
      dispatch(getMyBookingsThunk());
    } catch (error) {
      toast.error(error?.message || error?.error || "Unable to cancel booking");
    } finally {
      setCancelLoading(false);
    }
  };

  // ======================================
  // OPEN CHAT
  // ======================================

  const handleOpenChat = async () => {
    try {
      setChatLoading(true);

      const response = await dispatch(
        getChatByBookingThunk(booking._id),
      ).unwrap();

      const chatId = response?.chat?._id;

      if (!chatId) {
        toast.error("Chat not found");
        return;
      }

      navigate(`/chat/${chatId}`);
    } catch (error) {
      toast.error(error?.message || "Unable to open chat");
    } finally {
      setChatLoading(false);
    }
  };

  // ======================================
  // REVIEW POPUP HANDLERS
  // ======================================

  const handleAddReview = () => {
    dispatch(openAddReviewPopup(booking._id));
  };

  const handleEditReview = () => {
    dispatch(
      openEditReviewPopup({
        review,
        bookingId: booking._id,
      }),
    );
  };

  const handleDeleteReview = () => {
    dispatch(
      openDeleteReviewPopup({
        review,
        bookingId: booking._id,
      }),
    );
  };

  const statusMeta = getStatusMeta(booking?.status);

  // ======================================
  // RENDER
  // ======================================

  return (
    <>
      <style>{`
        @keyframes mbcBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        @keyframes mbcModalSpring {
          0% {
            opacity: 0;
            transform: translateY(26px) scale(0.92);
          }
          70% {
            opacity: 1;
            transform: translateY(-4px) scale(1.01);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .mbc-view-shine::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.42),
            transparent
          );
          animation: mbcBtnShine 3.2s infinite;
        }

        .mbc-modal-pop {
          animation: mbcModalSpring 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={() =>
          setSpotlight((prev) => ({ ...prev, active: false }))
        }
        className="group relative overflow-hidden rounded-3xl border border-blue-100/90 bg-white shadow-[0_12px_34px_rgba(37,99,235,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-[0_22px_48px_rgba(37,99,235,0.12)]"
      >
        {/* CURSOR SPOTLIGHT GLOW */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spotlight.active ? 1 : 0,
            background: `radial-gradient(460px circle at ${spotlight.x}% ${spotlight.y}%, rgba(59, 130, 246, 0.08), transparent 65%)`,
          }}
        />

        {/* STATUS TOP ACCENT BAR */}
        <div className={`h-1.5 w-full bg-gradient-to-r ${statusMeta.bar}`} />

        {/* HEADER */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-blue-50/50 via-white to-sky-50/40 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              Booking ID
            </span>

            <span className="rounded-lg border border-blue-100 bg-blue-50/70 px-2.5 py-1 font-mono text-xs font-extrabold text-blue-700">
              #{booking?._id?.slice(-8)?.toUpperCase()}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide shadow-2xs ${statusMeta.badge}`}
          >
            <span className="relative flex h-2 w-2">
              {statusMeta.pulse && (
                <span
                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${statusMeta.dot}`}
                />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${statusMeta.dot}`}
              />
            </span>
            {booking?.status?.replace("-", " ")}
          </span>
        </div>

        {/* MAIN CONTENT */}
        <div className="relative z-10 grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-12 lg:items-center">
          {/* MECHANIC DETAILS */}
          <div className="flex items-center gap-3.5 rounded-2xl border border-blue-100/70 bg-gradient-to-r from-blue-50/60 to-sky-50/30 p-3.5 lg:col-span-4">
            {mechanicUser?.profilePhoto ? (
              <img
                src={mechanicUser.profilePhoto}
                alt="Mechanic"
                className="h-13 w-13 shrink-0 rounded-2xl border-2 border-white object-cover shadow-xs transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border-2 border-white bg-white text-blue-600 shadow-xs transition-transform duration-300 group-hover:scale-105">
                <User size={23} />
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="truncate text-sm font-extrabold text-slate-900">
                  {mechanicUser?.name || "Mechanic"}
                </h3>
                <ShieldCheck
                  size={14}
                  className="shrink-0 text-blue-600"
                  title="Verified Mechanic"
                />
              </div>

              <p className="mt-0.5 truncate text-xs font-bold text-blue-600">
                {mechanic?.shopName || "Authorized Repair Shop"}
              </p>
            </div>
          </div>

          {/* SERVICE */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors duration-200 group-hover:border-blue-100 lg:col-span-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Service
            </p>

            <div className="mt-1.5 flex items-center gap-2 text-sm font-extrabold text-slate-800">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100/80 text-blue-600">
                <Wrench size={14} />
              </span>
              <span className="truncate">{booking?.service}</span>
            </div>
          </div>

          {/* USER OFFER */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors duration-200 group-hover:border-blue-100 lg:col-span-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Your Offer
            </p>

            <p className="mt-1.5 flex items-center gap-0.5 text-base font-extrabold text-slate-900">
              <IndianRupee size={15} className="text-emerald-600" />
              {Number(booking?.userOffer || 0).toLocaleString("en-IN")}
            </p>
          </div>

          {/* MECHANIC PRICE */}
          <div
            className={`rounded-2xl border p-3.5 transition-colors duration-200 lg:col-span-3 ${
              booking?.mechanicPrice != null
                ? "border-blue-200/80 bg-blue-50/60"
                : "border-slate-100 bg-slate-50/70"
            }`}
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Mechanic Quote
            </p>

            <p
              className={`mt-1.5 text-base font-extrabold ${
                booking?.mechanicPrice != null
                  ? "text-blue-700"
                  : "text-slate-500"
              }`}
            >
              {formatPrice(booking?.mechanicPrice)}
            </p>
          </div>
        </div>

        {/* REVIEW DETAILS */}
        {review && (
          <div className="relative z-10 mx-5 mb-5 rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50/80 via-orange-50/40 to-amber-50/50 p-4 sm:mx-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 text-amber-500">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    size={16}
                    fill={
                      index < Number(review?.rating) ? "currentColor" : "none"
                    }
                  />
                ))}

                <span className="ml-1.5 rounded-full bg-white px-2 py-0.5 text-xs font-extrabold text-amber-700 shadow-2xs">
                  {review?.rating}/5
                </span>
              </div>

              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700/80">
                Your Review
              </span>
            </div>

            <p className="mt-2 break-words text-sm font-medium leading-6 text-slate-700">
              "{review?.comment}"
            </p>
          </div>
        )}

        {/* FOOTER */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-5 py-4 sm:px-6">
          {/* BOOKING DATE */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-200/70 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-2xs">
            <CalendarDays size={14} className="text-blue-600" />
            {formatDate(booking?.createdAt)}
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* CANCEL BUTTON */}
            {booking?.status === "pending" && (
              <button
                onClick={() => setShowCancelPopup(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-extrabold text-red-600 transition-all duration-200 hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50 hover:shadow-xs"
              >
                <Ban size={15} />
                Cancel
              </button>
            )}

            {/* MESSAGE BUTTON WITH UNREAD COUNT */}
            {["pending", "accepted", "in-progress", "completed"].includes(
              booking?.status,
            ) && (
              <button
                onClick={handleOpenChat}
                disabled={chatLoading}
                className="group/msg relative inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-extrabold text-blue-600 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-50 hover:shadow-xs disabled:cursor-not-allowed disabled:opacity-60"
              >
                {chatLoading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <MessageCircle
                    size={15}
                    className="transition-transform duration-200 group-hover/msg:scale-110"
                  />
                )}

                {chatLoading ? "Opening..." : "Message"}

                {unreadCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-5 min-w-5 animate-bounce items-center justify-center rounded-full border-2 border-white bg-gradient-to-r from-red-500 to-rose-600 px-1 text-[9px] font-black text-white shadow-sm">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
            )}

            {/* REVIEW BUTTONS */}
            {!review ? (
              <button
                onClick={handleAddReview}
                className="group/rev inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-[0_6px_16px_rgba(245,158,11,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(245,158,11,0.38)]"
              >
                <Star
                  size={15}
                  className="fill-white transition-transform duration-200 group-hover/rev:rotate-12 group-hover/rev:scale-110"
                />
                Add Review
              </button>
            ) : (
              <>
                <button
                  onClick={handleEditReview}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-extrabold text-blue-600 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50"
                >
                  <Pencil size={14} />
                  Edit Review
                </button>

                <button
                  onClick={handleDeleteReview}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-extrabold text-red-600 transition-all duration-200 hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </>
            )}

            {/* VIEW DETAILS SHIMMER CTA */}
            <button
              onClick={() =>
                navigate(`/my-bookings/${booking?._id}`, {
                  state: { booking },
                })
              }
              className="mbc-view-shine group/btn relative inline-flex items-center gap-1.5 overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(37,99,235,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(37,99,235,0.38)] active:scale-98"
            >
              <Eye size={15} />
              <span>View Details</span>
              <ChevronRight
                size={14}
                className="transition-transform duration-200 group-hover/btn:translate-x-0.5"
              />
            </button>
          </div>
        </div>
      </div>

      {/* SPRING CANCEL CONFIRMATION POPUP */}
      {showCancelPopup && (
        <div
          onClick={() => !cancelLoading && setShowCancelPopup(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mbc-modal-pop w-full max-w-md overflow-hidden rounded-3xl border border-red-100 bg-white p-6 shadow-[0_28px_70px_rgba(15,23,42,0.28)]"
          >
            {/* HEADER */}
            <div className="flex items-start justify-between">
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
                <AlertTriangle size={26} />
              </div>

              <button
                onClick={() => setShowCancelPopup(false)}
                disabled={cancelLoading}
                aria-label="Close popup"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition-all duration-200 hover:rotate-90 hover:bg-slate-200 hover:text-slate-800 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            {/* CONTENT */}
            <h2 className="mt-4 text-xl font-extrabold text-slate-900">
              Cancel Booking?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Are you sure you want to cancel this booking? This action will
              immediately cancel your current repair request.
            </p>

            <div className="mt-4 rounded-2xl border border-red-100 bg-red-50/70 px-4 py-3">
              <p className="text-xs font-extrabold text-red-600">
                Booking ID: #{booking?._id?.slice(-8)?.toUpperCase()}
              </p>
            </div>

            {/* BUTTONS */}
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowCancelPopup(false)}
                disabled={cancelLoading}
                className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-extrabold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Keep Booking
              </button>

              <button
                onClick={handleCancelBooking}
                disabled={cancelLoading}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-rose-500 px-4 py-3 text-sm font-extrabold text-white shadow-[0_10px_22px_rgba(220,38,38,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(220,38,38,0.38)] disabled:opacity-60"
              >
                {cancelLoading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  "Confirm Cancel"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
