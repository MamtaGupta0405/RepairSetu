import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  MapPin,
  CalendarDays,
  Wrench,
  IndianRupee,
  Eye,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  MessageCircle,
  Send,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  acceptBookingThunk,
  acceptUserOfferThunk,
} from "../../../Store/Booking/MechanicBooking/MechanicBookingApi";

import { getChatByBookingThunk } from "../../../Store/Chat/ChatApi";
import { openRejectBookingPopup } from "../../../Store/Booking/MechanicBooking/MechanicBookingSlice";

export const BookingCard = ({ booking }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { actionLoading } = useSelector(
    (state) => state.mechanicBookingReducer,
  );

  // GET CHATS FROM REDUX
  const { chats = [] } = useSelector((state) => state.chatReducer);

  const [price, setPrice] = useState("");
  const [messageLoading, setMessageLoading] = useState(false);

  if (!booking) return null;

  const customer = booking.user || {};
  const address = booking.userAddress || {};
  const location = [address.city, address.state].filter(Boolean).join(", ");

  const formattedDate = booking.createdAt
    ? new Date(booking.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "N/A";

  // GET UNREAD MESSAGE COUNT
  const currentChat = chats.find(
    (item) => String(item.booking?._id || item.booking) === String(booking._id),
  );
  const unreadCount = currentChat?.unreadCount || 0;

  // STATUS BADGE STYLING
  const statusStyles = {
    pending: {
      badge: "border-[#EAB308]/45 bg-amber-50/90 text-[#92400E]",
      dot: "bg-[#EAB308] animate-ping",
      solidDot: "bg-[#D97706]",
    },
    accepted: {
      badge: "border-emerald-200/90 bg-emerald-50 text-emerald-800",
      dot: "bg-emerald-500",
      solidDot: "bg-emerald-600",
    },
    rejected: {
      badge: "border-rose-200/90 bg-rose-50 text-rose-700",
      dot: "bg-rose-500",
      solidDot: "bg-rose-500",
    },
  };

  const currentStatus =
    statusStyles[booking.status?.toLowerCase()] || statusStyles.pending;

  // ACCEPT CUSTOMER'S OFFER
  const handleAcceptUserOffer = async () => {
    try {
      await dispatch(acceptUserOfferThunk(booking._id)).unwrap();
      toast.success("Customer's offer accepted successfully");
    } catch (error) {
      toast.error(error?.message || "Failed to accept customer's offer");
    }
  };

  // SEND COUNTER OFFER
  const handleCounterOffer = async () => {
    const mechanicPrice = Number(price);

    if (!price || !Number.isFinite(mechanicPrice) || mechanicPrice <= 0) {
      toast.error("Please enter a valid service price");
      return;
    }

    try {
      await dispatch(
        acceptBookingThunk({
          bookingId: booking._id,
          price: mechanicPrice,
        }),
      ).unwrap();

      toast.success("Counter offer sent successfully");
      setPrice("");
    } catch (error) {
      toast.error(error?.message || "Failed to send counter offer");
    }
  };

  // REJECT BOOKING
  const handleRejectBooking = () => {
    dispatch(openRejectBookingPopup(booking._id));
  };

  // VIEW BOOKING DETAILS
  const handleViewDetails = () => {
    navigate(`/mechanic/Booking/${booking._id}`);
  };

  // OPEN CHAT
  const handleMessage = async () => {
    try {
      setMessageLoading(true);

      const result = await dispatch(
        getChatByBookingThunk(booking._id),
      ).unwrap();

      const chatId = result?.chat?._id;

      if (!chatId) {
        toast.error("Chat not found for this booking");
        return;
      }

      navigate(`/chat/${chatId}`);
    } catch (error) {
      toast.error(error?.message || "Unable to open chat");
    } finally {
      setMessageLoading(false);
    }
  };

  const baseOffer = Number(booking.userOffer) || 0;

  return (
    <>
      <style>{`
        @keyframes bcShineSweep {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .bc-shine::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(234, 179, 8, 0.35),
            transparent
          );
          animation: bcShineSweep 3.2s infinite;
        }
      `}</style>

      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="group relative min-w-0 overflow-hidden rounded-3xl border border-[#E2DFD7] bg-white p-5 shadow-[0_12px_32px_rgba(13,59,56,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#0D3B38]/45 hover:shadow-[0_20px_44px_rgba(13,59,56,0.12)] sm:p-6"
      >
        {/* Top Forest Teal & Metallic Gold Accent Line */}
        <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#0D3B38] via-[#EAB308] to-[#134E4A] opacity-85 transition-opacity duration-300 group-hover:opacity-100" />

        {/* =====================================
            HEADER: REQUEST LABEL + STATUS BADGE
        ====================================== */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-xl border border-[#0D3B38]/15 bg-[#F1F6F4] px-3 py-1.5 text-xs font-extrabold text-[#0D3B38]">
            <Wrench
              size={14}
              className="text-[#D97706] transition-transform duration-300 group-hover:rotate-12"
            />
            <span>Booking Request</span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-extrabold capitalize ${currentStatus.badge}`}
          >
            <span className="relative flex h-2 w-2">
              {booking.status?.toLowerCase() === "pending" && (
                <span
                  className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${currentStatus.dot}`}
                />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${currentStatus.solidDot}`}
              />
            </span>
            {booking.status || "Pending"}
          </span>
        </div>

        {/* =====================================
            CUSTOMER IDENTITY ROW
        ====================================== */}
        <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-[#E2DFD7]/80 bg-[#FAF9F6] p-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-2xl border border-[#EAB308]/40 bg-gradient-to-br from-[#0D3B38] to-[#134E4A] text-base font-extrabold text-[#EAB308] shadow-xs">
              {customer.profilePhoto ? (
                <img
                  src={customer.profilePhoto}
                  alt={customer.name || "Customer"}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  {customer.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
              )}
            </div>

            <div className="min-w-0">
              <h3 className="truncate text-sm font-extrabold text-[#141413]">
                {customer.name || "Customer"}
              </h3>
              <p className="truncate text-xs font-medium text-[#71717A]">
                {customer.email || "Email not available"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleViewDetails}
            className="group/view inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#E2DFD7] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0D3B38] shadow-2xs transition-all duration-200 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-white active:scale-95"
          >
            <Eye size={14} className="text-[#D97706] group-hover/view:text-[#EAB308]" />
            <span>Details</span>
            <ArrowUpRight
              size={13}
              className="text-[#71717A] transition-transform group-hover/view:translate-x-0.5 group-hover/view:-translate-y-0.5 group-hover/view:text-[#EAB308]"
            />
          </button>
        </div>

        {/* =====================================
            2x2 SERVICE & LOCATION INFO TILES
        ====================================== */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {/* Service */}
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#E2DFD7]/90 bg-white p-3 transition-colors hover:border-[#0D3B38]/40">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F1F6F4] text-[#0D3B38]">
              <Wrench size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                Service
              </p>
              <p className="truncate text-xs font-extrabold text-[#141413]">
                {booking.service || "N/A"}
              </p>
            </div>
          </div>

          {/* Booking Date */}
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#E2DFD7]/90 bg-white p-3 transition-colors hover:border-[#D97706]/45">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
              <CalendarDays size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                Booking Date
              </p>
              <p className="truncate text-xs font-extrabold text-[#141413]">
                {formattedDate}
              </p>
            </div>
          </div>

          {/* Location */}
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#E2DFD7]/90 bg-white p-3 transition-colors hover:border-[#0D3B38]/40 sm:col-span-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
              <MapPin size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                Service Location
              </p>
              <p className="truncate text-xs font-extrabold text-[#141413]">
                {location || "N/A"}
              </p>
            </div>
          </div>
        </div>

        {/* =====================================
            CUSTOMER OFFER HIGHLIGHT + COUNTER INPUT
        ====================================== */}
        <div className="mt-4 rounded-2xl border border-[#0D3B38]/15 bg-gradient-to-r from-[#F1F6F4] via-[#FAF9F6] to-[#F5F1E8] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-[#D97706]" />
              <span className="text-xs font-extrabold text-[#3F3F46]">
                Customer's Offered Price
              </span>
            </div>

            <span className="text-xl font-extrabold tracking-tight text-[#0D3B38]">
              ₹{booking.userOffer ?? 0}
            </span>
          </div>

          {/* Counter Offer Input + Quick Bump Chips */}
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-[#E2DFD7] bg-white px-3 transition-all focus-within:border-[#0D3B38] focus-within:ring-4 focus-within:ring-[#0D3B38]/10">
              <IndianRupee size={15} className="shrink-0 text-[#0D3B38]" />
              <input
                type="number"
                min="1"
                placeholder="Enter counter offer..."
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                disabled={actionLoading}
                className="w-full bg-transparent text-xs font-bold text-[#141413] outline-none placeholder:font-medium placeholder:text-[#71717A]"
              />
            </div>

            {/* Quick Increment Pills */}
            <div className="flex items-center gap-1.5">
              {[50, 100, 200].map((bump) => (
                <button
                  key={bump}
                  type="button"
                  disabled={actionLoading}
                  onClick={() => setPrice(String(baseOffer + bump))}
                  className="rounded-xl border border-[#E2DFD7] bg-white px-2.5 py-2 text-[11px] font-extrabold text-[#0D3B38] transition-all hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308] active:scale-95 disabled:opacity-50"
                >
                  +₹{bump}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* =====================================
            ACTION BUTTONS GRID
        ====================================== */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {/* ACCEPT CUSTOMER OFFER */}
          <button
            type="button"
            onClick={handleAcceptUserOffer}
            disabled={actionLoading || messageLoading}
            className="bc-shine group/btn relative flex h-10.5 items-center justify-center gap-2 overflow-hidden rounded-2xl border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] px-4 text-xs font-extrabold text-white shadow-[0_10px_22px_rgba(13,59,56,0.26)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(13,59,56,0.34)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-55"
          >
            {actionLoading ? (
              <LoaderCircle size={15} className="animate-spin text-[#EAB308]" />
            ) : (
              <CheckCircle2 size={15} className="text-[#EAB308]" />
            )}
            <span>Accept Offer</span>
          </button>

          {/* SEND COUNTER OFFER */}
          <button
            type="button"
            onClick={handleCounterOffer}
            disabled={actionLoading || messageLoading}
            className="flex h-10.5 items-center justify-center gap-2 rounded-2xl border border-[#EAB308]/50 bg-gradient-to-r from-[#D97706] via-[#EAB308] to-[#FACC15] px-4 text-xs font-extrabold text-[#141413] shadow-[0_8px_18px_rgba(217,119,6,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(217,119,6,0.32)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-55"
          >
            {actionLoading ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Send size={15} />
            )}
            <span>Send Counter</span>
          </button>

          {/* MESSAGE WITH UNREAD COUNT */}
          <button
            type="button"
            onClick={handleMessage}
            disabled={messageLoading || actionLoading}
            className="relative flex h-10.5 items-center justify-center gap-2 rounded-2xl border border-[#0D3B38]/25 bg-[#F1F6F4] px-4 text-xs font-extrabold text-[#0D3B38] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308] active:scale-95 disabled:cursor-not-allowed disabled:opacity-55"
          >
            {messageLoading ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <MessageCircle size={15} />
            )}
            <span>{messageLoading ? "Opening Chat..." : "Message"}</span>

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-[#D97706] px-1.5 text-[10px] font-extrabold text-white shadow-xs">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {/* REJECT BOOKING */}
          <button
            type="button"
            onClick={handleRejectBooking}
            disabled={actionLoading || messageLoading}
            className="flex h-10.5 items-center justify-center gap-2 rounded-2xl border border-rose-200/90 bg-rose-50/85 px-4 text-xs font-extrabold text-rose-600 transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-600 hover:text-white hover:shadow-[0_8px_18px_rgba(225,29,72,0.2)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-55"
          >
            <XCircle size={15} />
            <span>Reject</span>
          </button>
        </div>
      </div>
    </>
  );
};