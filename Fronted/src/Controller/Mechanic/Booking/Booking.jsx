import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  ClipboardList,
  ArrowRight,
  CalendarCheck,
  Clock,
  Sparkles,
  RefreshCw,
  Wrench,
  ArrowLeft,
  UserRound,
  LayoutDashboard,
  CheckCircle2,
  TrendingUp,
  ChevronRight,
  Inbox,
  X,
  User,
  Search,
  BadgeCheck,
} from "lucide-react";

import { BookingCard } from "./BookingCard";
import { RejectPopup } from "./RejectPopup";

import { getIncomingBookingsThunk } from "../../../Store/Booking/MechanicBooking/MechanicBookingApi";
import { getMyChatsThunk } from "../../../Store/Chat/ChatApi";
import { applyChatUnreadUpdate } from "../../../Store/Chat/ChatSlice";
import socket from "../../../Socket/socket";

export const Booking = () => {
  const {
    incomingBookings = [],
    isRejectBookingPopupOpen,
    loading,
  } = useSelector((state) => state.mechanicBookingReducer);

  const { user } = useSelector((state) => state.userReducer);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // FETCH INCOMING BOOKINGS AND CHATS
  useEffect(() => {
    dispatch(getIncomingBookingsThunk());
    dispatch(getMyChatsThunk());
  }, [dispatch]);

  // REAL-TIME UNREAD MESSAGE UPDATE
  useEffect(() => {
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
  }, [dispatch]);

  // ESCAPE KEY FOR SIDEBAR
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isProfileMenuOpen) {
        setIsProfileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isProfileMenuOpen]);

  // REFRESH BOOKINGS AND UNREAD MESSAGE COUNTS
  const handleRefresh = () => {
    dispatch(getIncomingBookingsThunk());
    dispatch(getMyChatsThunk());
  };

  // SIDEBAR NAVIGATION
  const handleMenuNavigate = (path) => {
    setIsProfileMenuOpen(false);
    navigate(path);
  };

  const pendingCount = incomingBookings.filter(
    (booking) => booking.status === "pending",
  ).length;

  const acceptedCount = incomingBookings.filter(
    (booking) => booking.status === "accepted",
  ).length;

  // FILTERED BOOKINGS BY STATUS & SEARCH
  const filteredBookings = useMemo(() => {
    return incomingBookings.filter((booking) => {
      const matchesStatus =
        statusFilter === "all" || booking.status === statusFilter;

      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesStatus;

      const customerName = booking?.user?.name?.toLowerCase() || "";
      const serviceName =
        booking?.service?.toLowerCase() ||
        booking?.serviceType?.toLowerCase() ||
        booking?.problemDescription?.toLowerCase() ||
        "";

      return (
        matchesStatus && (customerName.includes(q) || serviceName.includes(q))
      );
    });
  }, [incomingBookings, statusFilter, searchQuery]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        @keyframes bkBorderFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @keyframes bkBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        @keyframes bkWaveUp {
          0% {
            opacity: 0;
            transform: translateY(20px) scale(0.985);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes bkOrbFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-9px) scale(1.04); }
        }

        .bk-gradient-line {
          background-size: 200% 200%;
          animation: bkBorderFlow 7s ease infinite;
        }

        .bk-shine::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.48),
            transparent
          );
          animation: bkBtnShine 3.2s infinite;
        }

        .bk-orb {
          animation: bkOrbFloat 6s ease-in-out infinite;
        }

        .bk-anim-1 { opacity: 0; animation: bkWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.05s forwards; }
        .bk-anim-2 { opacity: 0; animation: bkWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.14s forwards; }
        .bk-anim-3 { opacity: 0; animation: bkWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.22s forwards; }
        .bk-anim-4 { opacity: 0; animation: bkWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.3s forwards; }
        .bk-card-in { opacity: 0; animation: bkWaveUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      `}</style>

      <div
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#eef4fc] via-[#f8fafd] to-[#eef5ff] text-slate-800"
      >
        {/* Ambient Background Glow Orbs */}
        <div className="bk-orb pointer-events-none fixed -left-24 top-28 h-80 w-80 rounded-full bg-blue-300/20 blur-3xl" />
        <div
          className="bk-orb pointer-events-none fixed -bottom-24 -right-24 h-80 w-80 rounded-full bg-sky-300/20 blur-3xl"
          style={{ animationDelay: "2s" }}
        />

        {/* =====================================
            STICKY NAVBAR
        ====================================== */}
        <nav className="sticky top-0 z-40 border-b border-blue-100/90 bg-white/90 shadow-[0_8px_30px_rgba(37,99,235,0.06)] backdrop-blur-xl">
          <div className="bk-gradient-line h-[2.5px] w-full bg-gradient-to-r from-blue-600 via-sky-400 to-indigo-600" />

          <div className="mx-auto flex max-w-[1450px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
            {/* LOGO */}
            <button
              type="button"
              onClick={() => navigate("/")}
              className="group flex items-center gap-3 text-left"
            >
              <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-blue-500 to-sky-400 text-white shadow-[0_8px_20px_rgba(37,99,235,0.28)] transition-all duration-300 group-hover:scale-105 group-hover:rotate-12">
                <Wrench
                  size={20}
                  strokeWidth={2.4}
                  className="transition-transform duration-500 group-hover:-rotate-45"
                />
                <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-white bg-emerald-400" />
                </span>
              </div>

              <div>
                <div className="flex items-baseline">
                  <span className="text-xl font-extrabold tracking-tight text-slate-900">
                    Fix
                  </span>
                  <span className="bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-xl font-extrabold tracking-tight text-transparent">
                    Near
                  </span>
                </div>

                <p className="text-[9px] font-extrabold uppercase tracking-[2px] text-blue-600/80">
                  Mechanic Portal
                </p>
              </div>
            </button>

            {/* DESKTOP NAVIGATION */}
            <div className="hidden items-center gap-1 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-1.5 md:flex">
              <button
                type="button"
                onClick={() => navigate("/mechanic/dashboard")}
                className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-slate-600 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-blue-600 hover:shadow-2xs"
              >
                <LayoutDashboard size={16} />
                Dashboard
              </button>

              <button
                type="button"
                onClick={() => navigate("/mechanic/Booking")}
                className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-extrabold text-blue-600 shadow-[0_4px_14px_rgba(37,99,235,0.12)]"
              >
                <ClipboardList size={16} />
                Bookings
                {pendingCount > 0 && (
                  <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                    {pendingCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate("/mechanic/my-bookings")}
                className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-slate-600 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-blue-600 hover:shadow-2xs"
              >
                <CalendarCheck size={16} />
                My Bookings
              </button>
            </div>

            {/* RIGHT ACTIONS */}
            <div className="flex items-center gap-3">
              <div className="hidden h-7 w-px bg-slate-200 sm:block" />

              {/* PROFILE TRIGGER PILL */}
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen(true)}
                className="group flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-white p-1 pr-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/50 active:scale-95"
                title="Open Menu"
              >
                <div className="relative h-9 w-9 overflow-hidden rounded-full bg-gradient-to-br from-blue-600 to-sky-500 text-white">
                  {user?.profilePhoto ? (
                    <img
                      src={user.profilePhoto}
                      alt={user?.name || "User"}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <UserRound size={18} />
                    </div>
                  )}
                </div>

                <span className="hidden max-w-[110px] truncate text-xs font-extrabold text-slate-800 group-hover:text-blue-700 sm:inline">
                  {user?.name || "Menu"}
                </span>

                <ChevronRight
                  size={15}
                  className="text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-blue-600"
                />
              </button>
            </div>
          </div>
        </nav>

        {/* =====================================
            PROFILE SIDEBAR OVERLAY
        ====================================== */}
        <div
          onClick={() => setIsProfileMenuOpen(false)}
          className={`fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs transition-opacity duration-300 ${
            isProfileMenuOpen ? "visible opacity-100" : "invisible opacity-0"
          }`}
        />

        {/* =====================================
            SLIDE-OVER SIDEBAR DRAWER
        ====================================== */}
        <aside
          className={`fixed right-0 top-0 z-[60] flex h-full w-[330px] max-w-[86%] flex-col border-l border-slate-200/80 bg-white shadow-2xl transition-transform duration-300 ease-out ${
            isProfileMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Top Accent Bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-500" />

          {/* SIDEBAR HEADER */}
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-sm">
                <Wrench size={19} />
              </div>

              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Fix<span className="text-blue-600">Near</span>
                </h2>
                <p className="text-[10px] font-extrabold uppercase tracking-[1.5px] text-slate-400">
                  Mechanic Portal
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsProfileMenuOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-all duration-200 hover:rotate-90 hover:bg-blue-50 hover:text-blue-600"
            >
              <X size={18} />
            </button>
          </div>

          {/* USER IDENTITY SUMMARY */}
          {user && (
            <div className="border-b border-slate-100 bg-gradient-to-r from-blue-50/70 via-sky-50/40 to-white px-5 py-4">
              <div className="flex items-center gap-3">
                {user.profilePhoto ? (
                  <img
                    src={user.profilePhoto}
                    alt={user.name}
                    className="h-11 w-11 rounded-2xl object-cover ring-2 ring-blue-100"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-base font-extrabold text-white">
                    {user.name?.charAt(0)?.toUpperCase() || "M"}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-slate-900">
                    {user.name}
                  </p>
                  <p className="truncate text-xs font-medium text-slate-500">
                    {user.email}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SIDEBAR MENU */}
          <div className="flex-1 space-y-1.5 overflow-y-auto p-4">
            <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[1.5px] text-slate-400">
              Navigation
            </p>

            <button
              type="button"
              onClick={() => handleMenuNavigate("/mechanic/dashboard")}
              className="group flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold text-slate-600 transition-all duration-200 hover:translate-x-1 hover:bg-blue-50/80 hover:text-blue-700"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                <LayoutDashboard size={18} />
              </span>
              Dashboard
              <ChevronRight
                size={16}
                className="ml-auto text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600"
              />
            </button>

            <button
              type="button"
              onClick={() => handleMenuNavigate("/mechanic/Booking")}
              className="flex w-full items-center gap-3 rounded-2xl border border-blue-200/80 bg-blue-50/90 px-3.5 py-3 text-sm font-extrabold text-blue-700 shadow-2xs"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-xs">
                <ClipboardList size={18} />
              </span>
              Incoming Requests
              <ChevronRight size={16} className="ml-auto text-blue-600" />
            </button>

            <button
              type="button"
              onClick={() => handleMenuNavigate("/mechanic/my-bookings")}
              className="group flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold text-slate-600 transition-all duration-200 hover:translate-x-1 hover:bg-blue-50/80 hover:text-blue-700"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-colors group-hover:bg-sky-500 group-hover:text-white">
                <CalendarCheck size={18} />
              </span>
              My Bookings
              <ChevronRight
                size={16}
                className="ml-auto text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600"
              />
            </button>

            <div className="my-4 border-t border-slate-100" />

            <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[1.5px] text-slate-400">
              Account
            </p>

            <button
              type="button"
              onClick={() => handleMenuNavigate("/profile")}
              className="group flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold text-slate-600 transition-all duration-200 hover:translate-x-1 hover:bg-blue-50/80 hover:text-blue-700"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                <User size={18} />
              </span>
              My Profile
              <ChevronRight
                size={16}
                className="ml-auto text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600"
              />
            </button>
          </div>

          {/* SIDEBAR FOOTER */}
          <div className="border-t border-slate-100 p-4">
            <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/90 via-sky-50/60 to-white p-4">
              <div className="flex items-center gap-2">
                <BadgeCheck size={16} className="text-blue-600" />
                <p className="text-sm font-extrabold text-slate-900">
                  FixNear Mechanic
                </p>
              </div>

              <p className="mt-1.5 text-xs font-medium leading-5 text-slate-500">
                Manage your repair business and customer bookings seamlessly.
              </p>
            </div>
          </div>
        </aside>

        {/* =====================================
            MAIN CONTENT
        ====================================== */}
        <main className="relative z-10 mx-auto max-w-[1450px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {/* BACK BUTTON */}
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="group mb-5 inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 shadow-2xs transition-all duration-200 hover:-translate-x-1 hover:border-blue-300 hover:text-blue-600 active:scale-95 sm:text-sm"
          >
            <ArrowLeft
              size={16}
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            Go Back
          </button>

          {/* =====================================
              HERO WORKSPACE BANNER
          ====================================== */}
          <section className="bk-anim-1 relative mb-8 overflow-hidden rounded-3xl border border-blue-200/60 bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 shadow-[0_20px_50px_rgba(37,99,235,0.22)]">
            <div className="pointer-events-none absolute -right-12 -top-20 h-60 w-60 rounded-full border-[32px] border-white/[0.08]" />
            <div className="pointer-events-none absolute -bottom-20 right-[30%] h-48 w-48 rounded-full bg-sky-300/20 blur-2xl" />

            <div className="relative z-10 flex flex-col justify-between gap-6 px-6 py-7 sm:flex-row sm:items-center sm:px-8 sm:py-8">
              <div className="min-w-0">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 backdrop-blur-xs">
                  <Sparkles
                    size={13}
                    className="animate-spin text-sky-200"
                    style={{ animationDuration: "6s" }}
                  />
                  <span className="text-[10px] font-extrabold uppercase tracking-[1.6px] text-white">
                    Mechanic Workspace
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-[32px]">
                  Manage Your{" "}
                  <span className="text-sky-200">Bookings & Requests</span>
                </h1>

                <p className="mt-2 max-w-xl text-xs font-medium leading-6 text-blue-50 sm:text-sm">
                  Review incoming repair requests in real time, respond fast,
                  and keep your workshop schedule running smoothly.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3.5 py-1.5 backdrop-blur-xs">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    <span className="text-xs font-bold text-white">
                      Workspace Live
                    </span>
                  </div>

                  <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3.5 py-1.5 backdrop-blur-xs">
                    <ClipboardList size={13} className="text-sky-200" />
                    <span className="text-xs font-bold text-white">
                      {incomingBookings.length} Total Requests
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                <button
                  type="button"
                  onClick={() => navigate("/mechanic/my-bookings")}
                  className="bk-shine group relative flex h-12 w-full items-center justify-between gap-5 overflow-hidden rounded-2xl bg-white px-5 text-sm font-extrabold text-blue-700 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-95 sm:w-auto"
                >
                  <span className="flex items-center gap-2.5">
                    <CalendarCheck size={17} />
                    My Bookings
                  </span>

                  <ArrowRight
                    size={16}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </button>

                <p className="text-[11px] font-semibold text-blue-100">
                  View accepted & ongoing jobs
                </p>
              </div>
            </div>
          </section>

          {/* =====================================
              STATS OVERVIEW
          ====================================== */}
          <section className="bk-anim-2 mb-10">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                  Booking Overview
                </h2>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  Real-time breakdown of your incoming customer requests
                </p>
              </div>

              <div className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-white px-3.5 py-1.5 text-xs font-bold text-emerald-700 shadow-2xs sm:flex">
                <TrendingUp size={14} className="text-emerald-500" />
                Live Sync
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {/* TOTAL */}
              <div
                onClick={() => setStatusFilter("all")}
                className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white p-5.5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-250 hover:-translate-y-1 hover:shadow-lg ${
                  statusFilter === "all"
                    ? "border-blue-400 ring-4 ring-blue-500/10"
                    : "border-slate-200/80 hover:border-blue-300"
                }`}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-blue-50 transition-transform duration-300 group-hover:scale-125" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Total Requests
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                      {incomingBookings.length}
                    </h3>

                    <p className="mt-2 text-xs font-semibold text-blue-600">
                      All incoming bookings
                    </p>
                  </div>

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition-all duration-250 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white">
                    <ClipboardList size={24} />
                  </div>
                </div>
              </div>

              {/* PENDING */}
              <div
                onClick={() => setStatusFilter("pending")}
                className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white p-5.5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-250 hover:-translate-y-1 hover:shadow-lg ${
                  statusFilter === "pending"
                    ? "border-amber-400 ring-4 ring-amber-500/10"
                    : "border-slate-200/80 hover:border-amber-300"
                }`}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-amber-50 transition-transform duration-300 group-hover:scale-125" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Pending Requests
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                      {pendingCount}
                    </h3>

                    <p className="mt-2 text-xs font-semibold text-amber-600">
                      Awaiting your action
                    </p>
                  </div>

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 transition-all duration-250 group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-white">
                    <Clock size={24} />
                  </div>
                </div>
              </div>

              {/* ACCEPTED */}
              <div
                onClick={() => setStatusFilter("accepted")}
                className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white p-5.5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-250 hover:-translate-y-1 hover:shadow-lg sm:col-span-2 xl:col-span-1 ${
                  statusFilter === "accepted"
                    ? "border-emerald-400 ring-4 ring-emerald-500/10"
                    : "border-slate-200/80 hover:border-emerald-300"
                }`}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-50 transition-transform duration-300 group-hover:scale-125" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Accepted Requests
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                      {acceptedCount}
                    </h3>

                    <p className="mt-2 text-xs font-semibold text-emerald-600">
                      Confirmed & scheduled
                    </p>
                  </div>

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition-all duration-250 group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-white">
                    <CheckCircle2 size={24} />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =====================================
              BOOKING LIST HEADER + FILTER BAR
          ====================================== */}
          <section className="bk-anim-3 mb-6 rounded-3xl border border-slate-200/80 bg-white p-4.5 shadow-2xs sm:p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              {/* Left Title */}
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-sm">
                  <Inbox size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                    Incoming Requests
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    Review customer details and accept or decline bookings
                  </p>
                </div>
              </div>

              {/* Right Controls: Search + Filter Pills + Refresh */}
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Search Input */}
                <div className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 transition-all focus-within:border-blue-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 sm:w-56 sm:flex-initial">
                  <Search size={15} className="shrink-0 text-blue-600" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter customer or service..."
                    className="w-full bg-transparent text-xs font-semibold text-slate-800 outline-none placeholder:text-slate-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="text-slate-400 hover:text-blue-600"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Status Filter Pills */}
                <div className="flex items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50 p-1">
                  {[
                    { id: "all", label: "All", count: incomingBookings.length },
                    { id: "pending", label: "Pending", count: pendingCount },
                    { id: "accepted", label: "Accepted", count: acceptedCount },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition-all ${
                        statusFilter === tab.id
                          ? "bg-white text-blue-600 shadow-2xs"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                          statusFilter === tab.id
                            ? "bg-blue-50 text-blue-700"
                            : "bg-slate-200/70 text-slate-600"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Refresh Button */}
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={loading}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-4 text-xs font-extrabold text-blue-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-600 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw
                    size={15}
                    className={loading ? "animate-spin" : ""}
                  />
                  <span>Refresh</span>
                </button>
              </div>
            </div>
          </section>

          {/* =====================================
              BOOKING CARDS GRID
          ====================================== */}
          <section className="bk-anim-4 grid grid-cols-1 gap-5 xl:grid-cols-2">
            {loading ? (
              <div className="col-span-full flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white shadow-sm">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50">
                  <RefreshCw size={27} className="animate-spin text-blue-600" />
                </div>

                <h3 className="mt-5 text-base font-extrabold text-slate-900">
                  Fetching your bookings
                </h3>

                <p className="mt-1.5 text-sm font-medium text-slate-500">
                  Please wait while we load your incoming requests...
                </p>
              </div>
            ) : filteredBookings.length > 0 ? (
              filteredBookings.map((booking, idx) => (
                <div
                  key={booking._id}
                  style={{ animationDelay: `${idx * 55}ms` }}
                  className="bk-card-in"
                >
                  <BookingCard booking={booking} />
                </div>
              ))
            ) : (
              <div className="relative col-span-full overflow-hidden rounded-3xl border border-dashed border-blue-200 bg-white px-5 py-16 text-center shadow-sm">
                <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-blue-50 blur-3xl" />

                <div className="relative z-10 mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-50 to-sky-100 text-blue-600 shadow-xs">
                  <ClipboardList size={34} />
                </div>

                <h3 className="relative z-10 mt-6 text-xl font-extrabold tracking-tight text-slate-900">
                  {statusFilter !== "all" || searchQuery
                    ? "No Matching Requests"
                    : "No Incoming Requests"}
                </h3>

                <p className="relative z-10 mx-auto mt-2 max-w-md text-sm font-medium leading-7 text-slate-500">
                  {statusFilter !== "all" || searchQuery
                    ? "Try clearing your filter or search query to see all requests."
                    : "You are all caught up! When customers send new repair requests, they will appear here."}
                </p>

                <div className="relative z-10 mt-7 flex flex-wrap items-center justify-center gap-3">
                  {(statusFilter !== "all" || searchQuery) && (
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter("all");
                        setSearchQuery("");
                      }}
                      className="inline-flex h-11 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-50"
                    >
                      Reset Filters
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={loading}
                    className="bk-shine relative inline-flex h-11 items-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(37,99,235,0.25)] transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-50"
                  >
                    <RefreshCw size={16} />
                    Check Again
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* =====================================
              WORKSPACE FOOTER
          ====================================== */}
          <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 py-6 text-center sm:flex-row sm:text-left">
            <p className="text-xs font-semibold text-slate-500">
              © {new Date().getFullYear()}{" "}
              <span className="font-extrabold text-blue-600">FixNear</span>.
              Mechanic Workspace.
            </p>

            <button
              type="button"
              onClick={() => navigate("/mechanic/dashboard")}
              className="group inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-600 transition hover:text-blue-600"
            >
              Back to Dashboard
              <ChevronRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </button>
          </footer>
        </main>

        {/* REJECT POPUP */}
        {isRejectBookingPopupOpen && <RejectPopup />}
      </div>
    </>
  );
};
