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
    badge: "border-[#0D3B38]/15 bg-white text-[#71717A]",
  },
  1: {
    label: "Poor Experience",
    emoji: "😞",
    badge: "border-red-200 bg-red-50 text-red-700",
  },
  2: {
    label: "Fair Service",
    emoji: "😐",
    badge: "border-orange-200 bg-orange-50 text-orange-700",
  },
  3: {
    label: "Good Job",
    emoji: "🙂",
    badge: "border-[#EAB308]/50 bg-[#FEFCE8] text-[#B45309]",
  },
  4: {
    label: "Very Good Service!",
    emoji: "😄",
    badge: "border-[#0D3B38]/30 bg-[#0D3B38]/8 text-[#0D3B38]",
  },
  5: {
    label: "Excellent & Top-Notch!",
    emoji: "🤩",
    badge: "border-[#EAB308]/60 bg-[#0D3B38] text-[#FEF08A]",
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
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes erpOverlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes erpModalSpring {
          0% {
            opacity: 0;
            transform: translateY(28px) scale(0.93);
          }
          68% {
            opacity: 1;
            transform: translateY(-4px) scale(1.01);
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
          font-family: 'Sora', sans-serif;
          animation: erpOverlayIn 0.24s ease-out forwards;
        }

        .erp-modal {
          animation: erpModalSpring 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .erp-orbit-cw {
          animation: erpOrbitSpin 24s linear infinite;
        }

        .erp-orbit-ccw {
          animation: erpOrbitSpin 16s linear infinite reverse;
        }

        .erp-star-pop {
          animation: erpStarPop 0.44s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .erp-ring-burst {
          animation: erpRingBurst 0.45s ease-out forwards;
        }

        /* Luxury Pill Submit CTA (Forest Teal -> Metallic Gold Sweep + Shimmer) */
        .erp-luxury-submit {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1.5px solid rgba(234, 179, 8, 0.55);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }

        .erp-luxury-submit::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }

        .erp-luxury-submit:hover:not(:disabled)::before {
          transform: translateX(0);
        }

        .erp-luxury-submit:hover:not(:disabled) {
          color: #141413;
          box-shadow: 0 16px 32px -8px rgba(217, 119, 6, 0.48);
        }

        .erp-submit-shine::after {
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
          animation: erpBtnShine 3s infinite;
          z-index: 1;
          pointer-events: none;
        }

        .erp-luxury-submit > * {
          position: relative;
          z-index: 2;
        }
      `}</style>

      <div
        className="erp-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#072422]/65 p-4 backdrop-blur-md"
        onClick={handleClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          className="erp-modal relative w-full max-w-md overflow-hidden rounded-[30px] border border-[#EAB308]/40 bg-white shadow-[0_32px_80px_rgba(7,36,34,0.42)]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* DEEP FOREST TEAL HERO HEADER */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] px-6 pb-5 pt-5 text-white">
            {/* Subtle Gold Dot Pattern */}
            <div
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(234, 179, 8, 0.28) 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            />

            <div className="erp-orbit-cw pointer-events-none absolute -bottom-16 -right-12 h-44 w-44 rounded-full border-2 border-dashed border-[#EAB308]/35" />
            <div className="erp-orbit-ccw pointer-events-none absolute -bottom-10 -right-6 h-28 w-28 rounded-full border border-white/15" />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/50 bg-[#EAB308]/14 text-[#EAB308] shadow-xs backdrop-blur-xs">
                  <PencilLine size={21} />
                </div>

                <div>
                  <div className="mb-0.5 inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[1.6px] text-[#FEF08A]">
                    <Sparkles size={11} className="text-[#EAB308]" />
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
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-all duration-200 hover:rotate-90 hover:border-[#EAB308] hover:bg-[#EAB308] hover:text-[#141413] disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative z-10 mt-2.5 flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-white/75">
                Fine-tune your rating or review message.
              </p>

              {hasChanges && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={actionLoading}
                  className="inline-flex items-center gap-1 rounded-full border border-[#EAB308]/50 bg-[#EAB308]/15 px-3 py-0.5 text-[10px] font-extrabold text-[#FEF08A] transition hover:bg-[#EAB308] hover:text-[#141413]"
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
            <div className="rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] px-4 py-5 text-center">
              <h3 className="mb-3 text-sm font-extrabold text-[#141413]">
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
                        <span className="erp-ring-burst pointer-events-none absolute inset-0 rounded-full border-2 border-[#EAB308]" />
                      )}

                      {isFilled && (
                        <span className="pointer-events-none absolute inset-0 rounded-full bg-[#EAB308]/25 blur-md" />
                      )}

                      <Star
                        size={34}
                        strokeWidth={2}
                        className={`relative transition-all duration-200 ${
                          isFilled
                            ? "fill-[#EAB308] text-[#EAB308] drop-shadow-[0_4px_10px_rgba(217,119,6,0.45)]"
                            : "text-[#0D3B38]/20 group-hover:text-[#EAB308]/70"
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
                  <label className="text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#0D3B38]">
                    Your Review
                  </label>

                  {hasChanges && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#EAB308]/50 bg-[#FEFCE8] px-2.5 py-0.5 text-[10px] font-extrabold text-[#B45309]">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#D97706]" />
                      Edited
                    </span>
                  )}
                </div>

                <span
                  className={`text-[11px] font-bold ${
                    comment.length > 900 ? "text-[#D97706]" : "text-[#71717A]"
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
                className="w-full resize-none rounded-2xl border border-[#0D3B38]/15 bg-[#FAF9F6] p-3.5 text-sm font-medium text-[#141413] outline-none transition-all duration-200 placeholder:text-[#71717A] focus:border-[#0D3B38] focus:bg-white focus:ring-4 focus:ring-[#EAB308]/25 disabled:opacity-60"
              />

              <p className="mt-1.5 text-[11px] font-medium text-[#71717A]">
                Press <span className="font-bold text-[#141413]">Enter</span> to
                save ·{" "}
                <span className="font-bold text-[#141413]">Shift + Enter</span>{" "}
                for new line
              </p>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={handleClose}
                disabled={actionLoading}
                className="w-1/2 rounded-full border border-[#0D3B38]/18 bg-white px-4 py-3.5 text-sm font-extrabold text-[#0D3B38] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#FAF9F6] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={actionLoading || !hasChanges}
                className={`erp-luxury-submit group flex w-1/2 items-center justify-center gap-2 rounded-full px-4 py-3.5 text-sm font-extrabold shadow-[0_14px_28px_-8px_rgba(13,59,56,0.4)] hover:-translate-y-0.5 active:scale-98 disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0 ${
                  hasChanges && !actionLoading ? "erp-submit-shine" : ""
                }`}
              >
                {actionLoading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2
                      size={17}
                      className="transition-transform duration-300 group-hover:scale-110"
                    />
                    <span>Update Review</span>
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
