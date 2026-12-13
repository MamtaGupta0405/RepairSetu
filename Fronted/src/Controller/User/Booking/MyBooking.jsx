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
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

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

        .mb-btn-shine::before {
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
          animation: mbBtnShine 3.2s infinite;
        }
      `}</style>

      <div
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#eef6ff] via-white to-[#f0f7ff] px-4 py-7 sm:px-6 lg:px-10"
      >
        {/* Ambient Glow Orbs */}
        <div className="pointer-events-none fixed -left-24 -top-24 h-96 w-96 animate-pulse rounded-full bg-blue-400/15 blur-3xl" />
        <div className="pointer-events-none fixed -bottom-24 -right-24 h-96 w-96 animate-pulse rounded-full bg-sky-400/15 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-6xl">
          {/* TOP NAVIGATION BAR */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <button
              onClick={() => navigate(-1)}
              className="group inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-2xs transition-all duration-250 hover:-translate-x-1 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 hover:shadow-md"
              title="Go Back"
            >
              <ArrowLeft
                size={17}
                className="transition-transform duration-250 group-hover:-translate-x-1"
              />
              Back
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading || isRefreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-4 py-2 text-xs font-extrabold text-blue-700 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 disabled:opacity-60"
            >
              <RefreshCw
                size={15}
                className={loading || isRefreshing ? "animate-spin" : ""}
              />
              {loading || isRefreshing ? "Syncing..." : "Refresh"}
            </button>
          </div>

          {/* GRADIENT HERO HEADER */}
          <div className="mb-hero-in relative mb-7 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 px-6 py-6 text-white shadow-[0_20px_48px_rgba(37,99,235,0.22)] sm:px-8 sm:py-7">
            <div className="mb-orbit-cw pointer-events-none absolute -bottom-24 -right-14 h-60 w-60 rounded-full border-2 border-dashed border-white/25" />
            <div className="mb-orbit-ccw pointer-events-none absolute -bottom-14 -right-4 h-40 w-40 rounded-full border border-white/25" />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-blue-50 backdrop-blur-xs">
                  <Sparkles size={12} />
                  FixNear Service Hub
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  My Bookings
                </h1>

                <p className="mt-1 text-xs font-medium text-blue-100 sm:text-sm">
                  Track live repair status, chat with mechanics, and manage your
                  reviews.
                </p>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl border border-white/25 bg-white/15 px-4 py-2.5 backdrop-blur-xs">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </span>
                <span className="text-xs font-extrabold text-white">
                  {stats.total}{" "}
                  {stats.total === 1 ? "Total Request" : "Total Requests"}
                </span>
              </div>
            </div>
          </div>

          {/* 3-CARD BOOKING SUMMARY */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {/* TOTAL BOOKINGS */}
            <div className="mb-stat-1 group flex items-center justify-between rounded-3xl border border-blue-100/90 bg-white p-5 shadow-[0_10px_28px_rgba(37,99,235,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-300 hover:shadow-[0_18px_36px_rgba(37,99,235,0.12)]">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Total Bookings
                </p>

                <h2 className="mt-1.5 text-3xl font-extrabold text-slate-900">
                  {stats.total}
                </h2>

                <p className="mt-1 text-xs font-medium text-slate-500">
                  All repair requests
                </p>
              </div>

              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-sky-100 text-blue-600 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                <Layers size={25} />
              </div>
            </div>

            {/* ACTIVE REQUESTS */}
            <div className="mb-stat-2 group flex items-center justify-between rounded-3xl border border-sky-100/90 bg-white p-5 shadow-[0_10px_28px_rgba(37,99,235,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-sky-300 hover:shadow-[0_18px_36px_rgba(14,165,233,0.12)]">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Active & Ongoing
                </p>

                <h2 className="mt-1.5 text-3xl font-extrabold text-blue-600">
                  {stats.active}
                </h2>

                <p className="mt-1 text-xs font-medium text-slate-500">
                  Pending or in progress
                </p>
              </div>

              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-50 to-blue-100 text-sky-600 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                <Clock size={25} />
              </div>
            </div>

            {/* COMPLETED */}
            <div className="mb-stat-3 group flex items-center justify-between rounded-3xl border border-emerald-100/90 bg-white p-5 shadow-[0_10px_28px_rgba(37,99,235,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-300 hover:shadow-[0_18px_36px_rgba(16,185,129,0.12)]">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Completed
                </p>

                <h2 className="mt-1.5 text-3xl font-extrabold text-emerald-600">
                  {stats.completed}
                </h2>

                <p className="mt-1 text-xs font-medium text-slate-500">
                  Successfully resolved
                </p>
              </div>

              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-100 text-emerald-600 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                <CheckCircle2 size={25} />
              </div>
            </div>
          </div>

          {/* SECTION HEADING & FILTER PILLS */}
          <div className="mb-6 flex flex-col justify-between gap-4 rounded-3xl border border-blue-100/80 bg-white/90 p-4 shadow-2xs backdrop-blur-xs sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                Your Service Requests
              </h2>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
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
                        ? "bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-[0_8px_18px_rgba(37,99,235,0.28)]"
                        : "border border-slate-200 bg-slate-50/80 text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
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
            <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-blue-100 bg-white px-6 py-12 shadow-[0_14px_34px_rgba(37,99,235,0.06)]">
              <div className="relative flex h-16 w-16 items-center justify-center">
                <div className="h-16 w-16 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                <ClipboardList size={24} className="absolute text-blue-600" />
              </div>

              <h3 className="mt-5 text-base font-extrabold text-slate-900">
                Loading Your Bookings...
              </h3>

              <p className="mt-1 text-xs font-medium text-slate-500">
                Syncing latest repair requests & mechanic updates
              </p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="rounded-3xl border border-red-200 bg-white p-8 shadow-[0_14px_34px_rgba(220,38,38,0.06)]">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-15 w-15 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
                  <AlertCircle size={30} />
                </div>

                <h3 className="mt-4 text-lg font-extrabold text-slate-900">
                  Unable to Load Bookings
                </h3>

                <p className="mt-1.5 max-w-md text-sm font-medium text-red-500">
                  {error}
                </p>

                <button
                  onClick={handleRefresh}
                  disabled={loading}
                  className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-rose-500 px-6 py-3 text-sm font-extrabold text-white shadow-[0_10px_22px_rgba(220,38,38,0.28)] transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(220,38,38,0.38)] disabled:opacity-60"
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
              <div className="rounded-3xl border border-blue-100 bg-white px-6 py-12 text-center shadow-2xs">
                <p className="text-base font-extrabold text-slate-800">
                  No bookings in this category
                </p>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  Switch filters to view your other service requests.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveFilter("all")}
                  className="mt-4 rounded-xl bg-blue-50 px-4 py-2 text-xs font-extrabold text-blue-700 transition hover:bg-blue-100"
                >
                  Show All Bookings
                </button>
              </div>
            )}

          {/* EMPTY STATE */}
          {!loading && !error && bookings.length === 0 && (
            <div className="overflow-hidden rounded-3xl border border-blue-100 bg-white px-5 py-14 text-center shadow-[0_16px_40px_rgba(37,99,235,0.06)] sm:py-20">
              <div className="mb-float mx-auto flex h-24 w-24 items-center justify-center rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 to-sky-100 text-blue-600 shadow-xs">
                <ClipboardList size={42} />
              </div>

              <h2 className="mt-6 text-2xl font-extrabold text-slate-900">
                No Bookings Found
              </h2>

              <p className="mx-auto mt-2.5 max-w-md text-sm font-medium leading-relaxed text-slate-500 sm:text-base">
                You haven't booked any repair service yet. Find a trusted
                mechanic nearby and get your appliances fixed hassle-free.
              </p>

              <button
                onClick={() => navigate("/")}
                className="mb-btn-shine group relative mt-7 inline-flex items-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-7 py-3.5 text-sm font-extrabold text-white shadow-[0_12px_26px_rgba(37,99,235,0.32)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(37,99,235,0.42)]"
              >
                <Wrench
                  size={17}
                  className="transition-transform duration-300 group-hover:rotate-12"
                />
                Explore Nearby Mechanics
              </button>
            </div>
          )}

          {/* FOOTER NOTE */}
          {!loading && !error && bookings.length > 0 && (
            <div className="mt-8 rounded-2xl border border-blue-100/80 bg-white/90 p-4 text-center shadow-2xs">
              <p className="text-xs font-medium text-slate-500 sm:text-sm">
                <span className="font-extrabold text-blue-600">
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
