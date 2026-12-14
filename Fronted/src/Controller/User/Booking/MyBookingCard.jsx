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
        badge: "border-[#EAB308]/55 bg-[#FEFCE8] text-[#B45309]",
        dot: "bg-[#D97706]",
        bar: "from-[#D97706] via-[#EAB308] to-[#FACC15]",
        pulse: true,
      },
      accepted: {
        badge: "border-[#0D3B38]/30 bg-white text-[#0D3B38]",
        dot: "bg-[#0D3B38]",
        bar: "from-[#0D3B38] via-[#134E4A] to-[#EAB308]",
        pulse: true,
      },
      rejected: {
        badge: "border-red-200 bg-red-50 text-red-700",
        dot: "bg-red-500",
        bar: "from-red-600 to-rose-500",
        pulse: false,
      },
      cancelled: {
        badge: "border-zinc-200 bg-zinc-100 text-zinc-600",
        dot: "bg-zinc-400",
        bar: "from-zinc-400 to-zinc-300",
        pulse: false,
      },
      "in-progress": {
        badge: "border-[#EAB308]/60 bg-[#0D3B38] text-[#FEF08A]",
        dot: "bg-[#EAB308]",
        bar: "from-[#072422] via-[#0D3B38] to-[#EAB308]",
        pulse: true,
      },
      completed: {
        badge: "border-[#10B981]/35 bg-[#ECFDF5] text-[#059669]",
        dot: "bg-[#10B981]",
        bar: "from-[#059669] via-[#10B981] to-[#34D399]",
        pulse: false,
      },
    };

    return (
      map[status] || {
        badge: "border-zinc-200 bg-zinc-100 text-zinc-600",
        dot: "bg-zinc-400",
        bar: "from-[#0D3B38] to-[#EAB308]",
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
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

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

        .mbc-card-root {
          font-family: 'Sora', sans-serif;
        }

        /* Luxury Pill View CTA (Forest Teal -> Metallic Gold Sweep + Shimmer) */
        .mbc-luxury-view {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1.5px solid rgba(234, 179, 8, 0.55);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }

        .mbc-luxury-view::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }

        .mbc-luxury-view:hover::before {
          transform: translateX(0);
        }

        .mbc-luxury-view:hover {
          color: #141413;
          box-shadow: 0 14px 28px -8px rgba(217, 119, 6, 0.45);
        }

        .mbc-luxury-view::after {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.35),
            transparent
          );
          animation: mbcBtnShine 3.2s infinite;
          z-index: 1;
          pointer-events: none;
        }

        .mbc-luxury-view > * {
          position: relative;
          z-index: 2;
        }

        .mbc-modal-pop {
          font-family: 'Sora', sans-serif;
          animation: mbcModalSpring 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={() =>
          setSpotlight((prev) => ({ ...prev, active: false }))
        }
        className="mbc-card-root group relative overflow-hidden rounded-[28px] border border-[#0D3B38]/14 bg-white shadow-[0_14px_38px_-14px_rgba(13,59,56,0.09)] transition-all duration-300 hover:-translate-y-1 hover:border-[#0D3B38]/35 hover:shadow-[0_24px_52px_-16px_rgba(13,59,56,0.18)]"
      >
        {/* GOLD CURSOR SPOTLIGHT GLOW */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spotlight.active ? 1 : 0,
            background: `radial-gradient(460px circle at ${spotlight.x}% ${spotlight.y}%, rgba(234, 179, 8, 0.11), transparent 65%)`,
          }}
        />

        {/* STATUS TOP ACCENT BAR */}
        <div className={`h-1.5 w-full bg-gradient-to-r ${statusMeta.bar}`} />

        {/* HEADER */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#0D3B38]/10 bg-gradient-to-r from-[#FAF9F6] via-white to-[#F0F5F3]/50 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="text-[10.5px] font-extrabold uppercase tracking-[1.5px] text-[#71717A]">
              Booking ID
            </span>

            <span className="rounded-lg border border-[#EAB308]/45 bg-[#0D3B38] px-2.5 py-1 font-mono text-xs font-extrabold text-[#FEF08A]">
              #{booking?._id?.slice(-8)?.toUpperCase()}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider shadow-2xs ${statusMeta.badge}`}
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
          <div className="flex items-center gap-3.5 rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3.5 lg:col-span-4">
            {mechanicUser?.profilePhoto ? (
              <img
                src={mechanicUser.profilePhoto}
                alt="Mechanic"
                className="h-13 w-13 shrink-0 rounded-2xl border-2 border-[#EAB308]/70 bg-white object-cover shadow-xs transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border-2 border-[#EAB308]/60 bg-[#0D3B38] text-[#EAB308] shadow-xs transition-transform duration-300 group-hover:scale-105">
                <User size={23} />
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="truncate text-sm font-extrabold text-[#141413]">
                  {mechanicUser?.name || "Mechanic"}
                </h3>
                <ShieldCheck
                  size={14}
                  className="shrink-0 text-[#D97706]"
                  title="Verified Mechanic"
                />
              </div>

              <p className="mt-0.5 truncate text-xs font-bold text-[#0D3B38]">
                {mechanic?.shopName || "Authorized Repair Shop"}
              </p>
            </div>
          </div>

          {/* SERVICE */}
          <div className="rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3.5 transition-colors duration-200 group-hover:border-[#0D3B38]/28 lg:col-span-3">
            <p className="text-[10.5px] font-bold uppercase tracking-[1.4px] text-[#71717A]">
              Service
            </p>

            <div className="mt-1.5 flex items-center gap-2 text-sm font-extrabold text-[#141413]">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0D3B38] text-[#EAB308]">
                <Wrench size={14} />
              </span>
              <span className="truncate">{booking?.service}</span>
            </div>
          </div>

          {/* USER OFFER */}
          <div className="rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3.5 transition-colors duration-200 group-hover:border-[#0D3B38]/28 lg:col-span-2">
            <p className="text-[10.5px] font-bold uppercase tracking-[1.4px] text-[#71717A]">
              Your Offer
            </p>

            <p className="mt-1.5 flex items-center gap-0.5 text-base font-extrabold text-[#141413]">
              <IndianRupee size={15} className="text-[#059669]" />
              {Number(booking?.userOffer || 0).toLocaleString("en-IN")}
            </p>
          </div>

          {/* MECHANIC PRICE */}
          <div
            className={`rounded-2xl border p-3.5 transition-colors duration-200 lg:col-span-3 ${
              booking?.mechanicPrice != null
                ? "border-[#EAB308]/60 bg-[#0D3B38] text-white shadow-xs"
                : "border-[#0D3B38]/12 bg-[#FAF9F6]"
            }`}
          >
            <p
              className={`text-[10.5px] font-bold uppercase tracking-[1.4px] ${
                booking?.mechanicPrice != null
                  ? "text-[#FEF08A]"
                  : "text-[#71717A]"
              }`}
            >
              Mechanic Quote
            </p>

            <p
              className={`mt-1.5 text-base font-extrabold ${
                booking?.mechanicPrice != null
                  ? "text-[#EAB308]"
                  : "text-[#71717A]"
              }`}
            >
              {formatPrice(booking?.mechanicPrice)}
            </p>
          </div>
        </div>

        {/* REVIEW DETAILS */}
        {review && (
          <div className="relative z-10 mx-5 mb-5 rounded-2xl border border-[#EAB308]/45 bg-[#FAF9F6] p-4 sm:mx-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 text-[#EAB308]">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    size={16}
                    fill={
                      index < Number(review?.rating) ? "currentColor" : "none"
                    }
                  />
                ))}

                <span className="ml-1.5 rounded-full bg-[#0D3B38] px-2.5 py-0.5 text-xs font-extrabold text-[#FEF08A] shadow-2xs">
                  {review?.rating}/5
                </span>
              </div>

              <span className="text-[10.5px] font-extrabold uppercase tracking-[1.4px] text-[#D97706]">
                Your Review
              </span>
            </div>

            <p className="mt-2 break-words text-sm font-medium leading-6 text-[#3F3F46]">
              "{review?.comment}"
            </p>
          </div>
        )}

        {/* FOOTER */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#0D3B38]/10 bg-[#FAF9F6]/80 px-5 py-4 sm:px-6">
          {/* BOOKING DATE */}
          <div className="flex items-center gap-2 rounded-full border border-[#0D3B38]/15 bg-white px-3.5 py-1.5 text-xs font-bold text-[#3F3F46] shadow-2xs">
            <CalendarDays size={14} className="text-[#D97706]" />
            {formatDate(booking?.createdAt)}
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* CANCEL BUTTON */}
            {booking?.status === "pending" && (
              <button
                onClick={() => setShowCancelPopup(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-4 py-2 text-xs font-extrabold text-red-600 transition-all duration-200 hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50 hover:shadow-xs"
              >
                <Ban size={14} />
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
                className="group/msg relative inline-flex items-center gap-1.5 rounded-full border border-[#0D3B38]/20 bg-white px-4 py-2 text-xs font-extrabold text-[#0D3B38] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#FEF08A] hover:shadow-xs disabled:cursor-not-allowed disabled:opacity-60"
              >
                {chatLoading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <MessageCircle
                    size={14}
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
                className="group/rev inline-flex items-center gap-1.5 rounded-full border border-[#EAB308]/60 bg-gradient-to-r from-[#D97706] via-[#EAB308] to-[#FACC15] px-4 py-2 text-xs font-extrabold text-[#141413] shadow-[0_8px_18px_-4px_rgba(217,119,6,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-4px_rgba(217,119,6,0.48)]"
              >
                <Star
                  size={14}
                  className="fill-[#141413] transition-transform duration-200 group-hover/rev:rotate-12 group-hover/rev:scale-110"
                />
                Add Review
              </button>
            ) : (
              <>
                <button
                  onClick={handleEditReview}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0D3B38]/20 bg-white px-4 py-2 text-xs font-extrabold text-[#0D3B38] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#0D3B38]/6"
                >
                  <Pencil size={13} />
                  Edit Review
                </button>

                <button
                  onClick={handleDeleteReview}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-4 py-2 text-xs font-extrabold text-red-600 transition-all duration-200 hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50"
                >
                  <Trash2 size={13} />
                  Delete
                </button>
              </>
            )}

            {/* VIEW DETAILS LUXURY PILL CTA */}
            <button
              onClick={() =>
                navigate(`/my-bookings/${booking?._id}`, {
                  state: { booking },
                })
              }
              className="mbc-luxury-view group/btn inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-extrabold shadow-[0_10px_22px_-6px_rgba(13,59,56,0.36)] hover:-translate-y-0.5 active:scale-98"
            >
              <Eye size={14} />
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#072422]/65 px-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mbc-modal-pop w-full max-w-md overflow-hidden rounded-[30px] border border-red-200 bg-white p-6 shadow-[0_32px_80px_rgba(7,36,34,0.38)]"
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
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0D3B38]/12 bg-[#FAF9F6] text-[#3F3F46] transition-all duration-200 hover:rotate-90 hover:bg-[#0D3B38] hover:text-[#EAB308] disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            {/* CONTENT */}
            <h2 className="mt-4 text-xl font-extrabold text-[#141413]">
              Cancel Booking?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#71717A]">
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
                className="flex-1 rounded-full border border-[#0D3B38]/18 bg-white px-4 py-3 text-sm font-extrabold text-[#0D3B38] transition hover:bg-[#FAF9F6] disabled:opacity-50"
              >
                Keep Booking
              </button>

              <button
                onClick={handleCancelBooking}
                disabled={cancelLoading}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#B91C1C] to-[#DC2626] px-4 py-3 text-sm font-extrabold text-white shadow-[0_12px_24px_rgba(220,38,38,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_30px_rgba(220,38,38,0.38)] disabled:opacity-60"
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
