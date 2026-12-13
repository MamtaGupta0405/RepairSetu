import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  AlertTriangle,
  X,
  Trash2,
  Loader2,
  Star,
  ShieldAlert,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  closeDeleteReviewPopup,
  clearReviewMessages,
} from "../../../Store/Review/ReviewSlice.js";

import { deleteMechanicReviewThunk } from "../../../Store/Review/ReviewApi.js";

export const DeleteReviewPop = () => {
  const dispatch = useDispatch();

  const { selectedBookingId, selectedReview, actionLoading } = useSelector(
    (state) => state.reviewReducer,
  );

  // ======================================
  // CLOSE POPUP
  // ======================================

  const handleClose = () => {
    if (actionLoading) return;

    dispatch(clearReviewMessages());
    dispatch(closeDeleteReviewPopup());
  };

  // ======================================
  // DELETE REVIEW
  // ======================================

  const handleDeleteReview = async () => {
    if (actionLoading) return;

    if (!selectedBookingId) {
      toast.error("Booking ID not found");
      return;
    }

    try {
      const response = await dispatch(
        deleteMechanicReviewThunk(selectedBookingId),
      ).unwrap();

      toast.success(response?.message || "Review deleted successfully!");

      dispatch(clearReviewMessages());
      dispatch(closeDeleteReviewPopup());
    } catch (error) {
      toast.error(
        error?.message ||
          error?.error ||
          (typeof error === "string" ? error : null) ||
          "Unable to delete review",
      );
    }
  };

  // ======================================
  // GLOBAL KEYBOARD SHORTCUTS (ENTER / ESC)
  // ======================================

  useEffect(() => {
    const onKeyDown = (e) => {
      if (actionLoading) return;

      if (e.key === "Escape") {
        handleClose();
      } else if (e.key === "Enter" && selectedBookingId) {
        e.preventDefault();
        handleDeleteReview();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionLoading, selectedBookingId]);

  // ======================================
  // POPUP UI
  // ======================================

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

        @keyframes drpOverlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes drpModalSpring {
          0% {
            opacity: 0;
            transform: translateY(28px) scale(0.92);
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

        @keyframes drpOrbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes drpWarnWobble {
          0%, 100% { transform: rotate(0deg) scale(1); }
          25% { transform: rotate(-6deg) scale(1.05); }
          75% { transform: rotate(6deg) scale(1.05); }
        }

        @keyframes drpBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .drp-overlay {
          animation: drpOverlayIn 0.24s ease-out forwards;
        }

        .drp-modal {
          animation: drpModalSpring 0.48s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .drp-orbit {
          animation: drpOrbitSpin 22s linear infinite;
        }

        .drp-warn-icon {
          animation: drpWarnWobble 2.8s ease-in-out infinite;
        }

        .drp-delete-shine::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.38),
            transparent
          );
          animation: drpBtnShine 3.2s infinite;
        }
      `}</style>

      <div
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="drp-overlay fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 px-4 py-6 backdrop-blur-md"
        onClick={handleClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          className="drp-modal relative w-full max-w-md overflow-hidden rounded-3xl border border-red-100 bg-white shadow-[0_28px_70px_rgba(15,23,42,0.3)]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* GRADIENT DANGER HEADER */}
          <div className="relative overflow-hidden bg-gradient-to-r from-red-600 via-rose-600 to-orange-500 px-6 py-4.5 text-white">
            <div className="drp-orbit pointer-events-none absolute -bottom-16 -right-12 h-36 w-36 rounded-full border border-dashed border-white/30" />

            <div className="relative z-10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur-xs">
                  <ShieldAlert size={20} className="text-white" />
                </div>

                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-red-100">
                    Permanent Action
                  </p>
                  <h2 className="text-lg font-extrabold tracking-tight text-white">
                    Delete Review
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={actionLoading}
                aria-label="Close popup"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/15 text-white transition-all duration-200 hover:rotate-90 hover:bg-white hover:text-red-600 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* CONTENT */}
          <div className="p-6">
            {/* PULSING WARNING ICON */}
            <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-20" />
              <div className="drp-warn-icon relative flex h-16 w-16 items-center justify-center rounded-2xl border border-red-200 bg-gradient-to-br from-red-50 to-rose-100/80 text-red-600 shadow-xs">
                <AlertTriangle size={30} />
              </div>
            </div>

            <h3 className="mt-4 text-center text-xl font-extrabold text-slate-900">
              Are you sure?
            </h3>

            <p className="mt-1.5 text-center text-sm font-medium leading-6 text-slate-500">
              Do you really want to delete your review? This action cannot be
              undone once confirmed.
            </p>

            {/* REVIEW DETAILS */}
            {selectedReview && (
              <div className="mt-5 rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/80 to-orange-50/40 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        size={16}
                        fill={
                          index < Number(selectedReview?.rating)
                            ? "currentColor"
                            : "none"
                        }
                      />
                    ))}

                    <span className="ml-1.5 rounded-full bg-white px-2 py-0.5 text-xs font-extrabold text-amber-700 shadow-2xs">
                      {selectedReview?.rating}/5
                    </span>
                  </div>

                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700/80">
                    Your Review
                  </span>
                </div>

                <p className="mt-2.5 break-words text-sm font-medium leading-6 text-slate-700">
                  "{selectedReview?.comment}"
                </p>
              </div>
            )}

            {/* BOOKING ID */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Booking ID
              </span>

              <span className="break-all rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-bold text-slate-700 shadow-2xs">
                {selectedBookingId || "N/A"}
              </span>
            </div>

            {/* ACTION BUTTONS */}
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={actionLoading}
                className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-extrabold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
              >
                Keep Review
              </button>

              <button
                type="button"
                onClick={handleDeleteReview}
                disabled={actionLoading || !selectedBookingId}
                className="drp-delete-shine group relative flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-red-600 to-rose-500 px-4 py-3 text-sm font-extrabold text-white shadow-[0_12px_24px_rgba(220,38,38,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_rgba(220,38,38,0.42)] active:scale-98 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {actionLoading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2
                      size={17}
                      className="transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110"
                    />
                    Delete Review
                  </>
                )}
              </button>
            </div>

            <p className="mt-4 text-center text-[11px] font-medium text-slate-400">
              Press <span className="font-bold text-slate-600">Enter</span> to
              confirm · <span className="font-bold text-slate-600">Esc</span> to
              cancel
            </p>
          </div>
        </div>
      </div>
    </>
  );
};
