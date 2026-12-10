import React, { useState } from "react";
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
} from "lucide-react";

import { cancelBookingThunk } from "../../../Store/Booking/UserBooking/UserBookingApi";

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

  // CHAT REDUX STATE
  const { chats = [] } = useSelector((state) => state.chatReducer);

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
  // STATUS STYLE
  // ======================================

  const getStatusStyle = (status) => {
    const styles = {
      pending: "bg-amber-50 text-amber-700 border-amber-200",
      accepted: "bg-blue-50 text-blue-700 border-blue-200",
      rejected: "bg-red-50 text-red-700 border-red-200",
      cancelled: "bg-red-100 text-red-700 border-red-300",
      "in-progress": "bg-purple-50 text-purple-700 border-purple-200",
      completed: "bg-green-50 text-green-700 border-green-200",
    };

    return styles[status] || "bg-slate-100 text-slate-600 border-slate-200";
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
  // CANCEL BOOKING
  // ======================================

  const handleCancelBooking = async () => {
    try {
      setCancelLoading(true);

      const response = await dispatch(cancelBookingThunk(booking._id)).unwrap();

      toast.success(response?.message || "Booking cancelled successfully!");

      setShowCancelPopup(false);

      window.location.reload();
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
  // ADD REVIEW
  // ======================================

  const handleAddReview = () => {
    dispatch(openAddReviewPopup(booking._id));
  };

  // ======================================
  // EDIT REVIEW
  // ======================================

  const handleEditReview = () => {
    dispatch(
      openEditReviewPopup({
        review,
        bookingId: booking._id,
      }),
    );
  };

  // ======================================
  // DELETE REVIEW
  // ======================================

  const handleDeleteReview = () => {
    dispatch(
      openDeleteReviewPopup({
        review,
        bookingId: booking._id,
      }),
    );
  };

  // ======================================
  // RENDER
  // ======================================

  return (
    <>
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
        {/* HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <p className="text-xs text-slate-400">Booking ID</p>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              #{booking?._id?.slice(-8)?.toUpperCase()}
            </p>
          </div>

          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
              booking?.status,
            )}`}
          >
            {booking?.status?.replace("-", " ")}
          </span>
        </div>

        {/* MAIN CONTENT */}

        <div className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center">
          {/* MECHANIC DETAILS */}

          <div className="flex items-center gap-3">
            {mechanicUser?.profilePhoto ? (
              <img
                src={mechanicUser.profilePhoto}
                alt="Mechanic"
                className="h-12 w-12 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <User size={22} />
              </div>
            )}

            <div>
              <h3 className="font-semibold text-slate-800">
                {mechanicUser?.name || "Mechanic"}
              </h3>

              <p className="text-sm text-slate-500">
                {mechanic?.shopName || "Repair Shop"}
              </p>
            </div>
          </div>

          {/* SERVICE */}

          <div>
            <p className="mb-1 text-xs text-slate-400">Service</p>

            <div className="flex items-center gap-2 font-semibold text-slate-700">
              <Wrench size={17} className="text-blue-500" />
              {booking?.service}
            </div>
          </div>

          {/* USER OFFER */}

          <div>
            <p className="mb-1 text-xs text-slate-400">Your Offer</p>

            <p className="flex items-center gap-1 font-semibold text-slate-800">
              <IndianRupee size={16} />

              {Number(booking?.userOffer || 0).toLocaleString("en-IN")}
            </p>
          </div>

          {/* MECHANIC PRICE */}

          <div>
            <p className="mb-1 text-xs text-slate-400">Mechanic Price</p>

            <p className="font-semibold text-slate-800">
              {formatPrice(booking?.mechanicPrice)}
            </p>
          </div>
        </div>

        {/* REVIEW DETAILS */}

        {review && (
          <div className="mx-5 mb-4 rounded-xl border border-amber-100 bg-amber-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 text-amber-500">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    size={17}
                    fill={
                      index < Number(review?.rating) ? "currentColor" : "none"
                    }
                  />
                ))}

                <span className="ml-1 text-sm font-bold text-slate-700">
                  {review?.rating}/5
                </span>
              </div>

              <span className="text-xs font-medium text-slate-500">
                Your Review
              </span>
            </div>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              {review?.comment}
            </p>
          </div>
        )}

        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
          {/* BOOKING DATE */}

          <div className="flex items-center gap-2 text-sm text-slate-500">
            <CalendarDays size={16} />
            {formatDate(booking?.createdAt)}
          </div>

          {/* ACTION BUTTONS */}

          <div className="flex flex-wrap items-center gap-2">
            {/* CANCEL BUTTON */}

            {booking?.status === "pending" && (
              <button
                onClick={() => setShowCancelPopup(true)}
                className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <Ban size={16} />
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
                className="relative flex items-center gap-2 rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {chatLoading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <MessageCircle size={16} />
                )}

                {chatLoading ? "Opening..." : "Message"}

                {unreadCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[9px] font-black text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
            )}

            {/* REVIEW BUTTONS */}

            {!review ? (
              <button
                onClick={handleAddReview}
                className="flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-600"
              >
                <Star size={16} />
                Add Review
              </button>
            ) : (
              <>
                {/* EDIT REVIEW */}

                <button
                  onClick={handleEditReview}
                  className="flex items-center gap-2 rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
                >
                  <Pencil size={16} />
                  Edit Review
                </button>

                {/* DELETE REVIEW */}

                <button
                  onClick={handleDeleteReview}
                  className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 size={16} />
                  Delete Review
                </button>
              </>
            )}

            {/* VIEW DETAILS */}

            <button
              onClick={() =>
                navigate(`/my-bookings/${booking?._id}`, {
                  state: { booking },
                })
              }
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Eye size={16} />
              View Details
            </button>
          </div>
        </div>
      </div>

      {/* CANCEL CONFIRMATION POPUP */}

      {showCancelPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            {/* HEADER */}

            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle size={25} />
              </div>

              <button
                onClick={() => setShowCancelPopup(false)}
                disabled={cancelLoading}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {/* CONTENT */}

            <h2 className="mt-4 text-xl font-bold text-slate-800">
              Cancel Booking?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Are you sure you want to cancel this booking? This action will
              cancel your current repair request.
            </p>

            <div className="mt-4 rounded-lg bg-red-50 p-3">
              <p className="text-xs font-medium text-red-600">
                Booking ID: #{booking?._id?.slice(-8)?.toUpperCase()}
              </p>
            </div>

            {/* BUTTONS */}

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowCancelPopup(false)}
                disabled={cancelLoading}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Keep Booking
              </button>

              <button
                onClick={handleCancelBooking}
                disabled={cancelLoading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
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
