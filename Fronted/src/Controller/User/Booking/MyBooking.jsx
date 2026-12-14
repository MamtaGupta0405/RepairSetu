import React, { useEffect, useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Navigate, useNavigate } from "react-router-dom";

import { getMyBookingsThunk } from "../../../Store/Booking/UserBooking/UserBookingApi";
import { getMyChatsThunk } from "../../../Store/Chat/ChatApi";

import { applyChatUnreadUpdate } from "../../../Store/Chat/ChatSlice";
import socket from "../../../Socket/socket";

import { MyBookingCard } from "./MyBookingCard";

import {
  ArrowLeft,
  ClipboardList,
  Wrench,
  AlertCircle,
  RotateCcw,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Clock,
  Layers,
} from "lucide-react";

import { EditReviewPop } from "./EditReviewPop";
import { DeleteReviewPop } from "./DeleteReviewPop";
import { AddReviewPop } from "./AddReviewPop";

const FILTER_TABS = [
  { key: "all", label: "All Bookings" },
  { key: "active", label: "Active" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled / Rejected" },
];

export const MyBooking = () => {
  const { isAuthorized } = useSelector((state) => state.userReducer);

  const {
    isAddReviewPopupOpen,
    isEditReviewPopupOpen,
    isDeleteReviewPopupOpen,
  } = useSelector((state) => state.reviewReducer);

  const {
    bookings = [],
    loading,
    error,
  } = useSelector((state) => state.UserBookingReducer);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [activeFilter, setActiveFilter] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // FETCH BOOKINGS AND CHATS
  useEffect(() => {
    if (isAuthorized) {
      dispatch(getMyBookingsThunk());
      dispatch(getMyChatsThunk());
    }
  }, [dispatch, isAuthorized]);

  // REAL-TIME UNREAD MESSAGE UPDATE
  useEffect(() => {
    if (!isAuthorized) return;

    const handleUnreadUpdate = (data) => {
      if (!data?.chatId || !data?.message?._id) {
        return;
      }

      dispatch(applyChatUnreadUpdate(data));
    };

    socket.on("chat-unread-update", handleUnreadUpdate);

    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.off("chat-unread-update", handleUnreadUpdate);
    };
  }, [dispatch, isAuthorized]);

  // STATS & FILTERED BOOKINGS
  const stats = useMemo(() => {
    const activeCount = bookings.filter((b) =>
      ["pending", "accepted", "in-progress"].includes(b?.status),
    ).length;

    const completedCount = bookings.filter(
      (b) => b?.status === "completed",
    ).length;

    return {
      total: bookings.length,
      active: activeCount,
      completed: completedCount,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (activeFilter === "active") {
      return bookings.filter((b) =>
        ["pending", "accepted", "in-progress"].includes(b?.status),
      );
    }
    if (activeFilter === "completed") {
      return bookings.filter((b) => b?.status === "completed");
    }
    if (activeFilter === "cancelled") {
      return bookings.filter((b) =>
        ["cancelled", "rejected"].includes(b?.status),
      );
    }
    return bookings;
  }, [bookings, activeFilter]);

  if (!isAuthorized) {
    return <Navigate to="/" replace />;
  }

  // REFRESH BOOKINGS AND CHATS
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        dispatch(getMyBookingsThunk()),
        dispatch(getMyChatsThunk()),
      ]);
    } finally {
      setTimeout(() => setIsRefreshing(false), 450);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes mbHeroSpring {
          0% {
            opacity: 0;
            transform: translateY(24px) scale(0.97);
          }
          75% {
            opacity: 1;
            transform: translateY(-3px) scale(1.003);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes mbCardReveal {
          from {
            opacity: 0;
            transform: translateY(22px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes mbOrbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes mbFloatSlow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }

        @keyframes mbBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .mb-shell {
          font-family: 'Sora', sans-serif;
          background: radial-gradient(circle at 12% 10%, #F0F5F3 0%, #FAF9F6 50%, #F5F2EA 100%);
          color: #141413;
        }

        .mb-dots {
          background-image: radial-gradient(rgba(13, 59, 56, 0.085) 1px, transparent 1px);
          background-size: 26px 26px;
        }

        .mb-hero-in {
          animation: mbHeroSpring 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .mb-stat-1 { opacity: 0; animation: mbCardReveal 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.1s forwards; }
        .mb-stat-2 { opacity: 0; animation: mbCardReveal 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.18s forwards; }
        .mb-stat-3 { opacity: 0; animation: mbCardReveal 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.26s forwards; }

        .mb-card-stagger {
          opacity: 0;
          animation: mbCardReveal 0.52s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .mb-orbit-cw {
          animation: mbOrbitSpin 24s linear infinite;
        }

        .mb-orbit-ccw {
          animation: mbOrbitSpin 16s linear infinite reverse;
        }

        .mb-float {
          animation: mbFloatSlow 3.4s ease-in-out infinite;
        }

        /* Luxury Pill CTA (Forest Teal -> Metallic Gold Sweep + Shimmer) */
        .mb-luxury-btn {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1.5px solid rgba(234, 179, 8, 0.55);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }

        .mb-luxury-btn::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }

        .mb-luxury-btn:hover::before {
          transform: translateX(0);
        }

        .mb-luxury-btn:hover {
          color: #141413;
          box-shadow: 0 18px 36px -10px rgba(217, 119, 6, 0.48);
        }

        .mb-luxury-btn::after {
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
          animation: mbBtnShine 3.2s infinite;
          z-index: 1;
          pointer-events: none;
        }

        .mb-luxury-btn > * {
          position: relative;
          z-index: 2;
        }
      `}</style>

      <div className="mb-shell relative min-h-screen overflow-x-hidden px-4 py-7 sm:px-6 lg:px-10">
        <div className="mb-dots pointer-events-none fixed inset-0 z-0" />

        <div className="relative z-10 mx-auto max-w-6xl">
          {/* TOP NAVIGATION BAR */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <button
              onClick={() => navigate(-1)}
              className="group inline-flex items-center gap-2 rounded-full border border-[#0D3B38]/18 bg-white/95 px-4 py-2 text-sm font-bold text-[#0D3B38] shadow-2xs transition-all duration-250 hover:-translate-x-1 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-white hover:shadow-md"
              title="Go Back"
            >
              <ArrowLeft
                size={17}
                strokeWidth={2.5}
                className="transition-transform duration-250 group-hover:-translate-x-0.5 group-hover:text-[#EAB308]"
              />
              Back
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading || isRefreshing}
              className="inline-flex items-center gap-2 rounded-full border border-[#0D3B38]/18 bg-white/95 px-4 py-2 text-xs font-extrabold text-[#0D3B38] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#FEF08A] disabled:opacity-60"
            >
              <RefreshCw
                size={14}
                className={
                  loading || isRefreshing ? "animate-spin text-[#D97706]" : ""
                }
              />
              {loading || isRefreshing ? "Syncing..." : "Refresh"}
            </button>
          </div>

          {/* DEEP FOREST TEAL HERO HEADER */}
          <div className="mb-hero-in relative mb-7 overflow-hidden rounded-[30px] border border-[#EAB308]/40 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] px-6 py-6 text-white shadow-[0_24px_60px_-16px_rgba(13,59,56,0.38)] sm:px-8 sm:py-7">
            <div
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(234, 179, 8, 0.28) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />
            <div className="mb-orbit-cw pointer-events-none absolute -bottom-24 -right-14 h-60 w-60 rounded-full border-2 border-dashed border-[#EAB308]/30" />
            <div className="mb-orbit-ccw pointer-events-none absolute -bottom-14 -right-4 h-40 w-40 rounded-full border border-white/15" />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#EAB308]/45 bg-[#EAB308]/14 px-3.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[1.6px] text-[#FEF08A] backdrop-blur-xs">
                  <Sparkles size={12} className="text-[#EAB308]" />
                  FixNear Service Hub
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  My Bookings
                </h1>

                <p className="mt-1 text-xs font-medium text-white/75 sm:text-sm">
                  Track live repair status, chat with mechanics, and manage your
                  reviews.
                </p>
              </div>

              <div className="flex items-center gap-2.5 rounded-full border border-[#EAB308]/45 bg-white/10 px-4 py-2 backdrop-blur-xs">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#10B981]" />
                </span>
                <span className="text-xs font-extrabold text-[#FEF08A]">
                  {stats.total}{" "}
                  {stats.total === 1 ? "Total Request" : "Total Requests"}
                </span>
              </div>
            </div>
          </div>

          {/* 3-CARD BOOKING SUMMARY */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {/* TOTAL BOOKINGS */}
            <div className="mb-stat-1 group flex items-center justify-between rounded-[26px] border border-[#0D3B38]/12 bg-white p-5 shadow-[0_14px_35px_-12px_rgba(13,59,56,0.08)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0D3B38]/35 hover:shadow-[0_20px_42px_-12px_rgba(13,59,56,0.16)]">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#71717A]">
                  Total Bookings
                </p>

                <h2 className="mt-1.5 text-3xl font-extrabold text-[#141413]">
                  {stats.total}
                </h2>

                <p className="mt-1 text-xs font-medium text-[#71717A]">
                  All repair requests
                </p>
              </div>

              <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-[#EAB308]/40 bg-[#0D3B38] text-[#EAB308] shadow-xs transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                <Layers size={24} />
              </div>
            </div>

            {/* ACTIVE REQUESTS */}
            <div className="mb-stat-2 group flex items-center justify-between rounded-[26px] border border-[#0D3B38]/12 bg-white p-5 shadow-[0_14px_35px_-12px_rgba(13,59,56,0.08)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#EAB308]/60 hover:shadow-[0_20px_42px_-12px_rgba(217,119,6,0.16)]">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#71717A]">
                  Active & Ongoing
                </p>

                <h2 className="mt-1.5 text-3xl font-extrabold text-[#D97706]">
                  {stats.active}
                </h2>

                <p className="mt-1 text-xs font-medium text-[#71717A]">
                  Pending or in progress
                </p>
              </div>

              <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-[#EAB308]/50 bg-[#FEFCE8] text-[#D97706] shadow-xs transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                <Clock size={24} />
              </div>
            </div>

            {/* COMPLETED */}
            <div className="mb-stat-3 group flex items-center justify-between rounded-[26px] border border-[#0D3B38]/12 bg-white p-5 shadow-[0_14px_35px_-12px_rgba(13,59,56,0.08)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#10B981]/45 hover:shadow-[0_20px_42px_-12px_rgba(16,185,129,0.16)]">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#71717A]">
                  Completed
                </p>

                <h2 className="mt-1.5 text-3xl font-extrabold text-[#059669]">
                  {stats.completed}
                </h2>

                <p className="mt-1 text-xs font-medium text-[#71717A]">
                  Successfully resolved
                </p>
              </div>

              <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-[#10B981]/30 bg-[#ECFDF5] text-[#059669] shadow-xs transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                <CheckCircle2 size={24} />
              </div>
            </div>
          </div>

          {/* SECTION HEADING & FILTER PILLS */}
          <div className="mb-6 flex flex-col justify-between gap-4 rounded-[28px] border border-[#0D3B38]/12 bg-white/95 p-4 shadow-[0_12px_30px_-12px_rgba(13,59,56,0.08)] backdrop-blur-xs sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-lg font-extrabold text-[#141413] sm:text-xl">
                Your Service Requests
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                Showing {filteredBookings.length} of {bookings.length}{" "}
                {bookings.length === 1 ? "booking" : "bookings"}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveFilter(tab.key)}
                    className={`rounded-full px-4 py-2 text-xs font-extrabold transition-all duration-250 ${
                      isActive
                        ? "border border-[#EAB308]/60 bg-[#0D3B38] text-[#FEF08A] shadow-[0_8px_18px_rgba(13,59,56,0.24)]"
                        : "border border-[#0D3B38]/15 bg-[#FAF9F6] text-[#3F3F46] hover:border-[#0D3B38] hover:bg-white hover:text-[#0D3B38]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-[28px] border border-[#0D3B38]/12 bg-white px-6 py-12 shadow-[0_16px_40px_-14px_rgba(13,59,56,0.1)]">
              <div className="relative flex h-16 w-16 items-center justify-center">
                <div className="h-16 w-16 animate-spin rounded-full border-4 border-[#0D3B38]/15 border-t-[#0D3B38]" />
                <ClipboardList size={22} className="absolute text-[#D97706]" />
              </div>

              <h3 className="mt-5 text-base font-extrabold text-[#141413]">
                Loading Your Bookings...
              </h3>

              <p className="mt-1 text-xs font-medium text-[#71717A]">
                Syncing latest repair requests & mechanic updates
              </p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="rounded-[28px] border border-red-200 bg-white p-8 shadow-[0_16px_40px_-14px_rgba(220,38,38,0.1)]">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-15 w-15 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
                  <AlertCircle size={30} />
                </div>

                <h3 className="mt-4 text-lg font-extrabold text-[#141413]">
                  Unable to Load Bookings
                </h3>

                <p className="mt-1.5 max-w-md text-sm font-medium text-red-600">
                  {error}
                </p>

                <button
                  onClick={handleRefresh}
                  disabled={loading}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#B91C1C] to-[#DC2626] px-6 py-3 text-sm font-extrabold text-white shadow-[0_12px_24px_rgba(220,38,38,0.28)] transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_30px_rgba(220,38,38,0.38)] disabled:opacity-60"
                >
                  <RotateCcw size={16} />
                  Try Again
                </button>
              </div>
            </div>
          )}

          {/* BOOKING CARDS WITH STAGGERED ENTRANCE */}
          {!loading && !error && filteredBookings.length > 0 && (
            <div className="grid grid-cols-1 gap-5">
              {filteredBookings.map((booking, index) => (
                <div
                  key={booking._id}
                  style={{ animationDelay: `${Math.min(index * 70, 560)}ms` }}
                  className="mb-card-stagger"
                >
                  <MyBookingCard booking={booking} />
                </div>
              ))}
            </div>
          )}

          {/* FILTERED EMPTY STATE (WHEN BOOKINGS EXIST BUT FILTER HAS 0) */}
          {!loading &&
            !error &&
            bookings.length > 0 &&
            filteredBookings.length === 0 && (
              <div className="rounded-[28px] border border-[#0D3B38]/12 bg-white px-6 py-12 text-center shadow-2xs">
                <p className="text-base font-extrabold text-[#141413]">
                  No bookings in this category
                </p>
                <p className="mt-1 text-xs font-medium text-[#71717A]">
                  Switch filters to view your other service requests.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveFilter("all")}
                  className="mt-4 rounded-full border border-[#EAB308]/50 bg-[#0D3B38] px-5 py-2 text-xs font-extrabold text-[#FEF08A] transition hover:bg-[#EAB308] hover:text-[#141413]"
                >
                  Show All Bookings
                </button>
              </div>
            )}

          {/* EMPTY STATE */}
          {!loading && !error && bookings.length === 0 && (
            <div className="overflow-hidden rounded-[30px] border border-[#0D3B38]/14 bg-white px-5 py-14 text-center shadow-[0_20px_50px_-15px_rgba(13,59,56,0.12)] sm:py-20">
              <div className="mb-float mx-auto flex h-24 w-24 items-center justify-center rounded-3xl border-2 border-[#EAB308]/50 bg-[#0D3B38] text-[#EAB308] shadow-lg">
                <ClipboardList size={40} />
              </div>

              <h2 className="mt-6 text-2xl font-extrabold text-[#141413]">
                No Bookings Found
              </h2>

              <p className="mx-auto mt-2.5 max-w-md text-sm font-medium leading-relaxed text-[#71717A] sm:text-base">
                You haven't booked any repair service yet. Find a trusted
                mechanic nearby and get your appliances fixed hassle-free.
              </p>

              <button
                onClick={() => navigate("/")}
                className="mb-luxury-btn group mt-7 inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm font-extrabold shadow-[0_14px_30px_-8px_rgba(13,59,56,0.42)] hover:-translate-y-1"
              >
                <Wrench
                  size={17}
                  className="transition-transform duration-300 group-hover:rotate-12"
                />
                <span>Explore Nearby Mechanics</span>
              </button>
            </div>
          )}

          {/* FOOTER NOTE */}
          {!loading && !error && bookings.length > 0 && (
            <div className="mt-8 rounded-2xl border border-[#0D3B38]/12 bg-white/95 p-4 text-center shadow-2xs">
              <p className="text-xs font-medium text-[#71717A] sm:text-sm">
                <span className="font-extrabold text-[#0D3B38]">
                  Need assistance?
                </span>{" "}
                Open any booking card to message your mechanic directly or track
                quote updates.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* REVIEW POPUPS */}
      {isAddReviewPopupOpen && <AddReviewPop />}
      {isEditReviewPopupOpen && <EditReviewPop />}
      {isDeleteReviewPopupOpen && <DeleteReviewPop />}
    </>
  );
};
