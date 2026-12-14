import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";

import { getAdminDashboardAdminThunks } from "../../../Store/Admin/Dashboard/AdminDashBoardApi";

import {
  Users,
  Wrench,
  CalendarCheck,
  Clock,
  CheckCircle,
  XCircle,
  ArrowUpRight,
  TrendingUp,
  Activity,
  ClipboardList,
  Menu,
  X,
  Bell,
  LayoutDashboard,
  Settings,
  ChevronRight,
  ShieldCheck,
  Home,
  BarChart3,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LabelList,
} from "recharts";

// ================= COLORS =================

const chartColors = [
  "#EAB308", // Pending (Metallic Gold)
  "#0D3B38", // Accepted (Deep Forest Teal)
  "#0EA5E9", // In Progress
  "#10B981", // Completed
  "#EF4444", // Cancelled
  "#64748B", // Rejected
];

const statusStyles = {
  pending: {
    badge: "border-[#EAB308]/50 bg-[#FEFCE8] text-[#B45309]",
    dot: "bg-[#EAB308]",
  },
  accepted: {
    badge: "border-[#0D3B38]/25 bg-[#F0F5F3] text-[#0D3B38]",
    dot: "bg-[#0D3B38]",
  },
  "in-progress": {
    badge: "border-sky-200 bg-sky-50 text-sky-700",
    dot: "bg-[#0EA5E9]",
  },
  completed: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  cancelled: {
    badge: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
  rejected: {
    badge: "border-slate-200 bg-slate-100 text-slate-600",
    dot: "bg-slate-500",
  },
};

// ================= TREND CHART =================

const BookingTrendChart = ({
  title,
  subtitle,
  data = [],
  labelKey,
  icon: Icon,
  variant = "teal",
}) => {
  const total = data.reduce((sum, item) => sum + Number(item.bookings || 0), 0);
  const hasData = data.some((item) => Number(item.bookings || 0) > 0);
  const isGold = variant === "gold";

  return (
    <div className="fx-admin-card-shine group rounded-[24px] border border-[#0D3B38]/14 bg-white p-5 shadow-[0_12px_30px_-10px_rgba(13,59,56,0.1)] transition-all duration-300 hover:-translate-y-1 hover:border-[#EAB308]/65 hover:shadow-[0_20px_44px_-12px_rgba(13,59,56,0.18)] sm:p-6">
      <div className="relative z-[1] mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold tracking-tight text-[#141413] sm:text-lg">
            {title}
          </h3>
          <p className="mt-0.5 text-xs font-medium text-[#71717A]">
            {subtitle}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 ${
            isGold
              ? "border-[#EAB308]/50 bg-[#FEFCE8] text-[#B45309]"
              : "border-[#EAB308]/40 bg-[#0D3B38] text-[#EAB308]"
          }`}
        >
          <Icon size={20} />
        </div>
      </div>

      <div className="relative z-[1] mb-4 flex items-center justify-between rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] px-4 py-3 transition-colors duration-200 group-hover:border-[#EAB308]/40">
        <div>
          <p className="text-xs font-extrabold text-[#141413]">
            Total Bookings
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-[#71717A]">
            {title === "Monthly Bookings"
              ? "Current year performance"
              : "All recorded years"}
          </p>
        </div>

        <h3
          className={`text-2xl font-extrabold transition-transform duration-300 group-hover:scale-105 ${
            isGold ? "text-[#B45309]" : "text-[#0D3B38]"
          }`}
        >
          {total.toLocaleString("en-IN")}
        </h3>
      </div>

      <div className="relative z-[1] h-48">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 22, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E2DA"
              />

              <XAxis
                dataKey={labelKey}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#141413", fontSize: 11, fontWeight: 700 }}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#71717A", fontSize: 10, fontWeight: 600 }}
              />

              <Tooltip
                cursor={{ fill: "#FAF9F6", radius: 8 }}
                formatter={(value) => [`${value} Bookings`, "Total"]}
                contentStyle={{
                  borderRadius: "14px",
                  border: "1px solid rgba(13, 59, 56, 0.18)",
                  backgroundColor: "#FFFFFF",
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#141413",
                  boxShadow: "0 14px 30px rgba(13, 59, 56, 0.14)",
                }}
              />

              <Bar
                dataKey="bookings"
                fill={isGold ? "#D97706" : "#0D3B38"}
                radius={[8, 8, 2, 2]}
                barSize={26}
              >
                <LabelList
                  dataKey="bookings"
                  position="top"
                  fill={isGold ? "#B45309" : "#0D3B38"}
                  fontSize={11}
                  fontWeight={800}
                  formatter={(value) => (value > 0 ? value : "")}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#0D3B38]/20 bg-[#FAF9F6] text-[#71717A]">
            <BarChart3 size={30} className="mb-2 text-[#0D3B38]/40" />
            <p className="text-sm font-semibold">No booking data available</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ================= MAIN DASHBOARD =================

export const AdminDashBoard = () => {
  const dispatch = useDispatch();
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { dashboard, dashboardLoading, error } = useSelector(
    (state) => state.AdminDashBoardReducer,
  );

  const { user } = useSelector((state) => state.userReducer);

  useEffect(() => {
    dispatch(getAdminDashboardAdminThunks());
  }, [dispatch]);

  // Escape key closes drawer
  useEffect(() => {
    if (!isSidebarOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsSidebarOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSidebarOpen]);

  const stats = dashboard?.statistics || {};
  const monthlyData = dashboard?.monthlyBookings || [];
  const yearlyData = dashboard?.yearlyBookings || [];
  const recentBookings = dashboard?.recentBookings || [];

  const adminName = user?.name || "Admin";
  const adminInitial = adminName.charAt(0).toUpperCase();

  // ================= STATISTICS =================

  const cards = [
    {
      title: "Total Users",
      value: stats.totalUsers || 0,
      icon: Users,
      iconBg: "border-[#0D3B38]/15 bg-[#FAF9F6] text-[#0D3B38]",
      accent: "from-[#0D3B38] to-[#134E4A]",
      link: "/admin/users",
      description: "Registered customers",
    },
    {
      title: "Total Mechanics",
      value: stats.totalMechanics || 0,
      icon: Wrench,
      iconBg: "border-[#EAB308]/50 bg-[#FEFCE8] text-[#B45309]",
      accent: "from-[#D97706] via-[#EAB308] to-[#FACC15]",
      link: "/admin/mechanics",
      description: "Verified service providers",
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings || 0,
      icon: CalendarCheck,
      iconBg: "border-[#0D3B38]/15 bg-[#FAF9F6] text-[#0D3B38]",
      accent: "from-[#072422] via-[#0D3B38] to-[#134E4A]",
      link: "/admin/bookings",
      description: "All service bookings",
    },
    {
      title: "Pending Bookings",
      value: stats.pendingBookings || 0,
      icon: Clock,
      iconBg: "border-[#EAB308]/50 bg-[#FEFCE8] text-[#B45309]",
      accent: "from-[#EAB308] to-[#D97706]",
      link: "/admin/bookings?status=pending",
      description: "Waiting for action",
    },
  ];

  // ================= STATUS CARDS =================

  const statusCards = [
    {
      title: "Completed",
      value: stats.completedBookings || 0,
      icon: CheckCircle,
      color: "border-emerald-200 bg-emerald-50 text-emerald-600",
      border: "border-[#0D3B38]/14 hover:border-emerald-400",
      tag: "Finished jobs",
    },
    {
      title: "In Progress",
      value: stats.inProgressBookings || 0,
      icon: Activity,
      color: "border-[#EAB308]/45 bg-[#FEFCE8] text-[#B45309]",
      border: "border-[#0D3B38]/14 hover:border-[#EAB308]",
      tag: "Active repairs",
    },
    {
      title: "Cancelled",
      value: stats.cancelledBookings || 0,
      icon: XCircle,
      color: "border-rose-200 bg-rose-50 text-rose-600",
      border: "border-[#0D3B38]/14 hover:border-rose-300",
      tag: "Cancelled requests",
    },
  ];

  // ================= BOOKING STATUS =================

  const bookingData = [
    { name: "Pending", value: stats.pendingBookings || 0 },
    { name: "Accepted", value: stats.acceptedBookings || 0 },
    { name: "In Progress", value: stats.inProgressBookings || 0 },
    { name: "Completed", value: stats.completedBookings || 0 },
    { name: "Cancelled", value: stats.cancelledBookings || 0 },
    { name: "Rejected", value: stats.rejectedBookings || 0 },
  ];

  const totalBookings = bookingData.reduce((sum, item) => sum + item.value, 0);

  // ================= SIDEBAR LINKS =================

  const sidebarLinks = [
    {
      title: "Dashboard",
      icon: LayoutDashboard,
      link: "/admin/dashboard",
    },
    {
      title: "Manage Users",
      icon: Users,
      link: "/admin/users",
    },
    {
      title: "Manage Mechanics",
      icon: Wrench,
      link: "/admin/mechanics",
    },
    {
      title: "All Bookings",
      icon: ClipboardList,
      link: "/admin/bookings",
    },
  ];

  // ================= LOADING =================

  if (dashboardLoading && !dashboard) {
    return (
      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-4"
      >
        <div className="fx-admin-up flex flex-col items-center rounded-[28px] border border-[#0D3B38]/15 bg-white px-10 py-9 shadow-[0_24px_60px_-14px_rgba(13,59,56,0.18)]">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <span className="fx-admin-orbit absolute inset-0 rounded-full border-2 border-dashed border-[#EAB308]" />
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308]">
              <Wrench size={22} className="animate-pulse" />
            </div>
          </div>
          <p className="mt-4 text-sm font-extrabold text-[#141413]">
            Loading FixNear Dashboard...
          </p>
          <p className="mt-1 text-xs font-medium text-[#71717A]">
            Fetching latest platform metrics
          </p>
        </div>
      </div>
    );
  }

  // ================= ERROR =================

  if (error && !dashboard) {
    return (
      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-4"
      >
        <div className="fx-admin-up w-full max-w-sm rounded-[28px] border border-[#0D3B38]/15 bg-white p-8 text-center shadow-[0_24px_60px_-14px_rgba(13,59,56,0.18)]">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600">
            <XCircle size={30} />
          </div>
          <h3 className="text-lg font-extrabold text-[#141413]">
            Unable to load dashboard
          </h3>
          <p className="mt-1.5 text-xs font-medium leading-5 text-[#71717A]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => dispatch(getAdminDashboardAdminThunks())}
            className="fx-luxury-pill mt-6 inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-extrabold shadow-[0_10px_22px_-6px_rgba(13,59,56,0.35)]"
          >
            <RefreshCw size={15} className="text-[#EAB308]" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  // ================= UI =================

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes fxAdminFadeUp {
          0%   { opacity: 0; transform: translateY(20px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fxAdminShimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes fxAdminPing {
          0%   { transform: scale(1); opacity: 0.75; }
          80%, 100% { transform: scale(2.35); opacity: 0; }
        }
        @keyframes fxAdminOrbFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50%      { transform: translateY(-12px) scale(1.04); }
        }
        @keyframes fxAdminOrbit {
          to { transform: rotate(360deg); }
        }
        @keyframes fxAdminNavSlide {
          0%   { opacity: 0; transform: translateX(16px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes fxAdminBtnShine {
          0%   { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .fx-admin-up {
          animation: fxAdminFadeUp 0.58s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .fx-admin-ping {
          animation: fxAdminPing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        .fx-admin-orb {
          animation: fxAdminOrbFloat 7s ease-in-out infinite;
        }
        .fx-admin-orb-slow {
          animation: fxAdminOrbFloat 9s ease-in-out 2s infinite;
        }
        .fx-admin-orbit {
          animation: fxAdminOrbit 18s linear infinite;
        }
        .fx-admin-nav-in {
          animation: fxAdminNavSlide 0.36s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .fx-admin-shimmer {
          background: linear-gradient(90deg, #0D3B38, #EAB308, #FACC15, #EAB308, #0D3B38);
          background-size: 200% 100%;
          animation: fxAdminShimmer 4.2s linear infinite;
        }
        .fx-admin-hero-bg {
          background:
            radial-gradient(circle at 90% 12%, rgba(234, 179, 8, 0.25), transparent 46%),
            linear-gradient(125deg, #072422 0%, #0D3B38 55%, #134E4A 100%);
        }
        .fx-admin-dots {
          background-image: radial-gradient(rgba(234, 179, 8, 0.16) 1.2px, transparent 1.2px);
          background-size: 20px 20px;
        }
        .fx-admin-bg {
          background-color: #FAF9F6;
          background-image: radial-gradient(rgba(13, 59, 56, 0.075) 1.1px, transparent 1.1px);
          background-size: 24px 24px;
        }

        /* Luxury Pill CTA (Forest Teal -> Metallic Gold Sweep + Shimmer) */
        .fx-luxury-pill {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1.5px solid rgba(234, 179, 8, 0.6);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }
        .fx-luxury-pill::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }
        .fx-luxury-pill:hover:not(:disabled)::before {
          transform: translateX(0);
        }
        .fx-luxury-pill:hover:not(:disabled) {
          transform: translateY(-2px);
          color: #141413;
          box-shadow: 0 12px 26px -6px rgba(217, 119, 6, 0.45);
        }
        .fx-luxury-pill::after {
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
          animation: fxAdminBtnShine 3.2s infinite;
          z-index: 1;
          pointer-events: none;
        }
        .fx-luxury-pill > * {
          position: relative;
          z-index: 2;
        }

        /* Subtle Diagonal Card Sheen on Hover */
        .fx-admin-card-shine {
          position: relative;
          overflow: hidden;
        }
        .fx-admin-card-shine::after {
          content: "";
          position: absolute;
          top: 0;
          left: -130%;
          width: 55%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(234, 179, 8, 0.14),
            transparent
          );
          transform: skewX(-20deg);
          transition: left 0.7s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }
        .fx-admin-card-shine:hover::after {
          left: 165%;
        }

        @media (prefers-reduced-motion: reduce) {
          [class*="fx-admin-"], .fx-luxury-pill, .fx-luxury-pill::before, .fx-luxury-pill::after, .fx-admin-card-shine::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="fx-admin-bg relative min-h-screen overflow-x-clip text-[#141413]"
      >
        {/* Ambient Animated Orbs */}
        <div className="fx-admin-orb pointer-events-none fixed -left-28 top-28 z-0 h-96 w-96 rounded-full bg-[#0D3B38]/[0.07] blur-3xl" />
        <div className="fx-admin-orb-slow pointer-events-none fixed -right-28 bottom-20 z-0 h-96 w-96 rounded-full bg-[#EAB308]/[0.12] blur-3xl" />

        {/* ================= NAVBAR ================= */}

        <nav className="sticky top-0 z-40 border-b border-[#0D3B38]/12 bg-white/92 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-3 sm:px-6 md:px-8">
            <Link to="/" className="group flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAB308]/50 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] text-[#EAB308] shadow-[0_8px_20px_-6px_rgba(13,59,56,0.35)] transition-all duration-300 group-hover:rotate-6 group-hover:scale-105">
                <Wrench size={19} />
              </div>

              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-[#141413]">
                  Fix<span className="text-[#0D3B38]">Near</span>
                </h1>
                <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-[#B45309]">
                  Admin Panel
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-2.5 sm:gap-4">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-extrabold text-[#141413]">
                  {adminName}
                </p>
                <p className="text-[11px] font-semibold text-[#71717A]">
                  Administrator
                </p>
              </div>

              <div className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#EAB308]/55 bg-[#0D3B38] text-sm font-extrabold text-[#FEF08A] transition-transform duration-200 hover:scale-105 sm:flex">
                {adminInitial}
              </div>

              <div className="hidden h-7 w-px bg-[#0D3B38]/12 sm:block" />

              <button
                type="button"
                className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-[#0D3B38]/14 bg-[#FAF9F6] text-[#0D3B38] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#EAB308] hover:bg-[#0D3B38] hover:text-[#EAB308]"
                aria-label="Notifications"
              >
                <Bell
                  size={18}
                  className="transition-transform duration-200 group-hover:rotate-12"
                />
                <span className="fx-admin-ping absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#EAB308]" />
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#EAB308] ring-2 ring-white" />
              </button>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EAB308]/55 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] text-[#EAB308] shadow-[0_8px_20px_-6px_rgba(13,59,56,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 active:scale-95"
                aria-label="Open menu"
              >
                <Menu size={19} />
              </button>
            </div>
          </div>
          <div className="fx-admin-shimmer h-[3px]" />
        </nav>

        {/* ================= OVERLAY ================= */}

        <div
          onClick={() => setIsSidebarOpen(false)}
          className={`fixed inset-0 z-50 bg-[#072422]/50 backdrop-blur-[2px] transition-opacity duration-300 ${
            isSidebarOpen
              ? "visible opacity-100"
              : "pointer-events-none invisible opacity-0"
          }`}
        />

        {/* ================= SIDEBAR ================= */}

        <aside
          className={`fixed right-0 top-0 z-[60] flex h-full w-[290px] flex-col border-l border-[#0D3B38]/15 bg-white shadow-2xl transition-transform duration-300 ease-out sm:w-[340px] ${
            isSidebarOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="fx-admin-hero-bg relative overflow-hidden p-6 text-white">
            <div className="fx-admin-dots pointer-events-none absolute inset-0" />
            <div className="fx-admin-orbit pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full border border-dashed border-[#EAB308]/35" />

            <div className="relative mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAB308]/45 bg-white/10 text-[#EAB308] backdrop-blur-xs">
                  <ShieldCheck size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-extrabold text-white">FixNear</h2>
                  <p className="text-xs font-medium text-[#FEF08A]">
                    Admin Control Center
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-white transition hover:rotate-90 hover:bg-[#EAB308] hover:text-[#141413]"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative flex items-center gap-3 rounded-2xl border border-[#EAB308]/35 bg-white/10 p-3 backdrop-blur-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#EAB308]/60 bg-[#072422] font-extrabold text-[#EAB308]">
                {adminInitial}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-white">
                  {adminName}
                </p>
                <p className="text-xs font-medium text-white/75">
                  Super Administrator
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            <p className="mb-3 px-2 text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#71717A]">
              Main Menu
            </p>

            <div className="space-y-1.5">
              {sidebarLinks.map((item, idx) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.link;

                return (
                  <Link
                    key={item.title}
                    to={item.link}
                    onClick={() => setIsSidebarOpen(false)}
                    style={
                      isSidebarOpen
                        ? { animationDelay: `${0.06 * (idx + 1)}s` }
                        : undefined
                    }
                    className={`${
                      isSidebarOpen ? "fx-admin-nav-in" : ""
                    } group flex items-center justify-between rounded-2xl border px-3.5 py-3 transition-all duration-200 hover:translate-x-1 ${
                      isActive
                        ? "border-[#EAB308]/55 bg-[#0D3B38] text-white shadow-[0_8px_18px_-6px_rgba(13,59,56,0.3)]"
                        : "border-transparent text-[#141413] hover:border-[#0D3B38]/12 hover:bg-[#FAF9F6] hover:text-[#0D3B38]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        size={18}
                        className={`transition-transform duration-200 group-hover:scale-110 ${
                          isActive
                            ? "text-[#EAB308]"
                            : "text-[#71717A] group-hover:text-[#0D3B38]"
                        }`}
                      />
                      <span className="text-sm font-bold">{item.title}</span>
                    </div>

                    <ChevronRight
                      size={16}
                      className={`transition-transform duration-200 group-hover:translate-x-1 ${
                        isActive ? "text-[#FEF08A]" : "opacity-40"
                      }`}
                    />
                  </Link>
                );
              })}
            </div>

            <div className="my-5 h-px bg-[#0D3B38]/10" />

            <p className="mb-3 px-2 text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#71717A]">
              Other
            </p>

            <div className="space-y-1.5">
              <Link
                to="/"
                onClick={() => setIsSidebarOpen(false)}
                className="group flex items-center gap-3 rounded-2xl px-3.5 py-3 text-[#141413] transition-all duration-200 hover:translate-x-1 hover:bg-[#FAF9F6] hover:text-[#0D3B38]"
              >
                <Home
                  size={18}
                  className="text-[#71717A] transition-transform duration-200 group-hover:scale-110"
                />
                <span className="text-sm font-bold">Visit Website</span>
              </Link>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                className="group flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-[#141413] transition-all duration-200 hover:translate-x-1 hover:bg-[#FAF9F6] hover:text-[#0D3B38]"
              >
                <Settings
                  size={18}
                  className="text-[#71717A] transition-transform duration-300 group-hover:rotate-45"
                />
                <span className="text-sm font-bold">Settings</span>
              </button>
            </div>

            <div className="mt-6 rounded-2xl border border-[#EAB308]/40 bg-[#FAF9F6] p-4">
              <div className="mb-1.5 flex items-center gap-2 text-[#0D3B38]">
                <ShieldCheck size={17} className="text-[#D97706]" />
                <p className="text-xs font-extrabold">Admin Access</p>
              </div>

              <p className="text-xs font-medium leading-relaxed text-[#71717A]">
                Manage customers, mechanics, and service bookings from one
                unified workspace.
              </p>
            </div>
          </div>
        </aside>

        {/* ================= MAIN ================= */}

        <main className="relative z-[1] mx-auto max-w-[1400px] px-4 py-6 sm:px-6 md:px-8 md:py-8">
          {/* ================= HERO COMMAND BANNER ================= */}

          <div className="fx-admin-up fx-admin-hero-bg relative mb-7 overflow-hidden rounded-[28px] border border-[#EAB308]/35 p-6 text-white shadow-[0_24px_60px_-14px_rgba(13,59,56,0.34)] sm:p-8">
            <div className="fx-admin-dots pointer-events-none absolute inset-0" />
            <div className="fx-admin-orbit pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full border-2 border-dashed border-[#EAB308]/20" />

            <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[#EAB308]/45 bg-white/10 px-3.5 py-1 text-[11px] font-bold text-[#FEF08A] backdrop-blur-xs">
                  <span className="relative flex h-2 w-2">
                    <span className="fx-admin-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981]" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
                  </span>
                  <span>Admin</span>
                  <ChevronRight size={12} className="opacity-75" />
                  <span>Dashboard Overview</span>
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl md:text-4xl">
                  Welcome back, {adminName}
                </h1>

                <p className="mt-1.5 max-w-xl text-xs font-medium leading-5 text-white/80 sm:text-sm">
                  Monitor real-time bookings, track mechanic activity, and keep
                  FixNear operations running smoothly.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => dispatch(getAdminDashboardAdminThunks())}
                  disabled={dashboardLoading}
                  className="group inline-flex items-center gap-2 rounded-full border border-[#EAB308]/45 bg-white/10 px-4 py-2.5 text-xs font-extrabold text-white backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#EAB308] hover:bg-[#EAB308] hover:text-[#141413] active:scale-95 disabled:opacity-50 sm:text-sm"
                >
                  <RefreshCw
                    size={16}
                    className={`transition-transform duration-500 group-hover:rotate-180 ${
                      dashboardLoading ? "animate-spin" : ""
                    }`}
                  />
                  Refresh
                </button>

                <Link
                  to="/admin/bookings"
                  className="fx-luxury-pill group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold shadow-[0_10px_24px_rgba(13,59,56,0.3)] active:scale-95 sm:text-sm"
                >
                  <ClipboardList size={16} className="text-[#EAB308]" />
                  <span>View All Bookings</span>
                  <ArrowUpRight
                    size={16}
                    className="text-[#EAB308] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#141413]"
                  />
                </Link>
              </div>
            </div>
          </div>

          {/* ================= MAIN STATISTICS ================= */}

          <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card, idx) => {
              const Icon = card.icon;

              return (
                <Link
                  to={card.link}
                  key={card.title}
                  style={{ animationDelay: `${0.06 * (idx + 1)}s` }}
                  className="fx-admin-up fx-admin-card-shine group relative rounded-[22px] border border-[#0D3B38]/14 bg-white p-5 shadow-[0_10px_26px_-10px_rgba(13,59,56,0.1)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#EAB308]/65 hover:shadow-[0_20px_42px_-12px_rgba(13,59,56,0.18)]"
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${card.accent} transition-all duration-300 group-hover:h-1.5`}
                  />

                  <div className="relative z-[1] flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl border transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 ${card.iconBg}`}
                    >
                      <Icon size={22} />
                    </div>

                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0D3B38]/12 bg-[#FAF9F6] text-[#71717A] transition-all duration-200 group-hover:scale-105 group-hover:border-[#EAB308] group-hover:bg-[#0D3B38] group-hover:text-[#EAB308]">
                      <ArrowUpRight
                        size={16}
                        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </div>
                  </div>

                  <p className="relative z-[1] mt-4 text-[11px] font-extrabold uppercase tracking-[1.3px] text-[#71717A]">
                    {card.title}
                  </p>

                  <h2 className="relative z-[1] mt-1 text-3xl font-extrabold text-[#141413] transition-transform duration-300 group-hover:translate-x-0.5">
                    {Number(card.value).toLocaleString("en-IN")}
                  </h2>

                  <p className="relative z-[1] mt-1.5 text-xs font-medium text-[#71717A]">
                    {card.description}
                  </p>
                </Link>
              );
            })}
          </div>

          {/* ================= SECONDARY STATISTICS ================= */}

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {statusCards.map((item, idx) => {
              const Icon = item.icon;

              return (
                <Link
                  to="/admin/bookings"
                  key={item.title}
                  style={{ animationDelay: `${0.28 + idx * 0.06}s` }}
                  className={`fx-admin-up fx-admin-card-shine group flex items-center gap-4 rounded-[20px] border bg-white p-4 shadow-[0_8px_22px_-10px_rgba(13,59,56,0.08)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_16px_32px_-10px_rgba(13,59,56,0.15)] ${item.border}`}
                >
                  <div
                    className={`relative z-[1] flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-all duration-200 group-hover:rotate-3 group-hover:scale-110 ${item.color}`}
                  >
                    <Icon size={22} />
                  </div>

                  <div className="relative z-[1] min-w-0">
                    <p className="text-xs font-extrabold text-[#71717A]">
                      {item.title}
                    </p>

                    <div className="mt-0.5 flex items-baseline gap-2">
                      <h3 className="text-2xl font-extrabold text-[#141413]">
                        {Number(item.value).toLocaleString("en-IN")}
                      </h3>
                      <span className="truncate text-[11px] font-medium text-[#71717A]">
                        {item.tag}
                      </span>
                    </div>
                  </div>

                  <ArrowUpRight
                    className="relative z-[1] ml-auto shrink-0 text-[#71717A]/60 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[#0D3B38]"
                    size={18}
                  />
                </Link>
              );
            })}
          </div>

          {/* ================= ANALYTICS ================= */}

          <section className="mb-8">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-[#141413]">
                  Booking Analytics
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#71717A] sm:text-sm">
                  Monthly and yearly booking performance breakdown
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <BookingTrendChart
                title="Monthly Bookings"
                subtitle="Bookings received in each month"
                data={monthlyData}
                labelKey="month"
                icon={TrendingUp}
                variant="teal"
              />

              <BookingTrendChart
                title="Yearly Bookings"
                subtitle="Total bookings received in each year"
                data={yearlyData}
                labelKey="year"
                icon={BarChart3}
                variant="gold"
              />
            </div>
          </section>

          {/* ================= BOOKING STATUS ================= */}

          <section className="fx-admin-card-shine mb-8 rounded-[24px] border border-[#0D3B38]/14 bg-white p-5 shadow-[0_12px_30px_-10px_rgba(13,59,56,0.1)] sm:p-6">
            <div className="relative z-[1] mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-[#141413] sm:text-xl">
                  Booking Status Distribution
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#71717A] sm:text-sm">
                  Live breakdown across all service lifecycle stages
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] transition-transform duration-300 hover:rotate-12">
                <Activity size={20} />
              </div>
            </div>

            <div className="relative z-[1] grid grid-cols-1 items-center gap-6 md:grid-cols-2">
              <div className="h-64">
                {totalBookings > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={bookingData.filter((item) => item.value > 0)}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={66}
                        outerRadius={96}
                        paddingAngle={4}
                        stroke="none"
                        labelLine={false}
                        label={({ percent }) =>
                          `${(percent * 100).toFixed(0)}%`
                        }
                      >
                        {bookingData
                          .filter((item) => item.value > 0)
                          .map((item) => (
                            <Cell
                              key={item.name}
                              fill={chartColors[bookingData.indexOf(item)]}
                            />
                          ))}
                      </Pie>

                      <Tooltip
                        formatter={(value, name) => [`${value} Bookings`, name]}
                        contentStyle={{
                          borderRadius: "14px",
                          border: "1px solid rgba(13, 59, 56, 0.18)",
                          fontSize: "12px",
                          fontWeight: 700,
                          boxShadow: "0 14px 30px rgba(13, 59, 56, 0.14)",
                        }}
                      />

                      <text
                        x="50%"
                        y="46%"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#71717A"
                        fontSize="11"
                        fontWeight="600"
                      >
                        Total Bookings
                      </text>

                      <text
                        x="50%"
                        y="57%"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#141413"
                        fontSize="24"
                        fontWeight="800"
                      >
                        {totalBookings}
                      </text>
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#0D3B38]/20 bg-[#FAF9F6] text-[#71717A]">
                    <Activity size={34} className="mb-2 text-[#0D3B38]/40" />
                    <p className="text-sm font-semibold">
                      No booking data available
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {bookingData.map((item, index) => {
                  const percentage = totalBookings
                    ? ((item.value / totalBookings) * 100).toFixed(1)
                    : "0.0";

                  return (
                    <div
                      key={item.name}
                      className="group rounded-2xl border border-[#0D3B38]/10 bg-[#FAF9F6] p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#EAB308]/55 hover:bg-white hover:shadow-xs"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-3 w-3 rounded-full shadow-2xs transition-transform duration-200 group-hover:scale-125"
                            style={{ backgroundColor: chartColors[index] }}
                          />

                          <span className="text-sm font-bold text-[#141413]">
                            {item.name}
                          </span>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-extrabold text-[#141413]">
                            {item.value}
                          </span>

                          <span className="ml-2 rounded-md border border-[#0D3B38]/10 bg-white px-1.5 py-0.5 text-[11px] font-bold text-[#71717A]">
                            {percentage}%
                          </span>
                        </div>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-[#0D3B38]/10">
                        <div
                          className="h-full rounded-full transition-all duration-700 ease-out"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: chartColors[index],
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ================= RECENT BOOKINGS ================= */}

          <section className="overflow-hidden rounded-[24px] border border-[#0D3B38]/14 bg-white shadow-[0_12px_30px_-10px_rgba(13,59,56,0.1)]">
            <div className="flex flex-col gap-3 border-b border-[#0D3B38]/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h2 className="text-lg font-extrabold text-[#141413] sm:text-xl">
                  Recent Bookings
                </h2>

                <p className="mt-0.5 text-xs font-medium text-[#71717A] sm:text-sm">
                  Latest customer booking activity across FixNear
                </p>
              </div>

              <Link
                to="/admin/bookings"
                className="group inline-flex items-center gap-1.5 self-start rounded-full border border-[#0D3B38]/20 bg-[#FAF9F6] px-4 py-2 text-xs font-extrabold text-[#0D3B38] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#EAB308] hover:bg-[#0D3B38] hover:text-[#FEF08A] sm:self-auto sm:text-sm"
              >
                View All
                <ChevronRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead className="border-b border-[#0D3B38]/10 bg-[#FAF9F6]">
                  <tr className="text-[11px] font-extrabold uppercase tracking-[1.3px] text-[#71717A]">
                    <th className="px-6 py-3.5">Customer</th>
                    <th className="px-6 py-3.5">Service</th>
                    <th className="px-6 py-3.5">Price</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#0D3B38]/8">
                  {recentBookings.map((booking, idx) => {
                    const bookingStatus = booking.status || "pending";
                    const badgeConfig = statusStyles[bookingStatus] || {
                      badge: "border-slate-200 bg-slate-100 text-slate-600",
                      dot: "bg-slate-500",
                    };

                    return (
                      <tr
                        key={booking._id}
                        style={{ animationDelay: `${0.04 * (idx + 1)}s` }}
                        className="fx-admin-up group transition-all duration-200 hover:bg-[#FAF9F6]"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#EAB308]/55 bg-[#0D3B38] text-sm font-extrabold text-[#FEF08A] transition-transform duration-200 group-hover:scale-105">
                              {(booking.user?.name || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <span className="text-sm font-bold text-[#141413] transition-colors group-hover:text-[#0D3B38]">
                              {booking.user?.name || "Unknown"}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0D3B38]/12 bg-[#FAF9F6] px-3 py-1 text-xs font-semibold text-[#141413] transition-colors group-hover:border-[#EAB308]/45 group-hover:bg-white">
                            <Wrench size={12} className="text-[#D97706]" />
                            {booking.service || "Not available"}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm font-extrabold text-[#0D3B38]">
                          ₹{booking.finalPrice ?? booking.mechanicPrice ?? 0}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold capitalize ${badgeConfig.badge}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${badgeConfig.dot} ${
                                bookingStatus === "pending" ||
                                bookingStatus === "in-progress"
                                  ? "animate-pulse"
                                  : ""
                              }`}
                            />
                            {bookingStatus.replace("-", " ")}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-right">
                          <Link
                            to={`/admin/booking/${booking._id}`}
                            className="inline-flex items-center gap-1 rounded-full border border-[#0D3B38]/18 bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#0D3B38] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 group-hover:border-[#EAB308] group-hover:bg-[#0D3B38] group-hover:text-[#FEF08A]"
                          >
                            Details
                            <ArrowUpRight
                              size={14}
                              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}

                  {recentBookings.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="py-12 text-center text-[#71717A]"
                      >
                        <CalendarCheck
                          size={34}
                          className="mx-auto mb-3 text-[#0D3B38]/40"
                        />
                        <p className="text-sm font-semibold">
                          No recent bookings found
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* ================= FOOTER ================= */}

          <footer className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#0D3B38]/12 py-5 text-xs font-medium text-[#71717A] sm:flex-row">
            <p className="flex items-center gap-1.5">
              <Sparkles size={13} className="text-[#D97706]" />©{" "}
              {new Date().getFullYear()} FixNear Admin Panel. All rights
              reserved.
            </p>
            <p className="text-[11px] text-[#71717A]">
              Unified Operations & Service Analytics
            </p>
          </footer>
        </main>
      </div>
    </>
  );
};
