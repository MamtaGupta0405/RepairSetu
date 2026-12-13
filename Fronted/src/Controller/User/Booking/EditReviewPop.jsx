import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Star,
  X,
  Loader2,
  Sparkles,
  PencilLine,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import toast from "react-hot-toast";

import { updateMechanicReviewThunk } from "../../../Store/Review/ReviewApi.js";

import {
  closeEditReviewPopup,
  clearReviewMessages,
} from "../../../Store/Review/ReviewSlice.js";

const RATING_META = {
  0: {
    label: "Tap a star to rate",
    emoji: "✨",
    badge: "border-slate-200 bg-slate-50 text-slate-500",
  },
  1: {
    label: "Poor Experience",
    emoji: "😞",
    badge: "border-red-200 bg-red-50 text-red-600",
  },
  2: {
    label: "Fair Service",
    emoji: "😐",
    badge: "border-orange-200 bg-orange-50 text-orange-600",
  },
  3: {
    label: "Good Job",
    emoji: "🙂",
    badge: "border-amber-200 bg-amber-50 text-amber-700",
  },
  4: {
    label: "Very Good Service!",
    emoji: "😄",
    badge: "border-sky-200 bg-sky-50 text-sky-700",
  },
  5: {
    label: "Excellent & Top-Notch!",
    emoji: "🤩",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
};

export const EditReviewPop = () => {
  const dispatch = useDispatch();

  const { selectedBookingId, selectedReview, actionLoading } = useSelector(
    (state) => state.reviewReducer,
  );

  const [rating, setRating] = useState(selectedReview?.rating || 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState(selectedReview?.comment || "");
  const [poppedStar, setPoppedStar] = useState(null);

  // SET EXISTING REVIEW DATA
  useEffect(() => {
    setRating(selectedReview?.rating || 0);
    setComment(selectedReview?.comment || "");
  }, [selectedReview]);

  // CLEAR OLD MESSAGES
  useEffect(() => {
    dispatch(clearReviewMessages());
  }, [dispatch]);

  // CLOSE POPUP
  const handleClose = () => {
    if (actionLoading) return;

    dispatch(clearReviewMessages());
    dispatch(closeEditReviewPopup());
  };

  // ESCAPE KEY CLOSE
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionLoading]);

  // STAR CLICK WITH POP EFFECT
  const handleStarSelect = (star) => {
    setRating(star);
    setPoppedStar(star);
    setTimeout(() => setPoppedStar(null), 450);
  };

  // RESET TO ORIGINAL REVIEW
  const handleReset = () => {
    if (actionLoading) return;
    setRating(selectedReview?.rating || 0);
    setComment(selectedReview?.comment || "");
  };

  // UPDATE REVIEW
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (actionLoading) return;

    if (!rating) {
      toast.error("Please select a rating");
      return;
    }

    if (!comment.trim()) {
      toast.error("Please write your review");
      return;
    }

    if (!selectedBookingId) {
      toast.error("Booking ID not found");
      return;
    }

    try {
      const response = await dispatch(
        updateMechanicReviewThunk({
          bookingId: selectedBookingId,
          reviewData: {
            rating,
            comment: comment.trim(),
          },
        }),
      ).unwrap();

      toast.success(response?.message || "Review updated successfully!");

      dispatch(clearReviewMessages());
      dispatch(closeEditReviewPopup());
    } catch (error) {
      toast.error(
        error?.message ||
          error?.error ||
          (typeof error === "string" ? error : null) ||
          "Unable to update review",
      );
    }
  };

  // ENTER KEY SUBMIT
  const handleCommentKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

  const activeRating = hoverRating || rating;
  const currentMeta = RATING_META[activeRating] || RATING_META[0];
  const hasChanges =
    Number(rating) !== Number(selectedReview?.rating || 0) ||
    comment.trim() !== (selectedReview?.comment || "").trim();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

        @keyframes erpOverlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes erpModalSpring {
          0% {
            opacity: 0;
            transform: translateY(30px) scale(0.91);
          }
          68% {
            opacity: 1;
            transform: translateY(-5px) scale(1.012);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes erpOrbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes erpStarPop {
          0% { transform: scale(1); }
          38% { transform: scale(1.42) rotate(-12deg); }
          72% { transform: scale(0.9) rotate(6deg); }
          100% { transform: scale(1) rotate(0deg); }
        }

        @keyframes erpRingBurst {
          0% {
            opacity: 0.75;
            transform: scale(0.6);
          }
          100% {
            opacity: 0;
            transform: scale(1.75);
          }
        }

        @keyframes erpBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .erp-overlay {
          animation: erpOverlayIn 0.24s ease-out forwards;
        }

        .erp-modal {
          animation: erpModalSpring 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .erp-orbit-cw {
          animation: erpOrbitSpin 22s linear infinite;
        }

        .erp-orbit-ccw {
          animation: erpOrbitSpin 15s linear infinite reverse;
        }

        .erp-star-pop {
          animation: erpStarPop 0.44s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .erp-ring-burst {
          animation: erpRingBurst 0.45s ease-out forwards;
        }

        .erp-submit-shine::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.44),
            transparent
          );
          animation: erpBtnShine 3s infinite;
        }
      `}</style>

      <div
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="erp-overlay fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-md"
        onClick={handleClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          className="erp-modal relative w-full max-w-md overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-[0_30px_75px_rgba(15,23,42,0.3)]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* GRADIENT HERO HEADER */}
          <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 px-6 pb-5 pt-5 text-white">
            <div className="erp-orbit-cw pointer-events-none absolute -bottom-16 -right-12 h-44 w-44 rounded-full border-2 border-dashed border-white/25" />
            <div className="erp-orbit-ccw pointer-events-none absolute -bottom-10 -right-6 h-28 w-28 rounded-full border border-white/25" />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-xs backdrop-blur-xs">
                  <PencilLine size={21} className="text-white" />
                </div>

                <div>
                  <div className="mb-0.5 inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-blue-100">
                    <Sparkles size={11} />
                    FixNear Feedback
                  </div>
                  <h2 className="text-xl font-extrabold tracking-tight text-white">
                    Edit Your Review
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={actionLoading}
                aria-label="Close popup"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/15 text-white transition-all duration-200 hover:rotate-90 hover:bg-white hover:text-blue-600 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative z-10 mt-2.5 flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-blue-100">
                Fine-tune your rating or review message.
              </p>

              {hasChanges && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={actionLoading}
                  className="inline-flex items-center gap-1 rounded-full border border-white/30 bg-white/15 px-2.5 py-0.5 text-[10px] font-extrabold text-white transition hover:bg-white hover:text-blue-600"
                >
                  <RotateCcw size={10} />
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            {/* RATING BOX */}
            <div className="rounded-2xl border border-blue-100/90 bg-gradient-to-b from-blue-50/70 via-sky-50/40 to-slate-50/50 px-4 py-5 text-center shadow-2xs">
              <h3 className="mb-3 text-sm font-extrabold text-slate-800">
                Update Your Rating
              </h3>

              <div className="flex justify-center gap-2.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = star <= activeRating;
                  const isPopping = poppedStar === star;

                  return (
                    <button
                      key={star}
                      type="button"
                      disabled={actionLoading}
                      onClick={() => handleStarSelect(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className={`group relative rounded-xl p-1.5 transition-all duration-200 hover:-translate-y-1.5 hover:scale-115 active:scale-95 disabled:cursor-not-allowed ${
                        isPopping ? "erp-star-pop" : ""
                      }`}
                    >
                      {isPopping && (
                        <span className="erp-ring-burst pointer-events-none absolute inset-0 rounded-full border-2 border-amber-400" />
                      )}

                      {isFilled && (
                        <span className="pointer-events-none absolute inset-0 rounded-full bg-amber-400/20 blur-md" />
                      )}

                      <Star
                        size={34}
                        strokeWidth={2}
                        className={`relative transition-all duration-200 ${
                          isFilled
                            ? "fill-amber-400 text-amber-400 drop-shadow-[0_4px_10px_rgba(245,158,11,0.42)]"
                            : "text-slate-300 group-hover:text-amber-300"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* DYNAMIC RATING MOOD PILL */}
              <div className="mt-3.5 flex justify-center">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1 text-xs font-extrabold transition-all duration-250 ${currentMeta.badge}`}
                >
                  <span>{currentMeta.emoji}</span>
                  <span>{currentMeta.label}</span>
                </span>
              </div>
            </div>

            {/* COMMENT */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                    Your Review
                  </label>

                  {hasChanges && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-extrabold text-blue-600">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-600" />
                      Edited
                    </span>
                  )}
                </div>

                <span
                  className={`text-[11px] font-bold ${
                    comment.length > 900 ? "text-amber-600" : "text-slate-400"
                  }`}
                >
                  {comment.length}/1000
                </span>
              </div>

              <textarea
                rows="4"
                maxLength="1000"
                value={comment}
                disabled={actionLoading}
                onChange={(e) => setComment(e.target.value)}
                onKeyDown={handleCommentKeyDown}
                placeholder="Share your updated feedback about the repair..."
                className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm font-medium text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/15 disabled:bg-slate-100"
              />

              <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                Press <span className="font-bold text-slate-600">Enter</span> to
                save ·{" "}
                <span className="font-bold text-slate-600">Shift + Enter</span>{" "}
                for new line
              </p>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={handleClose}
                disabled={actionLoading}
                className="w-1/2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-extrabold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={actionLoading || !hasChanges}
                className={`group relative flex w-1/2 items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-3 text-sm font-extrabold text-white shadow-[0_12px_24px_rgba(37,99,235,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_rgba(37,99,235,0.4)] active:scale-98 disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0 ${
                  hasChanges && !actionLoading ? "erp-submit-shine" : ""
                }`}
              >
                {actionLoading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <CheckCircle2
                      size={17}
                      className="transition-transform duration-300 group-hover:scale-110"
                    />
                    Update Review
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};
