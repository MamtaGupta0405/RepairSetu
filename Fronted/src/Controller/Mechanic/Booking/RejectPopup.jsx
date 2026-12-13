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
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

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
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="rp-backdrop fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-popup-title"
          className="rp-modal relative w-full max-w-[430px] overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_25px_70px_rgba(15,23,42,0.22)]"
        >
          {/* Top Warning Accent Bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-rose-500 via-red-500 to-amber-500" />

          {/* Close Button */}
          <button
            type="button"
            onClick={handleClose}
            disabled={actionLoading}
            aria-label="Close popup"
            className="absolute right-4 top-5 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-500 transition-all duration-200 hover:rotate-90 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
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
            <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[1.4px] text-rose-600">
              <ShieldAlert size={12} />
              Confirm Action
            </div>

            {/* Heading */}
            <h2
              id="reject-popup-title"
              className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl"
            >
              Reject Booking?
            </h2>

            {/* Description */}
            <p className="mt-2.5 text-xs font-medium leading-6 text-slate-500 sm:text-sm">
              Are you sure you want to reject this booking request? Once
              rejected, it will be permanently removed from your pending queue.
            </p>

            {/* Booking ID Reference Card */}
            <div className="mt-5 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50/80 via-sky-50/50 to-slate-50 p-3.5 text-left">
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                <Hash size={12} className="text-blue-600" />
                Booking Reference ID
              </div>

              <p className="mt-1 break-all font-mono text-xs font-extrabold text-blue-700 sm:text-[13px]">
                {selectedBookingId || "Not available"}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={actionLoading}
                className="flex h-11.5 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50/90 px-4 text-xs font-extrabold text-slate-700 transition-all duration-200 hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-55 sm:text-sm"
              >
                Keep Request
              </button>

              <button
                type="button"
                onClick={handleReject}
                disabled={actionLoading || !selectedBookingId}
                className="flex h-11.5 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-600 to-red-500 px-4 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(225,29,72,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_25px_rgba(225,29,72,0.36)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-55 sm:text-sm"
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
