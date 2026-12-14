import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Star,
  X,
  Loader2,
  Sparkles,
  MessageSquareHeart,
  Send,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  closeAddReviewPopup,
  clearReviewMessages,
} from "../../../Store/Review/ReviewSlice.js";

import { addMechanicReviewThunk } from "../../../Store/Review/ReviewApi.js";

const RATING_META = {
  0: {
    label: "Tap a star to rate",
    badge: "border-[#0D3B38]/15 bg-white text-[#71717A]",
  },
  1: {
    label: "Poor Experience",
    badge: "border-red-200 bg-red-50 text-red-700",
  },
  2: {
    label: "Fair Service",
    badge: "border-orange-200 bg-orange-50 text-orange-700",
  },
  3: {
    label: "Good Job",
    badge: "border-[#EAB308]/50 bg-[#FEFCE8] text-[#B45309]",
  },
  4: {
    label: "Very Good Service!",
    badge: "border-[#0D3B38]/30 bg-[#0D3B38]/8 text-[#0D3B38]",
  },
  5: {
    label: "Excellent & Top-Notch!",
    badge: "border-[#EAB308]/60 bg-[#0D3B38] text-[#FEF08A]",
  },
};

export const AddReviewPop = () => {
  const dispatch = useDispatch();

  const { selectedBookingId, actionLoading } = useSelector(
    (state) => state.reviewReducer,
  );

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [poppedStar, setPoppedStar] = useState(null);

  // CLOSE POPUP
  const handleClose = () => {
    if (actionLoading) return;

    setRating(0);
    setComment("");
    setHoverRating(0);

    dispatch(clearReviewMessages());
    dispatch(closeAddReviewPopup());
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
    setTimeout(() => setPoppedStar(null), 400);
  };

  // SUBMIT REVIEW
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
        addMechanicReviewThunk({
          bookingId: selectedBookingId,
          reviewData: {
            rating,
            comment: comment.trim(),
          },
        }),
      ).unwrap();

      toast.success(response?.message || "Review submitted successfully!");

      setRating(0);
      setComment("");
      setHoverRating(0);

      dispatch(clearReviewMessages());
      dispatch(closeAddReviewPopup());
    } catch (error) {
      toast.error(
        error?.message ||
          error?.error ||
          (typeof error === "string" ? error : null) ||
          "Unable to submit review",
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

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes arpOverlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes arpModalSpring {
          0% {
            opacity: 0;
            transform: translateY(26px) scale(0.94);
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

        @keyframes arpOrbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes arpStarPop {
          0% { transform: scale(1); }
          40% { transform: scale(1.38) rotate(-10deg); }
          75% { transform: scale(0.92) rotate(5deg); }
          100% { transform: scale(1) rotate(0deg); }
        }

        @keyframes arpBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .arp-overlay {
          font-family: 'Sora', sans-serif;
          animation: arpOverlayIn 0.24s ease-out forwards;
        }

        .arp-modal {
          animation: arpModalSpring 0.48s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .arp-orbit {
          animation: arpOrbitSpin 24s linear infinite;
        }

        .arp-star-pop {
          animation: arpStarPop 0.4s cubic-bezier(0.22, 1, 0.36, 1);
        }

        /* Luxury Pill Submit CTA (Forest Teal -> Metallic Gold Sweep + Shimmer) */
        .arp-luxury-submit {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1.5px solid rgba(234, 179, 8, 0.55);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }

        .arp-luxury-submit::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }

        .arp-luxury-submit:hover:not(:disabled)::before {
          transform: translateX(0);
        }

        .arp-luxury-submit:hover:not(:disabled) {
          color: #141413;
          box-shadow: 0 18px 36px -10px rgba(217, 119, 6, 0.48);
        }

        .arp-luxury-submit::after {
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
          animation: arpBtnShine 3.2s infinite;
          z-index: 1;
          pointer-events: none;
        }

        .arp-luxury-submit > * {
          position: relative;
          z-index: 2;
        }
      `}</style>

      <div
        className="arp-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#072422]/65 p-4 backdrop-blur-md"
        onClick={handleClose}
      >
        <div
          className="arp-modal relative w-full max-w-md overflow-hidden rounded-[30px] border border-[#EAB308]/40 bg-white shadow-[0_32px_80px_rgba(7,36,34,0.42)]"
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

            {/* Decorative Rotating Gold Orbit */}
            <div className="arp-orbit pointer-events-none absolute -bottom-16 -right-12 h-40 w-40 rounded-full border border-dashed border-[#EAB308]/35" />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/50 bg-[#EAB308]/14 text-[#EAB308] backdrop-blur-xs">
                  <MessageSquareHeart size={22} />
                </div>

                <div>
                  <div className="mb-0.5 inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[1.6px] text-[#FEF08A]">
                    <Sparkles size={11} className="text-[#EAB308]" />
                    FixNear Feedback
                  </div>
                  <h2 className="text-xl font-extrabold tracking-tight text-white">
                    Rate Your Service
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

            <p className="relative z-10 mt-2.5 text-xs font-medium text-white/75">
              Your feedback helps others find trusted & skilled mechanics.
            </p>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            {/* STAR RATING BOX */}
            <div className="rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] px-4 py-5 text-center">
              <h3 className="mb-3 text-sm font-extrabold text-[#141413]">
                How was your experience?
              </h3>

              <div className="flex justify-center gap-2.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = star <= activeRating;
                  return (
                    <button
                      key={star}
                      type="button"
                      disabled={actionLoading}
                      onClick={() => handleStarSelect(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className={`group relative rounded-xl p-1.5 transition-all duration-200 hover:-translate-y-1 hover:scale-115 active:scale-95 disabled:cursor-not-allowed ${
                        poppedStar === star ? "arp-star-pop" : ""
                      }`}
                    >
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

              {/* DYNAMIC RATING PILL */}
              <div className="mt-3.5 flex justify-center">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-extrabold transition-all duration-250 ${currentMeta.badge}`}
                >
                  {activeRating > 0 && (
                    <Star size={12} className="fill-current" />
                  )}
                  {currentMeta.label}
                </span>
              </div>
            </div>

            {/* COMMENT */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#0D3B38]">
                  Your Review
                </label>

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
                placeholder="Tell us about the mechanic's punctuality, behavior, and repair quality..."
                className="w-full resize-none rounded-2xl border border-[#0D3B38]/15 bg-[#FAF9F6] p-3.5 text-sm font-medium text-[#141413] outline-none transition-all duration-200 placeholder:text-[#71717A] focus:border-[#0D3B38] focus:bg-white focus:ring-4 focus:ring-[#EAB308]/25 disabled:opacity-60"
              />

              <p className="mt-1.5 text-[11px] font-medium text-[#71717A]">
                Press <span className="font-bold text-[#141413]">Enter</span> to
                submit ·{" "}
                <span className="font-bold text-[#141413]">Shift + Enter</span>{" "}
                for new line
              </p>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={actionLoading}
              className="arp-luxury-submit group flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-4 text-sm font-extrabold shadow-[0_14px_30px_-8px_rgba(13,59,56,0.42)] hover:-translate-y-0.5 active:scale-98 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {actionLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Submitting Review...</span>
                </>
              ) : (
                <>
                  <span>Submit Review</span>
                  <Send
                    size={16}
                    className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5"
                  />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};