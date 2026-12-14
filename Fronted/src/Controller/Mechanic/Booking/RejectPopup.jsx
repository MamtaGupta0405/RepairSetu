import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  AlertTriangle,
  X,
  XCircle,
  LoaderCircle,
  Hash,
  ShieldAlert,
} from "lucide-react";

import { rejectBookingThunk } from "../../../Store/Booking/MechanicBooking/MechanicBookingApi";
import { closeRejectBookingPopup } from "../../../Store/Booking/MechanicBooking/MechanicBookingSlice";

export const RejectPopup = () => {
  const dispatch = useDispatch();

  const { selectedBookingId, actionLoading } = useSelector(
    (state) => state.mechanicBookingReducer,
  );

  const handleClose = () => {
    if (!actionLoading) {
      dispatch(closeRejectBookingPopup());
    }
  };

  // CLOSE ON ESCAPE KEY
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !actionLoading) {
        dispatch(closeRejectBookingPopup());
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dispatch, actionLoading]);

  const handleReject = async () => {
    if (!selectedBookingId || actionLoading) return;

    await dispatch(rejectBookingThunk(selectedBookingId));
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes rpBackdropIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes rpModalPop {
          0% {
            opacity: 0;
            transform: translateY(18px) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .rp-backdrop {
          animation: rpBackdropIn 0.22s ease-out forwards;
        }

        .rp-modal {
          animation: rpModalPop 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="rp-backdrop fixed inset-0 z-[9999] flex items-center justify-center bg-[#072422]/60 p-4 backdrop-blur-xs"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-popup-title"
          className="rp-modal relative w-full max-w-[430px] overflow-hidden rounded-3xl border border-[#E2DFD7] bg-white shadow-[0_28px_75px_rgba(7,36,34,0.34)]"
        >
          {/* Top Warning & Metallic Gold Accent Bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#0D3B38] via-[#EAB308] to-rose-600" />

          {/* Close Button */}
          <button
            type="button"
            onClick={handleClose}
            disabled={actionLoading}
            aria-label="Close popup"
            className="absolute right-4 top-5 flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] text-[#3F3F46] transition-all duration-200 hover:rotate-90 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={17} />
          </button>

          <div className="px-6 pb-7 pt-8 text-center sm:px-8">
            {/* Animated Warning Icon */}
            <div className="relative mx-auto mb-5 flex h-18 w-18 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-200/60" />
              <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 to-red-100/80 text-rose-600 shadow-xs">
                <AlertTriangle size={30} strokeWidth={2.2} />
              </div>
            </div>

            {/* Eyebrow Pill */}
            <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-rose-200/90 bg-rose-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[1.4px] text-rose-600">
              <ShieldAlert size={12} />
              Confirm Action
            </div>

            {/* Heading */}
            <h2
              id="reject-popup-title"
              className="text-xl font-extrabold tracking-tight text-[#141413] sm:text-2xl"
            >
              Reject Booking?
            </h2>

            {/* Description */}
            <p className="mt-2.5 text-xs font-medium leading-6 text-[#71717A] sm:text-sm">
              Are you sure you want to reject this booking request? Once
              rejected, it will be permanently removed from your pending queue.
            </p>

            {/* Booking ID Reference Card */}
            <div className="mt-5 rounded-2xl border border-[#0D3B38]/15 bg-gradient-to-r from-[#F1F6F4] via-[#FAF9F6] to-[#F5F1E8] p-3.5 text-left">
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#71717A]">
                <Hash size={12} className="text-[#D97706]" />
                Booking Reference ID
              </div>

              <p className="mt-1 break-all font-mono text-xs font-extrabold text-[#0D3B38] sm:text-[13px]">
                {selectedBookingId || "Not available"}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={actionLoading}
                className="flex h-11.5 items-center justify-center rounded-2xl border border-[#0D3B38]/25 bg-[#F1F6F4] px-4 text-xs font-extrabold text-[#0D3B38] transition-all duration-200 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308] active:scale-95 disabled:cursor-not-allowed disabled:opacity-55 sm:text-sm"
              >
                Keep Request
              </button>

              <button
                type="button"
                onClick={handleReject}
                disabled={actionLoading || !selectedBookingId}
                className="flex h-11.5 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 px-4 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(225,29,72,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_25px_rgba(225,29,72,0.36)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-55 sm:text-sm"
              >
                {actionLoading ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    <span>Rejecting...</span>
                  </>
                ) : (
                  <>
                    <XCircle size={16} />
                    <span>Yes, Reject</span>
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