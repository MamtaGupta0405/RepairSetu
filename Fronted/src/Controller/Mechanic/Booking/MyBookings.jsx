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
          pill: "border-emerald-200/90 bg-emerald-50 text-emerald-800",
          dot: "bg-emerald-600",
          pulse: false,
        };

      case "in-progress":
      case "in_progress":
        return {
          pill: "border-[#EAB308]/50 bg-amber-50/90 text-[#92400E]",
          dot: "bg-[#D97706]",
          pulse: true,
        };

      case "completed":
        return {
          pill: "border-[#0D3B38]/25 bg-[#F1F6F4] text-[#0D3B38]",
          dot: "bg-[#0D3B38]",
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
          pill: "border-[#E2DFD7] bg-[#FAF9F6] text-[#3F3F46]",
          dot: "bg-[#71717A]",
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
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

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
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#F1F6F4] via-[#FAF9F6] to-[#F5F1E8] text-[#141413]"
      >
        {/* Ambient Teal & Gold Glow Orbs */}
        <div className="mb-orb pointer-events-none fixed -left-24 top-28 h-80 w-80 rounded-full bg-[#0D3B38]/[0.07] blur-3xl" />
        <div
          className="mb-orb pointer-events-none fixed -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#EAB308]/[0.11] blur-3xl"
          style={{ animationDelay: "2s" }}
        />

        {/* =====================================
            STICKY NAVBAR
        ====================================== */}
        <nav className="sticky top-0 z-40 border-b border-[#E2DFD7] bg-[#FAF9F6]/90 shadow-[0_8px_30px_rgba(13,59,56,0.06)] backdrop-blur-xl">
          <div className="mb-gradient-line h-[3px] w-full bg-gradient-to-r from-[#0D3B38] via-[#EAB308] to-[#134E4A]" />

          <div className="mx-auto flex max-w-[1450px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
            {/* LOGO */}
            <button
              type="button"
              onClick={() => navigate("/")}
              className="group flex items-center gap-3 text-left"
            >
              <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-[0_8px_20px_rgba(13,59,56,0.22)] transition-all duration-300 group-hover:scale-105 group-hover:rotate-12">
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
                onClick={() => navigate("/mechanic/bookings")}
                className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-[#3F3F46] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FAF9F6] hover:text-[#0D3B38]"
              >
                <ClipboardList size={16} />
                Bookings
              </button>

              <button
                type="button"
                onClick={() => navigate("/mechanic/my-bookings")}
                className="flex items-center gap-2 rounded-xl bg-[#0D3B38] px-4 py-2 text-sm font-extrabold text-white shadow-[0_6px_16px_rgba(13,59,56,0.22)]"
              >
                <CalendarDays size={16} className="text-[#EAB308]" />
                My Bookings
                {myBookings.length > 0 && (
                  <span className="rounded-full bg-[#EAB308] px-2 py-0.5 text-[10px] font-extrabold text-[#141413]">
                    {myBookings.length}
                  </span>
                )}
              </button>
            </div>

            {/* PROFILE TRIGGER PILL */}
            <div className="flex items-center gap-3">
              <div className="hidden h-7 w-px bg-[#E2DFD7] sm:block" />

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
                      alt="Mechanic Profile"
                      className="h-full w-full cursor-pointer object-cover transition-transform duration-300 group-hover:scale-105"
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
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#EAB308]/40 bg-[#0D3B38] text-[#EAB308] shadow-sm">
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
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] text-[#3F3F46] transition-all duration-200 hover:rotate-90 hover:bg-[#0D3B38] hover:text-[#EAB308]"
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
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2DFD7] bg-white text-[#3F3F46] transition-colors group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]">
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
              onClick={() => handleMenuNavigate("/mechanic/bookings")}
              className="group flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold text-[#3F3F46] transition-all duration-200 hover:translate-x-1 hover:bg-white hover:text-[#0D3B38]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2DFD7] bg-white text-[#3F3F46] transition-colors group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]">
                <ClipboardList size={18} />
              </span>
              Bookings
              <ChevronRight
                size={16}
                className="ml-auto text-[#A1A1AA] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0D3B38]"
              />
            </button>

            <button
              type="button"
              onClick={() => handleMenuNavigate("/mechanic/my-bookings")}
              className="flex w-full items-center gap-3 rounded-2xl border border-[#0D3B38]/20 bg-[#0D3B38] px-3.5 py-3 text-sm font-extrabold text-white shadow-sm"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAB308] text-[#141413] shadow-xs">
                <CalendarDays size={18} />
              </span>
              My Bookings
              <ChevronRight size={16} className="ml-auto text-[#EAB308]" />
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
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2DFD7] bg-white text-[#3F3F46] transition-colors group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]">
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
              className="group inline-flex items-center gap-2 rounded-xl border border-[#E2DFD7] bg-white px-4 py-2 text-xs font-extrabold text-[#0D3B38] shadow-2xs transition-all duration-200 hover:-translate-x-1 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-white active:scale-95 sm:text-sm"
            >
              <ArrowLeft
                size={16}
                className="transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-[#EAB308]"
              />
              Go Back
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#0D3B38]/25 bg-white px-4 text-xs font-extrabold text-[#0D3B38] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0D3B38] hover:text-[#EAB308] active:scale-95 disabled:opacity-60 sm:text-sm"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          {/* =====================================
              HERO WORKSPACE BANNER
          ====================================== */}
          <section className="mb-wave-1 relative mb-8 overflow-hidden rounded-3xl border border-[#EAB308]/30 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] shadow-[0_24px_55px_rgba(13,59,56,0.24)]">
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
                    My Bookings Workspace
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-[34px]">
                  Manage Your{" "}
                  <span className="bg-gradient-to-r from-[#FACC15] via-[#EAB308] to-[#F59E0B] bg-clip-text text-transparent">
                    Service Bookings
                  </span>
                </h1>

                <p className="mt-2 max-w-xl text-xs font-medium leading-6 text-white/75 sm:text-sm">
                  Track accepted requests, monitor ongoing repairs, and stay
                  connected with your customers in real time.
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
                    <CalendarDays size={13} className="text-[#EAB308]" />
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
                  className="mb-shine group relative flex h-12 w-full items-center justify-between gap-5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#D97706] via-[#EAB308] to-[#FACC15] px-5 text-sm font-extrabold text-[#141413] shadow-[0_12px_28px_rgba(234,179,8,0.32)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-95 disabled:opacity-60 sm:w-auto"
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

                <p className="text-[11px] font-semibold text-white/65">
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
                <h2 className="text-lg font-extrabold tracking-tight text-[#141413]">
                  Booking Overview
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                  Click any card to filter your service bookings
                </p>
              </div>

              <div className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#0D3B38] shadow-2xs sm:flex">
                <TrendingUp size={14} className="text-emerald-600" />
                Live Status
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {/* TOTAL */}
              <div
                onClick={() => setActiveFilter("all")}
                className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white p-5 shadow-[0_10px_30px_rgba(13,59,56,0.05)] transition-all duration-250 hover:-translate-y-1 hover:shadow-lg ${
                  activeFilter === "all"
                    ? "border-[#0D3B38] ring-4 ring-[#0D3B38]/10"
                    : "border-[#E2DFD7] hover:border-[#0D3B38]/50"
                }`}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#F1F6F4] transition-transform duration-300 group-hover:scale-125" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#71717A]">
                      Total Bookings
                    </p>
                    <h3 className="mt-2 text-3xl font-extrabold text-[#141413]">
                      {myBookings.length}
                    </h3>
                    <p className="mt-2 text-xs font-semibold text-[#0D3B38]">
                      All service bookings
                    </p>
                  </div>

                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#F1F6F4] text-[#0D3B38] transition-all duration-250 group-hover:scale-110 group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]">
                    <ClipboardList size={23} />
                  </div>
                </div>
              </div>

              {/* ACCEPTED */}
              <div
                onClick={() => setActiveFilter("accepted")}
                className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white p-5 shadow-[0_10px_30px_rgba(13,59,56,0.05)] transition-all duration-250 hover:-translate-y-1 hover:shadow-lg ${
                  activeFilter === "accepted"
                    ? "border-emerald-600 ring-4 ring-emerald-500/15"
                    : "border-[#E2DFD7] hover:border-emerald-400"
                }`}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-50 transition-transform duration-300 group-hover:scale-125" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#71717A]">
                      Accepted
                    </p>
                    <h3 className="mt-2 text-3xl font-extrabold text-[#141413]">
                      {acceptedCount}
                    </h3>
                    <p className="mt-2 text-xs font-semibold text-emerald-700">
                      Ready to start
                    </p>
                  </div>

                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 transition-all duration-250 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white">
                    <CheckCircle2 size={23} />
                  </div>
                </div>
              </div>

              {/* IN PROGRESS */}
              <div
                onClick={() => setActiveFilter("in-progress")}
                className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white p-5 shadow-[0_10px_30px_rgba(13,59,56,0.05)] transition-all duration-250 hover:-translate-y-1 hover:shadow-lg ${
                  activeFilter === "in-progress"
                    ? "border-[#D97706] ring-4 ring-[#EAB308]/20"
                    : "border-[#E2DFD7] hover:border-[#D97706]/60"
                }`}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-amber-50 transition-transform duration-300 group-hover:scale-125" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#71717A]">
                      In Progress
                    </p>
                    <h3 className="mt-2 text-3xl font-extrabold text-[#141413]">
                      {inProgressCount}
                    </h3>
                    <p className="mt-2 text-xs font-semibold text-[#D97706]">
                      Currently ongoing
                    </p>
                  </div>

                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-amber-50 text-[#D97706] transition-all duration-250 group-hover:scale-110 group-hover:bg-[#EAB308] group-hover:text-[#141413]">
                    <Clock size={23} />
                  </div>
                </div>
              </div>

              {/* COMPLETED */}
              <div
                onClick={() => setActiveFilter("completed")}
                className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white p-5 shadow-[0_10px_30px_rgba(13,59,56,0.05)] transition-all duration-250 hover:-translate-y-1 hover:shadow-lg ${
                  activeFilter === "completed"
                    ? "border-[#134E4A] ring-4 ring-[#134E4A]/15"
                    : "border-[#E2DFD7] hover:border-[#134E4A]/50"
                }`}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#F1F6F4] transition-transform duration-300 group-hover:scale-125" />

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#71717A]">
                      Completed
                    </p>
                    <h3 className="mt-2 text-3xl font-extrabold text-[#141413]">
                      {completedCount}
                    </h3>
                    <p className="mt-2 text-xs font-semibold text-[#134E4A]">
                      Successfully finished
                    </p>
                  </div>

                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308] transition-all duration-250 group-hover:scale-110 group-hover:bg-[#134E4A]">
                    <CheckCircle2 size={23} />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =====================================
              BOOKINGS CONTROL BAR (HEADER + SEARCH + FILTERS)
          ====================================== */}
          <section className="mb-wave-3 mb-7 rounded-3xl border border-[#E2DFD7] bg-white p-5 shadow-2xs sm:p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-[#E2DFD7]/70 pb-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/35 bg-[#0D3B38] text-[#EAB308] shadow-sm">
                  <CalendarDays size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-extrabold tracking-tight text-[#141413] sm:text-xl">
                    Your Service Bookings
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                    View, track, and manage all your accepted bookings
                  </p>
                </div>
              </div>

              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#0D3B38]/20 bg-[#F1F6F4] px-3.5 py-1.5 text-xs font-extrabold text-[#0D3B38]">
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
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0D3B38]"
                />

                <input
                  type="text"
                  placeholder="Search customer, service or booking ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-[#E2DFD7] bg-[#FAF9F6] pl-10 pr-10 text-xs font-semibold text-[#141413] outline-none transition-all placeholder:font-medium placeholder:text-[#71717A] focus:border-[#0D3B38] focus:bg-white focus:ring-4 focus:ring-[#0D3B38]/10 sm:text-sm"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#71717A] transition hover:text-[#0D3B38]"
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
                        ? "bg-[#0D3B38] text-white shadow-[0_6px_16px_rgba(13,59,56,0.22)]"
                        : "border border-[#E2DFD7] bg-[#FAF9F6] text-[#3F3F46] hover:border-[#0D3B38]/40 hover:bg-[#F1F6F4] hover:text-[#0D3B38]"
                    }`}
                  >
                    <span>{filter.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                        activeFilter === filter.value
                          ? "bg-[#EAB308] text-[#141413]"
                          : "bg-[#E2DFD7]/80 text-[#3F3F46]"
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
              <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-[#E2DFD7] bg-white shadow-sm">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308]">
                  <LoaderCircle className="animate-spin" size={28} />
                </div>

                <h3 className="mt-5 text-base font-extrabold text-[#141413]">
                  Loading Your Bookings
                </h3>

                <p className="mt-1.5 text-sm font-medium text-[#71717A]">
                  Please wait while we fetch your service requests...
                </p>
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="relative overflow-hidden rounded-3xl border border-dashed border-[#0D3B38]/30 bg-white px-5 py-16 text-center shadow-sm">
                <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[#EAB308]/10 blur-3xl" />

                <div className="relative z-10 mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-[#EAB308]/40 bg-[#0D3B38] text-[#EAB308] shadow-xs">
                  <ClipboardList size={34} />
                </div>

                <h3 className="relative z-10 mt-6 text-xl font-extrabold text-[#141413]">
                  No Bookings Found
                </h3>

                <p className="relative z-10 mx-auto mt-2 max-w-md text-sm font-medium leading-7 text-[#71717A]">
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
                    className="mb-shine relative z-10 mt-6 inline-flex items-center gap-2 overflow-hidden rounded-2xl border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] px-6 py-3 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(13,59,56,0.28)] transition hover:-translate-y-0.5 active:scale-95"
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
                      className="mb-card-in group relative overflow-hidden rounded-3xl border border-[#E2DFD7] bg-white shadow-[0_12px_32px_rgba(13,59,56,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#0D3B38]/45 hover:shadow-[0_20px_44px_rgba(13,59,56,0.12)]"
                    >
                      {/* Top Forest Teal & Metallic Gold Accent Bar */}
                      <div className="h-1 w-full bg-gradient-to-r from-[#0D3B38] via-[#EAB308] to-[#134E4A] opacity-85 transition-opacity duration-300 group-hover:opacity-100" />

                      {/* CARD BODY */}
                      <div className="p-5 sm:p-6">
                        {/* Customer & Status Header */}
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3.5">
                            {booking.user?.profilePhoto ? (
                              <img
                                src={booking.user.profilePhoto}
                                alt="Customer"
                                className="h-12 w-12 rounded-2xl object-cover ring-2 ring-[#EAB308]/50 transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/40 bg-gradient-to-br from-[#0D3B38] to-[#134E4A] text-lg font-extrabold text-[#EAB308] shadow-xs transition-transform duration-300 group-hover:scale-105">
                                {booking.user?.name?.charAt(0)?.toUpperCase() ||
                                  "U"}
                              </div>
                            )}

                            <div className="min-w-0">
                              <h3 className="truncate text-base font-extrabold text-[#141413]">
                                {booking.user?.name || "Customer"}
                              </h3>
                              <p className="mt-0.5 text-xs font-bold text-[#D97706]">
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
                        <div className="mt-5 flex items-center gap-3.5 rounded-2xl border border-[#0D3B38]/15 bg-gradient-to-r from-[#F1F6F4] via-[#FAF9F6] to-[#F5F1E8] p-3.5">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308] shadow-2xs transition-transform duration-250 group-hover:scale-105 group-hover:rotate-6">
                            <Wrench size={20} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#D97706]">
                              Requested Service
                            </p>
                            <p className="mt-0.5 truncate text-sm font-extrabold text-[#141413]">
                              {booking.service || "N/A"}
                            </p>
                          </div>
                        </div>

                        {/* 2x2 DETAILS GRID */}
                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="flex items-center gap-3 rounded-2xl border border-[#E2DFD7]/90 bg-[#FAF9F6] p-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F1F6F4] text-[#0D3B38]">
                              <CalendarDays size={17} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                                Booking Date
                              </p>
                              <p className="mt-0.5 text-xs font-extrabold text-[#141413] sm:text-sm">
                                {formatDate(booking.createdAt)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 rounded-2xl border border-[#E2DFD7]/90 bg-[#FAF9F6] p-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                              <MapPin size={17} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                                Customer Location
                              </p>
                              <p className="mt-0.5 truncate text-xs font-extrabold text-[#141413] sm:text-sm">
                                {[
                                  booking.userAddress?.city,
                                  booking.userAddress?.state,
                                ]
                                  .filter(Boolean)
                                  .join(", ") || "N/A"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 rounded-2xl border border-[#E2DFD7]/90 bg-[#FAF9F6] p-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                              <Phone size={17} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                                Customer Phone
                              </p>
                              <p className="mt-0.5 text-xs font-extrabold text-[#141413] sm:text-sm">
                                {booking.user?.phone || "N/A"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 rounded-2xl border border-[#E2DFD7]/90 bg-[#FAF9F6] p-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                              <IndianRupee size={17} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                                Service Price
                              </p>
                              <p className="mt-0.5 text-sm font-extrabold text-[#0D3B38]">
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
                      <div className="border-t border-[#E2DFD7]/80 bg-[#FAF9F6] px-5 py-4 sm:px-6">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <p className="truncate font-mono text-[11px] font-semibold text-[#71717A]">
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
                            className="mb-shine relative flex h-11 items-center justify-center gap-2 overflow-hidden rounded-2xl border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(13,59,56,0.24)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-95"
                          >
                            <Eye size={16} className="text-[#EAB308]" />
                            <span>View Details</span>
                          </button>

                          {/* MESSAGE CUSTOMER */}
                          <button
                            type="button"
                            onClick={() => handleMessage(booking._id)}
                            disabled={messageLoadingId === booking._id}
                            className="relative flex h-11 items-center justify-center gap-2 rounded-2xl border border-[#0D3B38]/25 bg-white text-xs font-extrabold text-[#0D3B38] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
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
                              <span className="absolute -right-1.5 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-[#D97706] px-1.5 text-[10px] font-extrabold text-white shadow-xs">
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
      </div>
    </>
  );
};
