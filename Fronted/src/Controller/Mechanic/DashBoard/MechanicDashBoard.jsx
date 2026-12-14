import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../../../axiosInstance";

import {
  getMechanicDashboardStatusThunk,
  getMechanicBookingStatsThunk,
  getMechanicReviewStatsThunk,
  getRecentMechanicReviewsThunk,
  getMechanicOneMonthEarningsThunk,
  getMechanicTwelveMonthEarningsThunk,
} from "../../../Store/Mechanic/DashBoard/MechanicDashBoardApi";

import {
  ArrowLeft,
  X,
  Wrench,
  UserRound,
  CalendarDays,
  LogOut,
  Wallet,
  TrendingUp,
  Star,
  CheckCircle2,
  Clock,
  XCircle,
  BriefcaseBusiness,
  IndianRupee,
  ChevronRight,
  ShieldCheck,
  Loader2,
  ClipboardList,
  LayoutDashboard,
  Sparkles,
  Award,
  BarChart3,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

// CUSTOM RECHARTS TOOLTIP
const CustomEarningsTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;

  const value = Number(payload[0].value || 0);

  return (
    <div className="rounded-2xl border border-[#0D3B38]/20 bg-white/95 px-4 py-3 shadow-[0_14px_32px_rgba(13,59,56,0.16)] backdrop-blur-md">
      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#71717A]">
        {label}
      </p>
      <p className="mt-1 text-base font-extrabold text-[#0D3B38]">
        ₹{value.toLocaleString("en-IN")}
      </p>
    </div>
  );
};

export const MechanicDashBoard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    dashboardStatus,
    bookingStats,
    reviewStats,
    recentReviews,
    oneMonthEarnings,
    twelveMonthEarnings,

    dashboardStatusLoading,
    bookingStatsLoading,
    reviewStatsLoading,
    recentReviewsLoading,
    oneMonthEarningsLoading,
    twelveMonthEarningsLoading,
  } = useSelector((state) => state.mechanicDashboardReducer);

  const { isAuthorized, user } = useSelector((state) => state.userReducer);

  useEffect(() => {
    if (!isAuthorized || user?.role !== "mechanic") {
      navigate("/");
      return;
    }
  }, [isAuthorized, user, navigate]);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // FETCH DASHBOARD DATA
  useEffect(() => {
    dispatch(getMechanicDashboardStatusThunk());
    dispatch(getMechanicBookingStatsThunk());
    dispatch(getMechanicReviewStatsThunk());
    dispatch(getRecentMechanicReviewsThunk());
    dispatch(getMechanicOneMonthEarningsThunk());
    dispatch(getMechanicTwelveMonthEarningsThunk());
  }, [dispatch]);

  // ESCAPE KEY TO CLOSE DRAWER
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  // LOGOUT
  const handleLogout = async () => {
    try {
      setLogoutLoading(true);

      await axiosInstance.post("/logout", {}, { withCredentials: true });

      setIsMenuOpen(false);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLogoutLoading(false);
    }
  };

  // FORMAT CURRENCY
  const formatCurrency = (amount = 0) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  };

  // DASHBOARD VALUES
  const totalBookings = bookingStats?.totalBookings || 0;
  const completedJobs = bookingStats?.completedJobs || 0;
  const pendingBookings = bookingStats?.pendingBookings || 0;
  const activeJobs = bookingStats?.activeJobs || 0;
  const cancelledJobs = bookingStats?.cancelledBookings || 0;

  const monthlyEarning = oneMonthEarnings?.totalEarnings || 0;
  const yearlyEarning = twelveMonthEarnings?.totalEarnings || 0;

  const averageRating = reviewStats?.averageRating || 0;
  const totalReviews = reviewStats?.totalReviews || 0;

  // USER DETAILS
  const userName = user?.name || "Mechanic";
  const userEmail = user?.email || "Mechanic Account";
  const userPhoto = user?.profilePhoto || "";

  // STAR COUNTS
  const starCounts = {
    5: reviewStats?.fiveStarReviews || 0,
    4: reviewStats?.fourStarReviews || 0,
    3: reviewStats?.threeStarReviews || 0,
    2: reviewStats?.twoStarReviews || 0,
    1: reviewStats?.oneStarReviews || 0,
  };

  // LAST 1 MONTH GRAPH DATA
  const monthlyChartData = [
    {
      month: "Last Month",
      earning: Number(monthlyEarning),
    },
  ];

  // LAST 12 MONTHS GRAPH DATA
  const chartData = (twelveMonthEarnings?.monthlyEarnings || []).map(
    (item) => ({
      month: `${item.monthName || ""} ${String(item.year || "").slice(-2)}`,
      earning: Number(item.totalEarnings || 0),
    }),
  );

  // LOADING
  const isDashboardLoading =
    dashboardStatusLoading ||
    bookingStatsLoading ||
    reviewStatsLoading ||
    oneMonthEarningsLoading ||
    twelveMonthEarningsLoading;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes mdBorderFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @keyframes mdBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        @keyframes mdWaveUp {
          0% {
            opacity: 0;
            transform: translateY(20px) scale(0.985);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes mdOrbFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-9px) scale(1.04); }
        }

        .md-gradient-line {
          background-size: 200% 200%;
          animation: mdBorderFlow 7s ease infinite;
        }

        .md-shine::before {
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
          animation: mdBtnShine 3.2s infinite;
        }

        .md-orb {
          animation: mdOrbFloat 6s ease-in-out infinite;
        }

        .md-wave-1 { opacity: 0; animation: mdWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.04s forwards; }
        .md-wave-2 { opacity: 0; animation: mdWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.12s forwards; }
        .md-wave-3 { opacity: 0; animation: mdWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards; }
        .md-wave-4 { opacity: 0; animation: mdWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.28s forwards; }
        .md-wave-5 { opacity: 0; animation: mdWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.36s forwards; }
      `}</style>

      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#F1F6F4] via-[#FAF9F6] to-[#F5F1E8] text-[#141413]"
      >
        {/* Ambient Forest Teal & Metallic Gold Glow Orbs */}
        <div className="md-orb pointer-events-none fixed -left-24 top-28 h-80 w-80 rounded-full bg-[#0D3B38]/[0.07] blur-3xl" />
        <div
          className="md-orb pointer-events-none fixed -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#EAB308]/[0.11] blur-3xl"
          style={{ animationDelay: "2s" }}
        />

        {/* ======================================
            STICKY NAVBAR
        ====================================== */}
        <nav className="sticky top-0 z-40 border-b border-[#E2DFD7] bg-[#FAF9F6]/90 shadow-[0_8px_30px_rgba(13,59,56,0.06)] backdrop-blur-xl">
          <div className="md-gradient-line h-[3px] w-full bg-gradient-to-r from-[#0D3B38] via-[#EAB308] to-[#134E4A]" />

          <div className="mx-auto flex h-[74px] max-w-[1550px] items-center justify-between px-4 sm:px-6 lg:px-8">
            {/* LEFT SIDE */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="group flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2DFD7] bg-white text-[#0D3B38] shadow-2xs transition-all duration-200 hover:-translate-x-0.5 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308] active:scale-95"
                title="Go Back"
              >
                <ArrowLeft
                  size={19}
                  className="transition-transform group-hover:-translate-x-0.5"
                />
              </button>

              <Link to="/" className="group flex items-center gap-3">
                <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-[0_8px_20px_rgba(13,59,56,0.22)] transition-all duration-300 group-hover:scale-105 group-hover:rotate-12">
                  <Wrench
                    size={21}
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
                    Mechanic Panel
                  </p>
                </div>
              </Link>
            </div>

            {/* DESKTOP CENTER NAVIGATION */}
            <div className="hidden items-center gap-1 rounded-2xl border border-[#E2DFD7] bg-white/80 p-1.5 shadow-2xs md:flex">
              <button
                type="button"
                onClick={() => navigate("/mechanic/dashboard")}
                className="flex items-center gap-2 rounded-xl bg-[#0D3B38] px-4 py-2 text-sm font-extrabold text-white shadow-[0_6px_16px_rgba(13,59,56,0.22)]"
              >
                <LayoutDashboard size={16} className="text-[#EAB308]" />
                Dashboard
              </button>

              <button
                type="button"
                onClick={() => navigate("/mechanic/bookings")}
                className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-[#3F3F46] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FAF9F6] hover:text-[#0D3B38]"
              >
                <ClipboardList size={16} />
                Bookings
                {pendingBookings > 0 && (
                  <span className="rounded-full bg-[#EAB308] px-2 py-0.5 text-[10px] font-extrabold text-[#141413]">
                    {pendingBookings}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate("/mechanic/my-bookings")}
                className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-[#3F3F46] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FAF9F6] hover:text-[#0D3B38]"
              >
                <CalendarDays size={16} />
                My Bookings
              </button>
            </div>

            {/* RIGHT SIDE */}
            <div className="flex items-center gap-3 sm:gap-4">
              {/* AVAILABILITY BADGE */}
              <div
                className={`hidden items-center gap-2 rounded-full border px-3.5 py-1.5 sm:flex ${
                  dashboardStatus?.isAvailable
                    ? "border-emerald-200/90 bg-emerald-50/90 text-emerald-800"
                    : "border-[#E2DFD7] bg-white text-[#71717A]"
                }`}
              >
                <span className="relative flex h-2 w-2">
                  {dashboardStatus?.isAvailable && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  )}
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full ${
                      dashboardStatus?.isAvailable
                        ? "bg-emerald-600"
                        : "bg-[#A1A1AA]"
                    }`}
                  />
                </span>

                <span className="text-xs font-extrabold">
                  {dashboardStatus?.isAvailable ? "Available" : "Unavailable"}
                </span>
              </div>

              {/* PROFILE IMAGE TRIGGER PILL */}
              <button
                type="button"
                onClick={() => setIsMenuOpen(true)}
                className="group flex items-center gap-2.5 rounded-full border border-[#E2DFD7] bg-white p-1 pr-3.5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38]/40 hover:bg-[#F1F6F4] active:scale-95"
                title="Open Profile Menu"
                aria-label="Open profile menu"
              >
                <div className="relative h-9 w-9 overflow-hidden rounded-full bg-gradient-to-br from-[#0D3B38] to-[#134E4A] text-[#EAB308] ring-1 ring-[#EAB308]/40">
                  {userPhoto ? (
                    <img
                      src={userPhoto}
                      alt={userName}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <UserRound size={18} />
                    </div>
                  )}
                </div>

                <span className="hidden max-w-[110px] truncate text-xs font-extrabold text-[#141413] group-hover:text-[#0D3B38] lg:inline">
                  {userName}
                </span>

                <ChevronRight
                  size={15}
                  className="text-[#71717A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#0D3B38]"
                />
              </button>
            </div>
          </div>
        </nav>

        {/* ======================================
            RIGHT SIDE PROFILE DRAWER
        ====================================== */}
        <div
          onClick={() => setIsMenuOpen(false)}
          className={`fixed inset-0 z-50 bg-[#072422]/50 backdrop-blur-xs transition-opacity duration-300 ${
            isMenuOpen ? "visible opacity-100" : "invisible opacity-0"
          }`}
        />

        <aside
          className={`fixed right-0 top-0 z-[60] flex h-full w-[330px] max-w-[86%] flex-col border-l border-[#E2DFD7] bg-[#FAF9F6] shadow-2xl transition-transform duration-300 ease-out ${
            isMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* PROFILE HEADER */}
          <div className="relative overflow-hidden border-b border-[#EAB308]/30 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] p-6 text-white">
            <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full border-[20px] border-[#EAB308]/10" />

            <div className="relative z-10 mb-6 flex items-center justify-between">
              <h2 className="text-lg font-extrabold tracking-tight">
                My Account
              </h2>

              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-all duration-200 hover:rotate-90 hover:bg-[#EAB308] hover:text-[#141413]"
                aria-label="Close menu"
              >
                <X size={19} />
              </button>
            </div>

            {/* PROFILE DETAILS */}
            <div className="relative z-10 flex items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#EAB308]/50 bg-white/15 text-[#EAB308] shadow-sm">
                {userPhoto ? (
                  <img
                    src={userPhoto}
                    alt={userName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound size={28} />
                )}
              </div>

              <div className="min-w-0">
                <h3 className="truncate text-base font-extrabold">
                  {userName}
                </h3>
                <p className="truncate text-xs font-medium text-white/75">
                  {userEmail}
                </p>
                <p className="mt-1 text-[11px] font-bold text-[#EAB308]">
                  FixNear Service Partner
                </p>
              </div>
            </div>

            {/* APPROVAL STATUS */}
            <div className="relative z-10 mt-5 inline-flex items-center gap-2 rounded-full border border-[#EAB308]/35 bg-white/10 px-3.5 py-1.5 text-xs font-extrabold backdrop-blur-xs">
              <ShieldCheck size={15} className="text-[#EAB308]" />
              {dashboardStatus?.isApproved
                ? "Approved Mechanic"
                : "Approval Pending"}
            </div>
          </div>

          {/* MENU OPTIONS */}
          <div className="flex-1 overflow-y-auto p-4">
            <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[1.5px] text-[#71717A]">
              Main Menu
            </p>

            <div className="space-y-1.5">
              {/* DASHBOARD */}
              <Link
                to="/mechanic/dashboard"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center justify-between rounded-2xl border border-[#0D3B38]/20 bg-[#0D3B38] p-3.5 text-white shadow-sm transition"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAB308] text-[#141413]">
                    <BriefcaseBusiness size={18} />
                  </div>
                  <span className="text-sm font-extrabold">Dashboard</span>
                </div>
                <ChevronRight size={17} className="text-[#EAB308]" />
              </Link>

              {/* BOOKING REQUESTS */}
              <Link
                to="/mechanic/bookings"
                onClick={() => setIsMenuOpen(false)}
                className="group flex items-center justify-between rounded-2xl p-3.5 text-[#3F3F46] transition-all duration-200 hover:translate-x-1 hover:bg-white hover:text-[#0D3B38]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2DFD7] bg-white text-[#3F3F46] transition-colors group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]">
                    <ClipboardList size={18} />
                  </div>
                  <span className="text-sm font-bold">Booking Requests</span>
                </div>
                <ChevronRight
                  size={17}
                  className="text-[#A1A1AA] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0D3B38]"
                />
              </Link>

              {/* MY BOOKINGS */}
              <Link
                to="/mechanic/my-bookings"
                onClick={() => setIsMenuOpen(false)}
                className="group flex items-center justify-between rounded-2xl p-3.5 text-[#3F3F46] transition-all duration-200 hover:translate-x-1 hover:bg-white hover:text-[#0D3B38]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2DFD7] bg-white text-[#3F3F46] transition-colors group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]">
                    <CalendarDays size={18} />
                  </div>
                  <span className="text-sm font-bold">My Bookings</span>
                </div>
                <ChevronRight
                  size={17}
                  className="text-[#A1A1AA] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0D3B38]"
                />
              </Link>

              {/* MY PROFILE */}
              <Link
                to="/profile"
                onClick={() => setIsMenuOpen(false)}
                className="group flex items-center justify-between rounded-2xl p-3.5 text-[#3F3F46] transition-all duration-200 hover:translate-x-1 hover:bg-white hover:text-[#0D3B38]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2DFD7] bg-white text-[#3F3F46] transition-colors group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]">
                    <UserRound size={18} />
                  </div>
                  <span className="text-sm font-bold">My Profile</span>
                </div>
                <ChevronRight
                  size={17}
                  className="text-[#A1A1AA] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0D3B38]"
                />
              </Link>
            </div>

            <div className="my-5 border-t border-[#E2DFD7]" />

            {/* SESSION */}
            <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[1.5px] text-[#71717A]">
              Session
            </p>

            {/* LOGOUT */}
            <button
              type="button"
              onClick={handleLogout}
              disabled={logoutLoading}
              className="flex w-full items-center gap-3 rounded-2xl border border-rose-200/80 bg-rose-50/70 p-3.5 text-rose-600 transition-all duration-200 hover:bg-rose-600 hover:text-white disabled:opacity-60"
            >
              {logoutLoading ? (
                <Loader2 size={19} className="animate-spin" />
              ) : (
                <LogOut size={19} />
              )}

              <span className="text-sm font-extrabold">
                {logoutLoading ? "Logging out..." : "Logout"}
              </span>
            </button>
          </div>

          {/* FOOTER */}
          <div className="border-t border-[#E2DFD7] bg-white p-4 text-center">
            <p className="text-xs font-semibold text-[#71717A]">
              FixNear Mechanic Panel
            </p>
          </div>
        </aside>

        {/* ======================================
            MAIN DASHBOARD CONTENT
        ====================================== */}
        <main className="relative z-10 mx-auto max-w-[1550px] px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
          {/* ======================================
              HERO WELCOME BANNER
          ====================================== */}
          <section className="md-wave-1 relative mb-8 overflow-hidden rounded-3xl border border-[#EAB308]/30 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] p-6 text-white shadow-[0_24px_55px_rgba(13,59,56,0.24)] sm:p-8">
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
            <div className="pointer-events-none absolute -bottom-24 right-[28%] h-52 w-52 rounded-full bg-[#EAB308]/15 blur-2xl" />

            <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#EAB308]/40 bg-white/[0.07] px-3.5 py-1.5 backdrop-blur-xs">
                  <Sparkles
                    size={13}
                    className="animate-spin text-[#EAB308]"
                    style={{ animationDuration: "6s" }}
                  />
                  <span className="text-[10px] font-extrabold uppercase tracking-[1.8px] text-[#EAB308]">
                    Mechanic Command Center
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-[34px]">
                  Welcome back,{" "}
                  <span className="bg-gradient-to-r from-[#FACC15] via-[#EAB308] to-[#F59E0B] bg-clip-text text-transparent">
                    {userName}
                  </span>
                </h1>

                <p className="mt-2 max-w-xl text-xs font-medium leading-6 text-white/75 sm:text-sm">
                  Track your completed jobs, monitor monthly and yearly
                  earnings, and keep your customer satisfaction rating soaring.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-xs font-bold backdrop-blur-xs">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    Mechanic Dashboard Live
                  </div>

                  {dashboardStatus?.isApproved && (
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#EAB308]/35 bg-white/[0.08] px-3.5 py-1.5 text-xs font-bold backdrop-blur-xs">
                      <ShieldCheck size={14} className="text-[#EAB308]" />
                      Verified Partner
                    </div>
                  )}
                </div>
              </div>

              {/* QUICK ACTION BUTTONS */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/mechanic/bookings")}
                  className="md-shine group relative inline-flex h-12 items-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#D97706] via-[#EAB308] to-[#FACC15] px-5 text-sm font-extrabold text-[#141413] shadow-[0_12px_28px_rgba(234,179,8,0.32)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-95"
                >
                  <ClipboardList size={17} />
                  <span>New Requests</span>
                  {pendingBookings > 0 && (
                    <span className="rounded-full bg-[#0D3B38] px-2 py-0.5 text-[11px] font-extrabold text-[#EAB308]">
                      {pendingBookings}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/mechanic/my-bookings")}
                  className="inline-flex h-12 items-center gap-2 rounded-2xl border border-[#EAB308]/40 bg-white/[0.09] px-5 text-sm font-extrabold text-white backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 active:scale-95"
                >
                  <CalendarDays size={17} className="text-[#EAB308]" />
                  <span>My Bookings</span>
                </button>
              </div>
            </div>
          </section>

          {/* SYNCING INDICATOR */}
          {isDashboardLoading && (
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#0D3B38]/20 bg-white px-4 py-2 text-xs font-extrabold text-[#0D3B38] shadow-2xs">
              <Loader2 size={15} className="animate-spin text-[#D97706]" />
              Syncing latest dashboard metrics...
            </div>
          )}

          {/* ======================================
              TOP 3 HERO KPI CARDS (EARNINGS + RATING)
          ====================================== */}
          <section className="md-wave-2 mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {/* ONE MONTH EARNINGS */}
            <div className="group relative overflow-hidden rounded-3xl border border-[#EAB308]/35 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] p-6 text-white shadow-[0_16px_38px_rgba(13,59,56,0.24)] transition-all duration-300 hover:-translate-y-1">
              <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full bg-[#EAB308]/10 transition-transform duration-300 group-hover:scale-125" />

              <div className="relative flex items-start justify-between">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#EAB308]">
                    Last 1 Month Earnings
                  </p>

                  <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                    {formatCurrency(monthlyEarning)}
                  </h2>

                  <p className="mt-3 text-xs font-medium text-white/75">
                    Revenue from recent completed jobs
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EAB308]/35 bg-white/10 text-[#EAB308] backdrop-blur-xs">
                  <Wallet size={24} />
                </div>
              </div>

              <div className="relative mt-6 flex items-center gap-2 border-t border-white/15 pt-4 text-xs font-bold text-[#FACC15]">
                <TrendingUp size={16} />
                <span>
                  {oneMonthEarnings?.totalCompletedJobs || 0} completed jobs
                  this month
                </span>
              </div>
            </div>

            {/* TWELVE MONTH EARNINGS */}
            <div className="group relative overflow-hidden rounded-3xl border border-[#E2DFD7] bg-white p-6 shadow-[0_10px_30px_rgba(13,59,56,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#0D3B38]/45 hover:shadow-lg">
              <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#F1F6F4] transition-transform duration-300 group-hover:scale-125" />

              <div className="relative flex items-start justify-between">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#71717A]">
                    Last 12 Months Earnings
                  </p>

                  <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#141413] sm:text-4xl">
                    {formatCurrency(yearlyEarning)}
                  </h2>

                  <p className="mt-3 text-xs font-medium text-[#71717A]">
                    Annual cumulative earnings overview
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308] transition-colors group-hover:bg-[#134E4A]">
                  <IndianRupee size={24} />
                </div>
              </div>

              <div className="relative mt-6 flex items-center gap-2 border-t border-[#E2DFD7]/70 pt-4 text-xs font-extrabold text-emerald-700">
                <TrendingUp size={16} />
                <span>
                  {twelveMonthEarnings?.totalCompletedJobs || 0} total completed
                  jobs
                </span>
              </div>
            </div>

            {/* AVERAGE RATING */}
            <div className="group relative overflow-hidden rounded-3xl border border-[#E2DFD7] bg-white p-6 shadow-[0_10px_30px_rgba(13,59,56,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D97706]/50 hover:shadow-lg md:col-span-2 xl:col-span-1">
              <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-amber-50 transition-transform duration-300 group-hover:scale-125" />

              <div className="relative flex items-start justify-between">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#71717A]">
                    Average Rating
                  </p>

                  <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#141413] sm:text-4xl">
                    {Number(averageRating).toFixed(1)}
                    <span className="text-lg font-bold text-[#71717A]">
                      {" "}
                      / 5.0
                    </span>
                  </h2>

                  <p className="mt-3 text-xs font-medium text-[#71717A]">
                    Overall customer satisfaction score
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-[#D97706] transition-colors group-hover:bg-[#EAB308] group-hover:text-[#141413]">
                  <Star size={24} fill="currentColor" />
                </div>
              </div>

              <div className="relative mt-6 flex items-center gap-2 border-t border-[#E2DFD7]/70 pt-4 text-xs font-bold text-[#3F3F46]">
                <Award size={16} className="text-[#D97706]" />
                <span>Based on {totalReviews} verified customer reviews</span>
              </div>
            </div>
          </section>

          {/* ======================================
              BOOKING STATISTICS (4 STAT CARDS)
          ====================================== */}
          <section className="md-wave-3 mb-8">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-[#141413] sm:text-xl">
                  Booking Statistics
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                  Your overall service booking performance
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  title: "Total Bookings",
                  value: totalBookings,
                  subtitle: "All-time requests",
                  icon: BriefcaseBusiness,
                  badgeBg:
                    "bg-[#F1F6F4] text-[#0D3B38] group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]",
                  orbBg: "bg-[#F1F6F4]",
                  borderHover: "hover:border-[#0D3B38]/50",
                },
                {
                  title: "Completed Jobs",
                  value: completedJobs,
                  subtitle: "Successfully delivered",
                  icon: CheckCircle2,
                  badgeBg:
                    "bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white",
                  orbBg: "bg-emerald-50",
                  borderHover: "hover:border-emerald-400",
                },
                {
                  title: "Pending Bookings",
                  value: pendingBookings,
                  subtitle: "Awaiting your response",
                  icon: Clock,
                  badgeBg:
                    "bg-amber-50 text-[#D97706] group-hover:bg-[#EAB308] group-hover:text-[#141413]",
                  orbBg: "bg-amber-50",
                  borderHover: "hover:border-[#D97706]/60",
                },
                {
                  title: "Active Jobs",
                  value: activeJobs,
                  subtitle: "Accepted & in progress",
                  icon: Wrench,
                  badgeBg:
                    "bg-[#0D3B38] text-[#EAB308] group-hover:bg-[#134E4A] group-hover:text-[#FACC15]",
                  orbBg: "bg-[#F1F6F4]",
                  borderHover: "hover:border-[#134E4A]/50",
                },
              ].map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    key={index}
                    className={`group relative overflow-hidden rounded-3xl border border-[#E2DFD7] bg-white p-5 shadow-[0_10px_30px_rgba(13,59,56,0.05)] transition-all duration-250 hover:-translate-y-1 ${item.borderHover} hover:shadow-lg`}
                  >
                    <div
                      className={`absolute -right-8 -top-8 h-28 w-28 rounded-full ${item.orbBg} transition-transform duration-300 group-hover:scale-125`}
                    />

                    <div className="relative flex items-center justify-between">
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#71717A]">
                          {item.title}
                        </p>

                        <h3 className="mt-2 text-3xl font-extrabold text-[#141413]">
                          {item.value}
                        </h3>

                        <p className="mt-2 text-xs font-semibold text-[#71717A]">
                          {item.subtitle}
                        </p>
                      </div>

                      <div
                        className={`flex h-13 w-13 items-center justify-center rounded-2xl transition-all duration-250 group-hover:scale-110 ${item.badgeBg}`}
                      >
                        <Icon size={23} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ======================================
              EARNINGS ANALYTICS GRAPHS
          ====================================== */}
          <section className="md-wave-4 mb-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* FIRST GRAPH - LAST 1 MONTH */}
            <div className="rounded-3xl border border-[#E2DFD7] bg-white p-6 shadow-[0_10px_30px_rgba(13,59,56,0.05)]">
              <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-[#141413]">
                    Last 1 Month Earnings
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                    Your earnings performance in the past 30 days
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-[#D97706]">
                  <BarChart3 size={21} />
                </div>
              </div>

              <div className="mb-5 rounded-2xl border border-[#EAB308]/35 bg-gradient-to-r from-[#FAF9F6] to-amber-50/60 px-4 py-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
                  Total Monthly Revenue
                </p>
                <h3 className="mt-1 text-2xl font-extrabold text-[#0D3B38]">
                  {formatCurrency(monthlyEarning)}
                </h3>
              </div>

              <div className="h-[260px] w-full">
                {oneMonthEarningsLoading ? (
                  <div className="flex h-full items-center justify-center gap-2 text-sm font-bold text-[#0D3B38]">
                    <Loader2
                      size={20}
                      className="animate-spin text-[#D97706]"
                    />
                    Loading graph...
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={monthlyChartData}
                      margin={{ top: 15, right: 10, left: 0, bottom: 5 }}
                    >
                      <defs>
                        <linearGradient
                          id="oneMonthBarGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="#D97706" />
                          <stop offset="100%" stopColor="#EAB308" />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#E2DFD7"
                      />

                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "#71717A",
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      />

                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "#71717A",
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                        tickFormatter={(value) => `₹${value}`}
                      />

                      <Tooltip
                        cursor={{ fill: "#F1F6F4", radius: 12 }}
                        content={<CustomEarningsTooltip />}
                      />

                      <Bar
                        dataKey="earning"
                        fill="url(#oneMonthBarGrad)"
                        radius={[12, 12, 0, 0]}
                        barSize={72}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E2DFD7]/70 pt-4">
                <span className="text-xs font-bold text-[#71717A]">
                  Completed Jobs
                </span>
                <span className="rounded-full border border-[#0D3B38]/20 bg-[#F1F6F4] px-3 py-1 text-xs font-extrabold text-[#0D3B38]">
                  {oneMonthEarnings?.totalCompletedJobs || 0} Jobs
                </span>
              </div>
            </div>

            {/* SECOND GRAPH - LAST 12 MONTHS */}
            <div className="rounded-3xl border border-[#E2DFD7] bg-white p-6 shadow-[0_10px_30px_rgba(13,59,56,0.05)]">
              <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-[#141413]">
                    Last 12 Months Earnings
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                    Month-over-month revenue trajectory
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308]">
                  <TrendingUp size={21} />
                </div>
              </div>

              <div className="mb-5 rounded-2xl border border-[#0D3B38]/15 bg-gradient-to-r from-[#F1F6F4] to-[#FAF9F6] px-4 py-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
                  Total Annual Revenue
                </p>
                <h3 className="mt-1 text-2xl font-extrabold text-[#0D3B38]">
                  {formatCurrency(yearlyEarning)}
                </h3>
              </div>

              <div className="h-[260px] w-full">
                {twelveMonthEarningsLoading ? (
                  <div className="flex h-full items-center justify-center gap-2 text-sm font-bold text-[#0D3B38]">
                    <Loader2
                      size={20}
                      className="animate-spin text-[#D97706]"
                    />
                    Loading graph...
                  </div>
                ) : chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 15, right: 10, left: 0, bottom: 5 }}
                    >
                      <defs>
                        <linearGradient
                          id="twelveMonthBarGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="#0D3B38" />
                          <stop offset="100%" stopColor="#134E4A" />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#E2DFD7"
                      />

                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "#71717A",
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      />

                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "#71717A",
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                        tickFormatter={(value) =>
                          `₹${value >= 1000 ? `${value / 1000}k` : value}`
                        }
                      />

                      <Tooltip
                        cursor={{ fill: "#F1F6F4", radius: 8 }}
                        content={<CustomEarningsTooltip />}
                      />

                      <Bar
                        dataKey="earning"
                        fill="url(#twelveMonthBarGrad)"
                        radius={[9, 9, 0, 0]}
                        barSize={28}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-[#71717A]">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308]">
                      <TrendingUp size={28} />
                    </div>

                    <p className="text-sm font-extrabold text-[#141413]">
                      No earnings data available
                    </p>

                    <p className="mt-1 text-xs font-medium text-[#71717A]">
                      Completed booking earnings will appear here.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E2DFD7]/70 pt-4">
                <span className="text-xs font-bold text-[#71717A]">
                  Completed Jobs
                </span>
                <span className="rounded-full border border-[#0D3B38]/20 bg-[#F1F6F4] px-3 py-1 text-xs font-extrabold text-[#0D3B38]">
                  {twelveMonthEarnings?.totalCompletedJobs || 0} Jobs
                </span>
              </div>
            </div>
          </section>

          {/* ======================================
              BOOKING SUMMARY & CUSTOMER REVIEWS
          ====================================== */}
          <section className="md-wave-5 mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* BOOKING SUMMARY WITH PROPORTIONAL BARS */}
            <div className="rounded-3xl border border-[#E2DFD7] bg-white p-6 shadow-[0_10px_30px_rgba(13,59,56,0.05)] lg:col-span-1">
              <div className="mb-5">
                <h2 className="text-lg font-extrabold text-[#141413]">
                  Booking Summary
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                  Distribution across all booking states
                </p>
              </div>

              <div className="space-y-4">
                {[
                  {
                    label: "Completed",
                    value: completedJobs,
                    icon: CheckCircle2,
                    badge: "bg-emerald-50 text-emerald-700",
                    bar: "bg-emerald-600",
                  },
                  {
                    label: "Pending",
                    value: pendingBookings,
                    icon: Clock,
                    badge: "bg-amber-50 text-[#D97706]",
                    bar: "bg-[#EAB308]",
                  },
                  {
                    label: "Active Jobs",
                    value: activeJobs,
                    icon: Wrench,
                    badge: "bg-[#F1F6F4] text-[#0D3B38]",
                    bar: "bg-[#0D3B38]",
                  },
                  {
                    label: "Cancelled",
                    value: cancelledJobs,
                    icon: XCircle,
                    badge: "bg-rose-50 text-rose-600",
                    bar: "bg-rose-500",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  const pct =
                    totalBookings > 0
                      ? Math.round((item.value / totalBookings) * 100)
                      : 0;

                  return (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-[#E2DFD7]/80 bg-[#FAF9F6] p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.badge}`}
                          >
                            <Icon size={17} />
                          </span>

                          <span className="text-xs font-extrabold text-[#3F3F46] sm:text-sm">
                            {item.label}
                          </span>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-extrabold text-[#141413]">
                            {item.value}
                          </span>
                          <span className="ml-1.5 text-[11px] font-bold text-[#71717A]">
                            ({pct}%)
                          </span>
                        </div>
                      </div>

                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2DFD7]/70">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${item.bar}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CUSTOMER REVIEW STATISTICS */}
            <div className="rounded-3xl border border-[#E2DFD7] bg-white p-6 shadow-[0_10px_30px_rgba(13,59,56,0.05)] lg:col-span-2">
              <div className="mb-6">
                <h2 className="text-lg font-extrabold text-[#141413]">
                  Customer Reviews Breakdown
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                  Star distribution across all rated services
                </p>
              </div>

              <div className="flex flex-col gap-7 sm:flex-row sm:items-center">
                <div className="flex flex-col items-center justify-center rounded-3xl border border-[#EAB308]/40 bg-gradient-to-br from-[#F1F6F4] via-amber-50/60 to-white p-6 sm:w-1/3">
                  <h3 className="text-4xl font-extrabold text-[#141413]">
                    {Number(averageRating).toFixed(1)}
                  </h3>

                  <div className="my-3 flex gap-1">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        size={17}
                        fill={
                          index < Math.round(averageRating) ? "#EAB308" : "none"
                        }
                        className="text-[#D97706]"
                      />
                    ))}
                  </div>

                  <p className="text-xs font-bold text-[#3F3F46]">
                    Based on {totalReviews} reviews
                  </p>
                </div>

                <div className="w-full flex-1 space-y-3.5">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = starCounts[star];
                    const percentage =
                      totalReviews > 0 ? (count / totalReviews) * 100 : 0;

                    return (
                      <div key={star} className="flex items-center gap-3">
                        <span className="flex w-10 items-center gap-1 text-xs font-extrabold text-[#3F3F46]">
                          {star}
                          <Star
                            size={13}
                            className="text-[#D97706]"
                            fill="#EAB308"
                          />
                        </span>

                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#F1F6F4]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#D97706] via-[#EAB308] to-[#FACC15] transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>

                        <span className="w-8 text-right text-xs font-extrabold text-[#71717A]">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* ======================================
              RECENT REVIEWS FEED
          ====================================== */}
          <section className="rounded-3xl border border-[#E2DFD7] bg-white p-6 shadow-[0_10px_30px_rgba(13,59,56,0.05)]">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-[#141413] sm:text-xl">
                  Recent Reviews
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                  Latest written feedback from your customers
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-[#D97706]">
                <Star size={21} fill="currentColor" />
              </div>
            </div>

            {recentReviewsLoading ? (
              <div className="flex justify-center py-12 text-[#0D3B38]">
                <Loader2 size={26} className="animate-spin text-[#D97706]" />
              </div>
            ) : recentReviews?.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {recentReviews.map((review, index) => (
                  <div
                    key={review._id || index}
                    className="group rounded-2xl border border-[#E2DFD7] bg-[#FAF9F6] p-4.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38]/40 hover:bg-white hover:shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#EAB308]/40 bg-gradient-to-br from-[#0D3B38] to-[#134E4A] text-sm font-extrabold text-[#EAB308] shadow-2xs">
                          {review.user?.profilePhoto ? (
                            <img
                              src={review.user.profilePhoto}
                              alt={review.user.name || "Customer"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            (review.user?.name || "U").charAt(0).toUpperCase()
                          )}
                        </div>

                        <div>
                          <h3 className="text-sm font-extrabold text-[#141413]">
                            {review.user?.name || "Customer"}
                          </h3>

                          <span className="mt-0.5 inline-block rounded-md border border-[#0D3B38]/15 bg-[#F1F6F4] px-2 py-0.5 text-[11px] font-bold text-[#0D3B38]">
                            {review.booking?.service || "Service Review"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 rounded-full border border-[#EAB308]/45 bg-amber-50/80 px-2.5 py-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={13}
                            fill={i < (review.rating || 0) ? "#EAB308" : "none"}
                            className={
                              i < (review.rating || 0)
                                ? "text-[#D97706]"
                                : "text-[#D4D4D8]"
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <p className="mt-3 text-xs font-medium leading-6 text-[#3F3F46] sm:text-sm">
                      "
                      {review.comment ||
                        review.review ||
                        "No written feedback."}
                      "
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#E2DFD7] py-12 text-center">
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-[#D97706]">
                  <Star size={28} />
                </div>

                <p className="text-sm font-extrabold text-[#141413]">
                  No reviews yet
                </p>

                <p className="mt-1 text-xs font-medium text-[#71717A]">
                  Customer reviews will appear here after completed services.
                </p>
              </div>
            )}
          </section>

          {/* ======================================
              FOOTER
          ====================================== */}
          <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#E2DFD7] py-6 text-center sm:flex-row sm:text-left">
            <p className="text-xs font-semibold text-[#71717A]">
              © {new Date().getFullYear()}{" "}
              <span className="font-extrabold text-[#0D3B38]">FixNear</span>
              <span className="font-extrabold text-[#EAB308]">.</span> All
              rights reserved.
            </p>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => navigate("/mechanic/bookings")}
                className="text-xs font-extrabold text-[#3F3F46] transition hover:text-[#0D3B38]"
              >
                Pending Requests
              </button>
              <span className="text-[#D4D4D8]">•</span>
              <button
                type="button"
                onClick={() => navigate("/mechanic/my-bookings")}
                className="text-xs font-extrabold text-[#3F3F46] transition hover:text-[#0D3B38]"
              >
                My Bookings
              </button>
            </div>
          </footer>
        </main>
      </div>
    </>
  );
};
