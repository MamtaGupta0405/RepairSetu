import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { getMyBookingsThunk } from "../../../Store/Booking/MechanicBooking/MechanicBookingApi";

import {
  getChatByBookingThunk,
  getMyChatsThunk,
} from "../../../Store/Chat/ChatApi";

import { applyChatUnreadUpdate } from "../../../Store/Chat/ChatSlice";
import socket from "../../../Socket/socket";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  LoaderCircle,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Wrench,
  IndianRupee,
  MessageCircle,
  LayoutDashboard,
  UserRound,
  ChevronRight,
  Sparkles,
  X,
  User,
  BadgeCheck,
  TrendingUp,
} from "lucide-react";

export const MyBookings = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { myBookings = [], loading } = useSelector(
    (state) => state.mechanicBookingReducer,
  );

  const { user } = useSelector((state) => state.userReducer);

  // CHAT REDUX STATE
  const { chats = [] } = useSelector((state) => state.chatReducer);

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [messageLoadingId, setMessageLoadingId] = useState(null);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // FETCH BOOKINGS AND CHATS
  useEffect(() => {
    dispatch(getMyBookingsThunk());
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

  // REFRESH BOOKINGS AND CHATS
  const handleRefresh = () => {
    dispatch(getMyBookingsThunk());
    dispatch(getMyChatsThunk());
  };

  // SIDEBAR NAVIGATION
  const handleMenuNavigate = (path) => {
    setIsProfileMenuOpen(false);
    navigate(path);
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // STATUS BADGE STYLING
  const getStatusMeta = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return {
          pill: "border-emerald-200/90 bg-emerald-50 text-emerald-700",
          dot: "bg-emerald-500",
          pulse: false,
        };

      case "in-progress":
      case "in_progress":
        return {
          pill: "border-amber-200/90 bg-amber-50 text-amber-700",
          dot: "bg-amber-500",
          pulse: true,
        };

      case "completed":
        return {
          pill: "border-blue-200/90 bg-blue-50 text-blue-700",
          dot: "bg-blue-600",
          pulse: false,
        };

      case "cancelled":
      case "rejected":
        return {
          pill: "border-rose-200/90 bg-rose-50 text-rose-700",
          dot: "bg-rose-500",
          pulse: false,
        };

      default:
        return {
          pill: "border-slate-200 bg-slate-50 text-slate-600",
          dot: "bg-slate-400",
          pulse: false,
        };
    }
  };

  // GET UNREAD MESSAGE COUNT FOR BOOKING
  const getUnreadCount = (bookingId) => {
    const currentChat = chats.find(
      (chat) => String(chat.booking?._id || chat.booking) === String(bookingId),
    );

    return currentChat?.unreadCount || 0;
  };

  // OPEN CUSTOMER CHAT
  const handleMessage = async (bookingId) => {
    try {
      setMessageLoadingId(bookingId);

      const result = await dispatch(getChatByBookingThunk(bookingId)).unwrap();

      const chatId = result?.chat?._id;

      if (!chatId) {
        toast.error("Chat not found for this booking");
        return;
      }

      navigate(`/chat/${chatId}`);
    } catch (error) {
      toast.error(
        error?.message ||
          (typeof error === "string" ? error : "Unable to open chat"),
      );
    } finally {
      setMessageLoadingId(null);
    }
  };

  // FILTER BOOKINGS
  const filteredBookings = useMemo(() => {
    return myBookings.filter((booking) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        booking.user?.name?.toLowerCase().includes(searchText) ||
        booking.service?.toLowerCase().includes(searchText) ||
        booking._id?.toLowerCase().includes(searchText);

      const status = booking.status?.toLowerCase();

      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "accepted" && status === "accepted") ||
        (activeFilter === "in-progress" &&
          ["in-progress", "in_progress"].includes(status)) ||
        (activeFilter === "completed" && status === "completed");

      return matchesSearch && matchesFilter;
    });
  }, [myBookings, search, activeFilter]);

  // STATISTICS
  const acceptedCount = myBookings.filter(
    (booking) => booking.status?.toLowerCase() === "accepted",
  ).length;

  const inProgressCount = myBookings.filter((booking) =>
    ["in-progress", "in_progress"].includes(booking.status?.toLowerCase()),
  ).length;

  const completedCount = myBookings.filter(
    (booking) => booking.status?.toLowerCase() === "completed",
  ).length;

  const filters = [
    { label: "All", value: "all", count: myBookings.length },
    { label: "Accepted", value: "accepted", count: acceptedCount },
    { label: "In Progress", value: "in-progress", count: inProgressCount },
    { label: "Completed", value: "completed", count: completedCount },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        @keyframes mbBorderFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @keyframes mbBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        @keyframes mbWaveUp {
          0% {
            opacity: 0;
            transform: translateY(20px) scale(0.985);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes mbOrbFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-9px) scale(1.04); }
        }

        .mb-gradient-line {
          background-size: 200% 200%;
          animation: mbBorderFlow 7s ease infinite;
        }

        .mb-shine::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.45),
            transparent
          );
          animation: mbBtnShine 3.2s infinite;
        }

        .mb-orb {
          animation: mbOrbFloat 6s ease-in-out infinite;
        }

        .mb-wave-1 { opacity: 0; animation: mbWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.04s forwards; }
        .mb-wave-2 { opacity: 0; animation: mbWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.12s forwards; }
        .mb-wave-3 { opacity: 0; animation: mbWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards; }
        .mb-wave-4 { opacity: 0; animation: mbWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.28s forwards; }
        .mb-card-in { opacity: 0; animation: mbWaveUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      `}</style>

      <div
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#eef4fc] via-[#f8fafd] to-[#eef5ff] text-slate-800"
      >
        {/* Ambient Background Glow Orbs */}
        <div className="mb-orb pointer-events-none fixed -left-24 top-28 h-80 w-80 rounded-full bg-blue-300/20 blur-3xl" />
        <div
          className="mb-orb pointer-events-none fixed -bottom-24 -right-24 h-80 w-80 rounded-full bg-sky-300/20 blur-3xl"
          style={{ animationDelay: "2s" }}
        />

        {/* =====================================
            STICKY NAVBAR
        ====================================== */}
        <nav className="sticky top-0 z-40 border-b border-blue-100/90 bg-white/90 shadow-[0_8px_30px_rgba(37,99,235,0.06)] backdrop-blur-xl">
          <div className="mb-gradient-line h-[2.5px] w-full bg-gradient-to-r from-blue-600 via-sky-400 to-indigo-600" />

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
                onClick={() => navigate("/mechanic/bookings")}
                className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-slate-600 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-blue-600 hover:shadow-2xs"
              >
                <ClipboardList size={16} />
                Bookings
              </button>

              <button
                type="button"
                onClick={() => navigate("/mechanic/my-bookings")}
                className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-extrabold text-blue-600 shadow-[0_4px_14px_rgba(37,99,235,0.12)]"
              >
                <CalendarDays size={16} />
                My Bookings
                {myBookings.length > 0 && (
                  <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                    {myBookings.length}
                  </span>
                )}
              </button>
            </div>

            {/* PROFILE TRIGGER PILL */}
            <div className="flex items-center gap-3">
              <div className="hidden h-7 w-px bg-slate-200 sm:block" />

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
                      alt="Mechanic Profile"
                      className="h-full w-full cursor-pointer object-cover transition-transform duration-300 group-hover:scale-105"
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
              onClick={() => handleMenuNavigate("/mechanic/bookings")}
              className="group flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold text-slate-600 transition-all duration-200 hover:translate-x-1 hover:bg-blue-50/80 hover:text-blue-700"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-colors group-hover:bg-sky-500 group-hover:text-white">
                <ClipboardList size={18} />
              </span>
              Bookings
              <ChevronRight
                size={16}
                className="ml-auto text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600"
              />
            </button>

            <button
              type="button"
              onClick={() => handleMenuNavigate("/mechanic/my-bookings")}
              className="flex w-full items-center gap-3 rounded-2xl border border-blue-200/80 bg-blue-50/90 px-3.5 py-3 text-sm font-extrabold text-blue-700 shadow-2xs"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-xs">
                <CalendarDays size={18} />
              </span>
              My Bookings
              <ChevronRight size={16} className="ml-auto text-blue-600" />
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
                Manage your repair business easily.
              </p>
            </div>
          </div>
        </aside>

        {/* =====================================
            MAIN CONTENT
        ====================================== */}
        <main className="relative z-10 mx-auto max-w-[1450px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {/* BACK + REFRESH BAR */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="group inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 shadow-2xs transition-all duration-200 hover:-translate-x-1 hover:border-blue-300 hover:text-blue-600 active:scale-95 sm:text-sm"
            >
              <ArrowLeft
                size={16}
                className="transition-transform duration-200 group-hover:-translate-x-0.5"
              />
              Go Back
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 text-xs font-extrabold text-blue-700 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-600 hover:text-white active:scale-95 disabled:opacity-60 sm:text-sm"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          {/* =====================================
              HERO WORKSPACE BANNER
          ====================================== */}
          <section className="mb-wave-1 relative mb-8 overflow-hidden rounded-3xl border border-blue-200/60 bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 shadow-[0_20px_50px_rgba(37,99,235,0.22)]">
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
                    My Bookings Workspace
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-[32px]">
                  Manage Your{" "}
                  <span className="text-sky-200">Service Bookings</span>
                </h1>

                <p className="mt-2 max-w-xl text-xs font-medium leading-6 text-blue-50 sm:text-sm">
                  Track accepted requests, monitor ongoing repairs, and stay
                  connected with your customers in real time.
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
                    <CalendarDays size={13} className="text-sky-200" />
                    <span className="text-xs font-bold text-white">
                      {myBookings.length} Total Bookings
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={loading}
                  className="mb-shine group relative flex h-12 w-full items-center justify-between gap-5 overflow-hidden rounded-2xl bg-white px-5 text-sm font-extrabold text-blue-700 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-95 disabled:opacity-60 sm:w-auto"
                >
                  <span className="flex items-center gap-2.5">
                    <RefreshCw
                      size={16}
                      className={loading ? "animate-spin" : ""}
                    />
                    Refresh Bookings
                  </span>

                  <ChevronRight
                    size={16}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </button>

                <p className="text-[11px] font-semibold text-blue-100">
                  Sync latest job updates
                </p>
              </div>
            </div>
          </section>

          {/* =====================================
              4-CARD STATISTICS OVERVIEW
          ====================================== */}
          <section className="mb-wave-2 mb-10">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                  Booking Overview
                </h2>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  Click any card to filter your service bookings
                </p>
              </div>

              <div className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-white px-3.5 py-1.5 text-xs font-bold text-emerald-700 shadow-2xs sm:flex">
                <TrendingUp size={14} className="text-emerald-500" />
                Live Status
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {/* TOTAL */}
              <div
                onClick={() => setActiveFilter("all")}
                className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-250 hover:-translate-y-1 hover:shadow-lg ${
                  activeFilter === "all"
                    ? "border-blue-400 ring-4 ring-blue-500/10"
                    : "border-slate-200/80 hover:border-blue-300"
                }`}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-blue-50 transition-transform duration-300 group-hover:scale-125" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Total Bookings
                    </p>
                    <h3 className="mt-2 text-3xl font-extrabold text-slate-900">
                      {myBookings.length}
                    </h3>
                    <p className="mt-2 text-xs font-semibold text-blue-600">
                      All service bookings
                    </p>
                  </div>

                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition-all duration-250 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white">
                    <ClipboardList size={23} />
                  </div>
                </div>
              </div>

              {/* ACCEPTED */}
              <div
                onClick={() => setActiveFilter("accepted")}
                className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-250 hover:-translate-y-1 hover:shadow-lg ${
                  activeFilter === "accepted"
                    ? "border-emerald-400 ring-4 ring-emerald-500/10"
                    : "border-slate-200/80 hover:border-emerald-300"
                }`}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-50 transition-transform duration-300 group-hover:scale-125" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Accepted
                    </p>
                    <h3 className="mt-2 text-3xl font-extrabold text-slate-900">
                      {acceptedCount}
                    </h3>
                    <p className="mt-2 text-xs font-semibold text-emerald-600">
                      Ready to start
                    </p>
                  </div>

                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition-all duration-250 group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-white">
                    <CheckCircle2 size={23} />
                  </div>
                </div>
              </div>

              {/* IN PROGRESS */}
              <div
                onClick={() => setActiveFilter("in-progress")}
                className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-250 hover:-translate-y-1 hover:shadow-lg ${
                  activeFilter === "in-progress"
                    ? "border-amber-400 ring-4 ring-amber-500/10"
                    : "border-slate-200/80 hover:border-amber-300"
                }`}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-amber-50 transition-transform duration-300 group-hover:scale-125" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      In Progress
                    </p>
                    <h3 className="mt-2 text-3xl font-extrabold text-slate-900">
                      {inProgressCount}
                    </h3>
                    <p className="mt-2 text-xs font-semibold text-amber-600">
                      Currently ongoing
                    </p>
                  </div>

                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 transition-all duration-250 group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-white">
                    <Clock size={23} />
                  </div>
                </div>
              </div>

              {/* COMPLETED */}
              <div
                onClick={() => setActiveFilter("completed")}
                className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-250 hover:-translate-y-1 hover:shadow-lg ${
                  activeFilter === "completed"
                    ? "border-sky-400 ring-4 ring-sky-500/10"
                    : "border-slate-200/80 hover:border-sky-300"
                }`}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-sky-50 transition-transform duration-300 group-hover:scale-125" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Completed
                    </p>
                    <h3 className="mt-2 text-3xl font-extrabold text-slate-900">
                      {completedCount}
                    </h3>
                    <p className="mt-2 text-xs font-semibold text-sky-600">
                      Successfully finished
                    </p>
                  </div>

                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 transition-all duration-250 group-hover:scale-110 group-hover:bg-sky-500 group-hover:text-white">
                    <CheckCircle2 size={23} />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =====================================
              BOOKINGS CONTROL BAR (HEADER + SEARCH + FILTERS)
          ====================================== */}
          <section className="mb-wave-3 mb-7 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-sm">
                  <CalendarDays size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                    Your Service Bookings
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    View, track, and manage all your accepted bookings
                  </p>
                </div>
              </div>

              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50 px-3.5 py-1.5 text-xs font-extrabold text-blue-700">
                {filteredBookings.length}{" "}
                {filteredBookings.length === 1 ? "Booking" : "Bookings"} Found
              </span>
            </div>

            {/* Search & Filter Row */}
            <div className="mt-5 flex flex-col justify-between gap-3.5 lg:flex-row lg:items-center">
              {/* Search Box */}
              <div className="relative flex-1 lg:max-w-md">
                <Search
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-600"
                />

                <input
                  type="text"
                  placeholder="Search customer, service or booking ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-10 pr-10 text-xs font-semibold text-slate-800 outline-none transition-all placeholder:font-medium placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10 sm:text-sm"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {filters.map((filter) => (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() => setActiveFilter(filter.value)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all duration-200 active:scale-95 ${
                      activeFilter === filter.value
                        ? "bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-[0_6px_16px_rgba(37,99,235,0.24)]"
                        : "border border-slate-200/90 bg-slate-50/70 text-slate-600 hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-700"
                    }`}
                  >
                    <span>{filter.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                        activeFilter === filter.value
                          ? "bg-white/20 text-white"
                          : "bg-slate-200/80 text-slate-600"
                      }`}
                    >
                      {filter.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* =====================================
              BOOKINGS LIST GRID
          ====================================== */}
          <section className="mb-wave-4">
            {loading ? (
              <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white shadow-sm">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50">
                  <LoaderCircle
                    className="animate-spin text-blue-600"
                    size={28}
                  />
                </div>

                <h3 className="mt-5 text-base font-extrabold text-slate-900">
                  Loading Your Bookings
                </h3>

                <p className="mt-1.5 text-sm font-medium text-slate-500">
                  Please wait while we fetch your service requests...
                </p>
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="relative overflow-hidden rounded-3xl border border-dashed border-blue-200 bg-white px-5 py-16 text-center shadow-sm">
                <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-blue-50 blur-3xl" />

                <div className="relative z-10 mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-50 to-sky-100 text-blue-600 shadow-xs">
                  <ClipboardList size={34} />
                </div>

                <h3 className="relative z-10 mt-6 text-xl font-extrabold text-slate-900">
                  No Bookings Found
                </h3>

                <p className="relative z-10 mx-auto mt-2 max-w-md text-sm font-medium leading-7 text-slate-500">
                  {myBookings.length === 0
                    ? "Bookings accepted by you will appear here."
                    : "Try changing your search or selected filter."}
                </p>

                {myBookings.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setActiveFilter("all");
                    }}
                    className="mb-shine relative z-10 mt-6 inline-flex items-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(37,99,235,0.25)] transition hover:-translate-y-0.5 active:scale-95"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {filteredBookings.map((booking, idx) => {
                  const unreadCount = getUnreadCount(booking._id);
                  const statusMeta = getStatusMeta(booking.status);

                  return (
                    <div
                      key={booking._id}
                      style={{ animationDelay: `${idx * 55}ms` }}
                      className="mb-card-in group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-[0_18px_40px_rgba(37,99,235,0.1)]"
                    >
                      {/* Top Gradient Accent Bar */}
                      <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-500 opacity-80 transition-opacity duration-300 group-hover:opacity-100" />

                      {/* CARD BODY */}
                      <div className="p-5 sm:p-6">
                        {/* Customer & Status Header */}
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3.5">
                            {booking.user?.profilePhoto ? (
                              <img
                                src={booking.user.profilePhoto}
                                alt="Customer"
                                className="h-12 w-12 rounded-2xl object-cover ring-2 ring-blue-100 transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-lg font-extrabold text-white shadow-xs transition-transform duration-300 group-hover:scale-105">
                                {booking.user?.name?.charAt(0)?.toUpperCase() ||
                                  "U"}
                              </div>
                            )}

                            <div className="min-w-0">
                              <h3 className="truncate text-base font-extrabold text-slate-900">
                                {booking.user?.name || "Customer"}
                              </h3>
                              <p className="mt-0.5 text-xs font-bold text-blue-600">
                                Customer
                              </p>
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-extrabold capitalize ${statusMeta.pill}`}
                          >
                            <span className="relative flex h-2 w-2">
                              {statusMeta.pulse && (
                                <span
                                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${statusMeta.dot}`}
                                />
                              )}
                              <span
                                className={`relative inline-flex h-2 w-2 rounded-full ${statusMeta.dot}`}
                              />
                            </span>
                            {booking.status || "Pending"}
                          </span>
                        </div>

                        {/* REQUESTED SERVICE HIGHLIGHT */}
                        <div className="mt-5 flex items-center gap-3.5 rounded-2xl border border-blue-100/90 bg-gradient-to-r from-blue-50/80 via-sky-50/50 to-white p-3.5">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-2xs transition-transform duration-250 group-hover:scale-105 group-hover:rotate-6">
                            <Wrench size={20} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600">
                              Requested Service
                            </p>
                            <p className="mt-0.5 truncate text-sm font-extrabold text-slate-900">
                              {booking.service || "N/A"}
                            </p>
                          </div>
                        </div>

                        {/* 2x2 DETAILS GRID */}
                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/50 p-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                              <CalendarDays size={17} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Booking Date
                              </p>
                              <p className="mt-0.5 text-xs font-extrabold text-slate-800 sm:text-sm">
                                {formatDate(booking.createdAt)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/50 p-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                              <MapPin size={17} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Customer Location
                              </p>
                              <p className="mt-0.5 truncate text-xs font-extrabold text-slate-800 sm:text-sm">
                                {[
                                  booking.userAddress?.city,
                                  booking.userAddress?.state,
                                ]
                                  .filter(Boolean)
                                  .join(", ") || "N/A"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/50 p-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                              <Phone size={17} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Customer Phone
                              </p>
                              <p className="mt-0.5 text-xs font-extrabold text-slate-800 sm:text-sm">
                                {booking.user?.phone || "N/A"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/50 p-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                              <IndianRupee size={17} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Service Price
                              </p>
                              <p className="mt-0.5 text-sm font-extrabold text-blue-700">
                                {booking.finalPrice != null ||
                                booking.mechanicPrice != null
                                  ? `₹${booking.finalPrice ?? booking.mechanicPrice}`
                                  : "N/A"}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* CARD FOOTER */}
                      <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <p className="truncate font-mono text-[11px] font-semibold text-slate-400">
                            ID: #{booking._id}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {/* VIEW DETAILS */}
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/mechanic/Booking/${booking._id}`)
                            }
                            className="mb-shine relative flex h-11 items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(37,99,235,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-95"
                          >
                            <Eye size={16} />
                            <span>View Details</span>
                          </button>

                          {/* MESSAGE CUSTOMER */}
                          <button
                            type="button"
                            onClick={() => handleMessage(booking._id)}
                            disabled={messageLoadingId === booking._id}
                            className="relative flex h-11 items-center justify-center gap-2 rounded-2xl border border-sky-200 bg-white text-xs font-extrabold text-sky-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-600 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {messageLoadingId === booking._id ? (
                              <LoaderCircle
                                size={16}
                                className="animate-spin"
                              />
                            ) : (
                              <MessageCircle size={16} />
                            )}

                            <span>
                              {messageLoadingId === booking._id
                                ? "Opening Chat..."
                                : "Message Customer"}
                            </span>

                            {unreadCount > 0 && (
                              <span className="absolute -right-1.5 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-rose-500 px-1.5 text-[10px] font-extrabold text-white shadow-xs">
                                {unreadCount > 99 ? "99+" : unreadCount}
                              </span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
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
      </div>
    </>
  );
};
