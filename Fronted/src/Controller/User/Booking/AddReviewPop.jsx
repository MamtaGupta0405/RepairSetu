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
    badge: "border-slate-200 bg-slate-50 text-slate-500",
  },
  1: {
    label: "Poor Experience",
    badge: "border-red-200 bg-red-50 text-red-600",
  },
  2: {
    label: "Fair Service",
    badge: "border-orange-200 bg-orange-50 text-orange-600",
  },
  3: {
    label: "Good Job",
    badge: "border-amber-200 bg-amber-50 text-amber-700",
  },
  4: {
    label: "Very Good Service!",
    badge: "border-sky-200 bg-sky-50 text-sky-700",
  },
  5: {
    label: "Excellent & Top-Notch!",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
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
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

        @keyframes arpOverlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes arpModalSpring {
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
          animation: arpOverlayIn 0.24s ease-out forwards;
        }

        .arp-modal {
          animation: arpModalSpring 0.48s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .arp-orbit {
          animation: arpOrbitSpin 22s linear infinite;
        }

        .arp-star-pop {
          animation: arpStarPop 0.4s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .arp-submit-shine::before {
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
          animation: arpBtnShine 3s infinite;
        }
      `}</style>

      <div
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="arp-overlay fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-md"
        onClick={handleClose}
      >
        <div
          className="arp-modal relative w-full max-w-md overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-[0_28px_70px_rgba(15,23,42,0.28)]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* GRADIENT HERO HEADER */}
          <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 px-6 pb-5 pt-5 text-white">
            {/* Decorative Rotating Orbit */}
            <div className="arp-orbit pointer-events-none absolute -bottom-16 -right-12 h-40 w-40 rounded-full border border-dashed border-white/30" />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur-xs">
                  <MessageSquareHeart size={22} className="text-white" />
                </div>

                <div>
                  <div className="mb-0.5 inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-blue-100">
                    <Sparkles size={11} />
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
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/15 text-white transition-all duration-200 hover:rotate-90 hover:bg-white hover:text-blue-600 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <p className="relative z-10 mt-2 text-xs font-medium text-blue-100">
              Your feedback helps others find trusted & skilled mechanics.
            </p>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            {/* STAR RATING BOX */}
            <div className="rounded-2xl border border-blue-100/80 bg-gradient-to-b from-blue-50/60 to-slate-50/50 px-4 py-5 text-center">
              <h3 className="mb-3 text-sm font-extrabold text-slate-800">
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
                        <span className="pointer-events-none absolute inset-0 rounded-full bg-amber-400/20 blur-md" />
                      )}
                      <Star
                        size={34}
                        strokeWidth={2}
                        className={`relative transition-all duration-200 ${
                          isFilled
                            ? "fill-amber-400 text-amber-400 drop-shadow-[0_4px_10px_rgba(245,158,11,0.4)]"
                            : "text-slate-300 group-hover:text-amber-300"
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
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  Your Review
                </label>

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
                placeholder="Tell us about the mechanic's punctuality, behavior, and repair quality..."
                className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 text-sm font-medium text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/15 disabled:bg-slate-100"
              />

              <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                Press <span className="font-bold text-slate-600">Enter</span> to
                submit ·{" "}
                <span className="font-bold text-slate-600">Shift + Enter</span>{" "}
                for new line
              </p>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={actionLoading}
              className="arp-submit-shine group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_12px_26px_rgba(37,99,235,0.32)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(37,99,235,0.42)] active:scale-98 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {actionLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Submitting Review...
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
