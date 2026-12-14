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
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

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
            rgba(255, 255, 255, 0.55),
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
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#F1F6F4] via-[#FAF9F6] to-[#F5F1E8] text-[#141413]"
      >
        {/* Ambient Teal & Gold Glow Orbs */}
        <div className="bk-orb pointer-events-none fixed -left-24 top-28 h-80 w-80 rounded-full bg-[#0D3B38]/[0.07] blur-3xl" />
        <div
          className="bk-orb pointer-events-none fixed -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#EAB308]/[0.11] blur-3xl"
          style={{ animationDelay: "2s" }}
        />

        {/* =====================================
            STICKY NAVBAR
        ====================================== */}
        <nav className="sticky top-0 z-40 border-b border-[#E2DFD7] bg-[#FAF9F6]/90 shadow-[0_8px_30px_rgba(13,59,56,0.06)] backdrop-blur-xl">
          <div className="bk-gradient-line h-[3px] w-full bg-gradient-to-r from-[#0D3B38] via-[#EAB308] to-[#134E4A]" />

          <div className="mx-auto flex max-w-[1450px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
            {/* LOGO */}
            <button
              type="button"
              onClick={() => navigate("/")}
              className="group flex items-center gap-3 text-left"
            >
              <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308] border border-[#EAB308]/45 shadow-[0_8px_20px_rgba(13,59,56,0.22)] transition-all duration-300 group-hover:scale-105 group-hover:rotate-12">
                <Wrench
                  size={20}
                  strokeWidth={2.3}
                  className="transition-transform duration-500 group-hover:-rotate-45"
                />
                <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-[#0D3B38] bg-emerald-400" />
                </span>
              </div>

              <div>
                <div className="flex items-baseline">
                  <span className="text-xl font-extrabold tracking-tight text-[#141413]">
                    Fix
                  </span>
                  <span className="text-xl font-extrabold tracking-tight text-[#0D3B38]">
                    Near
                  </span>
                  <span className="text-xl font-extrabold text-[#EAB308]">
                    .
                  </span>
                </div>

                <p className="text-[9px] font-extrabold uppercase tracking-[2px] text-[#D97706]">
                  Mechanic Portal
                </p>
              </div>
            </button>

            {/* DESKTOP NAVIGATION */}
            <div className="hidden items-center gap-1 rounded-2xl border border-[#E2DFD7] bg-white/80 p-1.5 shadow-2xs md:flex">
              <button
                type="button"
                onClick={() => navigate("/mechanic/dashboard")}
                className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-[#3F3F46] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FAF9F6] hover:text-[#0D3B38]"
              >
                <LayoutDashboard size={16} />
                Dashboard
              </button>

              <button
                type="button"
                onClick={() => navigate("/mechanic/Booking")}
                className="flex items-center gap-2 rounded-xl bg-[#0D3B38] px-4 py-2 text-sm font-extrabold text-white shadow-[0_6px_16px_rgba(13,59,56,0.22)]"
              >
                <ClipboardList size={16} className="text-[#EAB308]" />
                Bookings
                {pendingCount > 0 && (
                  <span className="rounded-full bg-[#EAB308] px-2 py-0.5 text-[10px] font-extrabold text-[#141413]">
                    {pendingCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate("/mechanic/my-bookings")}
                className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-[#3F3F46] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FAF9F6] hover:text-[#0D3B38]"
              >
                <CalendarCheck size={16} />
                My Bookings
              </button>
            </div>

            {/* RIGHT ACTIONS */}
            <div className="flex items-center gap-3">
              <div className="hidden h-7 w-px bg-[#E2DFD7] sm:block" />

              {/* PROFILE TRIGGER PILL */}
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen(true)}
                className="group flex items-center gap-2.5 rounded-full border border-[#E2DFD7] bg-white p-1 pr-3.5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38]/40 hover:bg-[#F1F6F4] active:scale-95"
                title="Open Menu"
              >
                <div className="relative h-9 w-9 overflow-hidden rounded-full bg-gradient-to-br from-[#0D3B38] to-[#134E4A] text-[#EAB308] ring-1 ring-[#EAB308]/40">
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

                <span className="hidden max-w-[110px] truncate text-xs font-extrabold text-[#141413] group-hover:text-[#0D3B38] sm:inline">
                  {user?.name || "Menu"}
                </span>

                <ChevronRight
                  size={15}
                  className="text-[#71717A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#0D3B38]"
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
          className={`fixed inset-0 z-50 bg-[#072422]/50 backdrop-blur-xs transition-opacity duration-300 ${
            isProfileMenuOpen ? "visible opacity-100" : "invisible opacity-0"
          }`}
        />

        {/* =====================================
            SLIDE-OVER SIDEBAR DRAWER
        ====================================== */}
        <aside
          className={`fixed right-0 top-0 z-[60] flex h-full w-[330px] max-w-[86%] flex-col border-l border-[#E2DFD7] bg-[#FAF9F6] shadow-2xl transition-transform duration-300 ease-out ${
            isProfileMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Top Accent Bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#0D3B38] via-[#EAB308] to-[#134E4A]" />

          {/* SIDEBAR HEADER */}
          <div className="flex items-center justify-between border-b border-[#E2DFD7] bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308] border border-[#EAB308]/40 shadow-sm">
                <Wrench size={19} />
              </div>

              <div>
                <h2 className="text-lg font-extrabold text-[#141413]">
                  Fix<span className="text-[#0D3B38]">Near</span>
                  <span className="text-[#EAB308]">.</span>
                </h2>
                <p className="text-[10px] font-extrabold uppercase tracking-[1.5px] text-[#D97706]">
                  Mechanic Portal
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsProfileMenuOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF9F6] border border-[#E2DFD7] text-[#3F3F46] transition-all duration-200 hover:rotate-90 hover:bg-[#0D3B38] hover:text-[#EAB308]"
            >
              <X size={18} />
            </button>
          </div>

          {/* USER IDENTITY SUMMARY */}
          {user && (
            <div className="border-b border-[#E2DFD7] bg-gradient-to-r from-[#0D3B38]/[0.06] via-[#FAF9F6] to-white px-5 py-4">
              <div className="flex items-center gap-3">
                {user.profilePhoto ? (
                  <img
                    src={user.profilePhoto}
                    alt={user.name}
                    className="h-11 w-11 rounded-2xl object-cover ring-2 ring-[#EAB308]/60"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0D3B38] text-base font-extrabold text-[#EAB308]">
                    {user.name?.charAt(0)?.toUpperCase() || "M"}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-[#141413]">
                    {user.name}
                  </p>
                  <p className="truncate text-xs font-medium text-[#71717A]">
                    {user.email}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SIDEBAR MENU */}
          <div className="flex-1 space-y-1.5 overflow-y-auto p-4">
            <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[1.5px] text-[#71717A]">
              Navigation
            </p>

            <button
              type="button"
              onClick={() => handleMenuNavigate("/mechanic/dashboard")}
              className="group flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold text-[#3F3F46] transition-all duration-200 hover:translate-x-1 hover:bg-white hover:text-[#0D3B38]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#E2DFD7] text-[#3F3F46] transition-colors group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]">
                <LayoutDashboard size={18} />
              </span>
              Dashboard
              <ChevronRight
                size={16}
                className="ml-auto text-[#A1A1AA] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0D3B38]"
              />
            </button>

            <button
              type="button"
              onClick={() => handleMenuNavigate("/mechanic/Booking")}
              className="flex w-full items-center gap-3 rounded-2xl border border-[#0D3B38]/20 bg-[#0D3B38] px-3.5 py-3 text-sm font-extrabold text-white shadow-sm"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAB308] text-[#141413] shadow-xs">
                <ClipboardList size={18} />
              </span>
              Incoming Requests
              <ChevronRight size={16} className="ml-auto text-[#EAB308]" />
            </button>

            <button
              type="button"
              onClick={() => handleMenuNavigate("/mechanic/my-bookings")}
              className="group flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold text-[#3F3F46] transition-all duration-200 hover:translate-x-1 hover:bg-white hover:text-[#0D3B38]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#E2DFD7] text-[#3F3F46] transition-colors group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]">
                <CalendarCheck size={18} />
              </span>
              My Bookings
              <ChevronRight
                size={16}
                className="ml-auto text-[#A1A1AA] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0D3B38]"
              />
            </button>

            <div className="my-4 border-t border-[#E2DFD7]" />

            <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[1.5px] text-[#71717A]">
              Account
            </p>

            <button
              type="button"
              onClick={() => handleMenuNavigate("/profile")}
              className="group flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold text-[#3F3F46] transition-all duration-200 hover:translate-x-1 hover:bg-white hover:text-[#0D3B38]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#E2DFD7] text-[#3F3F46] transition-colors group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]">
                <User size={18} />
              </span>
              My Profile
              <ChevronRight
                size={16}
                className="ml-auto text-[#A1A1AA] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0D3B38]"
              />
            </button>
          </div>

          {/* SIDEBAR FOOTER */}
          <div className="border-t border-[#E2DFD7] bg-white p-4">
            <div className="rounded-2xl border border-[#0D3B38]/15 bg-gradient-to-br from-[#F1F6F4] via-[#FAF9F6] to-white p-4">
              <div className="flex items-center gap-2">
                <BadgeCheck size={16} className="text-[#D97706]" />
                <p className="text-sm font-extrabold text-[#0D3B38]">
                  FixNear Mechanic
                </p>
              </div>

              <p className="mt-1.5 text-xs font-medium leading-5 text-[#71717A]">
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
            className="group mb-5 inline-flex items-center gap-2 rounded-xl border border-[#E2DFD7] bg-white px-4 py-2 text-xs font-extrabold text-[#0D3B38] shadow-2xs transition-all duration-200 hover:-translate-x-1 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-white active:scale-95 sm:text-sm"
          >
            <ArrowLeft
              size={16}
              className="transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-[#EAB308]"
            />
            Go Back
          </button>

          {/* =====================================
              HERO WORKSPACE BANNER
          ====================================== */}
          <section className="bk-anim-1 relative mb-8 overflow-hidden rounded-3xl border border-[#EAB308]/30 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] shadow-[0_24px_55px_rgba(13,59,56,0.24)]">
            {/* Blueprint Grid Overlay */}
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
                backgroundSize: "36px 36px",
              }}
            />
            <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[28px] border-[#EAB308]/10" />
            <div className="pointer-events-none absolute -bottom-20 right-[28%] h-48 w-48 rounded-full bg-[#EAB308]/15 blur-2xl" />

            <div className="relative z-10 flex flex-col justify-between gap-6 px-6 py-7 sm:flex-row sm:items-center sm:px-8 sm:py-8">
              <div className="min-w-0">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#EAB308]/40 bg-white/[0.07] px-3.5 py-1.5 backdrop-blur-xs">
                  <Sparkles
                    size={13}
                    className="animate-spin text-[#EAB308]"
                    style={{ animationDuration: "6s" }}
                  />
                  <span className="text-[10px] font-extrabold uppercase tracking-[1.8px] text-[#EAB308]">
                    Mechanic Workspace
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-[34px]">
                  Manage Your{" "}
                  <span className="bg-gradient-to-r from-[#FACC15] via-[#EAB308] to-[#F59E0B] bg-clip-text text-transparent">
                    Bookings & Requests
                  </span>
                </h1>

                <p className="mt-2 max-w-xl text-xs font-medium leading-6 text-white/75 sm:text-sm">
                  Review incoming repair requests in real time, respond fast,
                  and keep your workshop schedule running smoothly.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 backdrop-blur-xs">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    <span className="text-xs font-bold text-white">
                      Workspace Live
                    </span>
                  </div>

                  <div className="flex items-center gap-2 rounded-full border border-[#EAB308]/30 bg-white/[0.08] px-3.5 py-1.5 backdrop-blur-xs">
                    <ClipboardList size={13} className="text-[#EAB308]" />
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
                  className="bk-shine group relative flex h-12 w-full items-center justify-between gap-5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#D97706] via-[#EAB308] to-[#FACC15] px-5 text-sm font-extrabold text-[#141413] shadow-[0_12px_28px_rgba(234,179,8,0.32)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-95 sm:w-auto"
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

                <p className="text-[11px] font-semibold text-white/65">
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
                <h2 className="text-lg font-extrabold tracking-tight text-[#141413]">
                  Booking Overview
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                  Real-time breakdown of your incoming customer requests
                </p>
              </div>

              <div className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#0D3B38] shadow-2xs sm:flex">
                <TrendingUp size={14} className="text-emerald-600" />
                Live Sync
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {/* TOTAL */}
              <div
                onClick={() => setStatusFilter("all")}
                className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white p-5.5 shadow-[0_10px_30px_rgba(13,59,56,0.05)] transition-all duration-250 hover:-translate-y-1 hover:shadow-lg ${
                  statusFilter === "all"
                    ? "border-[#0D3B38] ring-4 ring-[#0D3B38]/10"
                    : "border-[#E2DFD7] hover:border-[#0D3B38]/50"
                }`}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#F1F6F4] transition-transform duration-300 group-hover:scale-125" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#71717A]">
                      Total Requests
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-[#141413]">
                      {incomingBookings.length}
                    </h3>

                    <p className="mt-2 text-xs font-semibold text-[#0D3B38]">
                      All incoming bookings
                    </p>
                  </div>

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1F6F4] text-[#0D3B38] transition-all duration-250 group-hover:scale-110 group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]">
                    <ClipboardList size={24} />
                  </div>
                </div>
              </div>

              {/* PENDING */}
              <div
                onClick={() => setStatusFilter("pending")}
                className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white p-5.5 shadow-[0_10px_30px_rgba(13,59,56,0.05)] transition-all duration-250 hover:-translate-y-1 hover:shadow-lg ${
                  statusFilter === "pending"
                    ? "border-[#D97706] ring-4 ring-[#EAB308]/20"
                    : "border-[#E2DFD7] hover:border-[#D97706]/60"
                }`}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-amber-50 transition-transform duration-300 group-hover:scale-125" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#71717A]">
                      Pending Requests
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-[#141413]">
                      {pendingCount}
                    </h3>

                    <p className="mt-2 text-xs font-semibold text-[#D97706]">
                      Awaiting your action
                    </p>
                  </div>

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-[#D97706] transition-all duration-250 group-hover:scale-110 group-hover:bg-[#EAB308] group-hover:text-[#141413]">
                    <Clock size={24} />
                  </div>
                </div>
              </div>

              {/* ACCEPTED */}
              <div
                onClick={() => setStatusFilter("accepted")}
                className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white p-5.5 shadow-[0_10px_30px_rgba(13,59,56,0.05)] transition-all duration-250 hover:-translate-y-1 hover:shadow-lg sm:col-span-2 xl:col-span-1 ${
                  statusFilter === "accepted"
                    ? "border-emerald-600 ring-4 ring-emerald-500/15"
                    : "border-[#E2DFD7] hover:border-emerald-400"
                }`}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-50 transition-transform duration-300 group-hover:scale-125" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#71717A]">
                      Accepted Requests
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-[#141413]">
                      {acceptedCount}
                    </h3>

                    <p className="mt-2 text-xs font-semibold text-emerald-700">
                      Confirmed & scheduled
                    </p>
                  </div>

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 transition-all duration-250 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white">
                    <CheckCircle2 size={24} />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =====================================
              BOOKING LIST HEADER + FILTER BAR
          ====================================== */}
          <section className="bk-anim-3 mb-6 rounded-3xl border border-[#E2DFD7] bg-white p-4.5 shadow-2xs sm:p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              {/* Left Title */}
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308] border border-[#EAB308]/35 shadow-sm">
                  <Inbox size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-extrabold tracking-tight text-[#141413] sm:text-xl">
                    Incoming Requests
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                    Review customer details and accept or decline bookings
                  </p>
                </div>
              </div>

              {/* Right Controls: Search + Filter Pills + Refresh */}
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Search Input */}
                <div className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3 transition-all focus-within:border-[#0D3B38] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#0D3B38]/10 sm:w-56 sm:flex-initial">
                  <Search size={15} className="shrink-0 text-[#0D3B38]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter customer or service..."
                    className="w-full bg-transparent text-xs font-semibold text-[#141413] outline-none placeholder:text-[#71717A]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="text-[#71717A] hover:text-[#0D3B38]"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Status Filter Pills */}
                <div className="flex items-center gap-1 rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] p-1">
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
                          ? "bg-[#0D3B38] text-white shadow-2xs"
                          : "text-[#3F3F46] hover:text-[#0D3B38]"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                          statusFilter === tab.id
                            ? "bg-[#EAB308] text-[#141413]"
                            : "bg-[#E2DFD7]/70 text-[#3F3F46]"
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
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#0D3B38]/25 bg-[#F1F6F4] px-4 text-xs font-extrabold text-[#0D3B38] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0D3B38] hover:text-[#EAB308] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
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
              <div className="col-span-full flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-[#E2DFD7] bg-white shadow-sm">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308]">
                  <RefreshCw size={27} className="animate-spin" />
                </div>

                <h3 className="mt-5 text-base font-extrabold text-[#141413]">
                  Fetching your bookings
                </h3>

                <p className="mt-1.5 text-sm font-medium text-[#71717A]">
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
              <div className="relative col-span-full overflow-hidden rounded-3xl border border-dashed border-[#0D3B38]/30 bg-white px-5 py-16 text-center shadow-sm">
                <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[#EAB308]/10 blur-3xl" />

                <div className="relative z-10 mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#0D3B38] text-[#EAB308] border border-[#EAB308]/40 shadow-sm">
                  <ClipboardList size={34} />
                </div>

                <h3 className="relative z-10 mt-6 text-xl font-extrabold tracking-tight text-[#141413]">
                  {statusFilter !== "all" || searchQuery
                    ? "No Matching Requests"
                    : "No Incoming Requests"}
                </h3>

                <p className="relative z-10 mx-auto mt-2 max-w-md text-sm font-medium leading-7 text-[#71717A]">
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
                      className="inline-flex h-11 items-center gap-2 rounded-2xl border border-[#E2DFD7] bg-[#FAF9F6] px-5 text-sm font-extrabold text-[#141413] transition hover:bg-[#E2DFD7]/40"
                    >
                      Reset Filters
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={loading}
                    className="bk-shine relative inline-flex h-11 items-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-[#0D3B38] to-[#134E4A] px-6 text-sm font-extrabold text-white border border-[#EAB308]/40 shadow-[0_10px_24px_rgba(13,59,56,0.28)] transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-50"
                  >
                    <RefreshCw size={16} className="text-[#EAB308]" />
                    Check Again
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* =====================================
              WORKSPACE FOOTER
          ====================================== */}
          <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#E2DFD7] py-6 text-center sm:flex-row sm:text-left">
            <p className="text-xs font-semibold text-[#71717A]">
              © {new Date().getFullYear()}{" "}
              <span className="font-extrabold text-[#0D3B38]">FixNear</span>
              <span className="font-extrabold text-[#EAB308]">.</span> Mechanic
              Workspace.
            </p>

            <button
              type="button"
              onClick={() => navigate("/mechanic/dashboard")}
              className="group inline-flex items-center gap-1.5 text-xs font-extrabold text-[#3F3F46] transition hover:text-[#0D3B38]"
            >
              Back to Dashboard
              <ChevronRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5 group-hover:text-[#D97706]"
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
