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
  "#F59E0B", // Pending
  "#2563EB", // Accepted
  "#0EA5E9", // In Progress
  "#10B981", // Completed
  "#EF4444", // Cancelled
  "#64748B", // Rejected
];

const statusStyles = {
  pending: {
    badge: "border-amber-200/80 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  accepted: {
    badge: "border-[#BFDBFE] bg-[#EAF2FF] text-[#1D4ED8]",
    dot: "bg-[#2563EB]",
  },
  "in-progress": {
    badge: "border-sky-200/80 bg-sky-50 text-sky-700",
    dot: "bg-[#0EA5E9]",
  },
  completed: {
    badge: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  cancelled: {
    badge: "border-rose-200/80 bg-rose-50 text-rose-700",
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
  variant = "blue",
}) => {
  const total = data.reduce((sum, item) => sum + Number(item.bookings || 0), 0);
  const hasData = data.some((item) => Number(item.bookings || 0) > 0);
  const isSky = variant === "sky";

  return (
    <div className="group rounded-[24px] border border-[#DBEAFE] bg-white p-5 shadow-[0_10px_30px_rgba(37,99,235,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#93C5FD] hover:shadow-[0_18px_40px_rgba(37,99,235,0.12)] sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="fx-admin-display text-base font-extrabold tracking-tight text-[#0B1B3A] sm:text-lg">
            {title}
          </h3>
          <p className="mt-0.5 text-xs font-medium text-[#6B7C99]">
            {subtitle}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 ${
            isSky
              ? "bg-sky-50 text-[#0EA5E9] shadow-[0_4px_12px_rgba(14,165,233,0.15)]"
              : "bg-[#EAF2FF] text-[#2563EB] shadow-[0_4px_12px_rgba(37,99,235,0.15)]"
          }`}
        >
          <Icon size={20} />
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between rounded-2xl border border-[#E4ECFA] bg-gradient-to-r from-[#F3F8FF] to-[#F8FBFF] px-4 py-3">
        <div>
          <p className="text-xs font-bold text-[#0B1B3A]">Total Bookings</p>
          <p className="mt-0.5 text-[11px] font-medium text-[#6B7C99]">
            {title === "Monthly Bookings"
              ? "Current year performance"
              : "All recorded years"}
          </p>
        </div>

        <h3
          className={`fx-admin-display text-2xl font-extrabold ${
            isSky ? "text-[#0284C7]" : "text-[#1D4ED8]"
          }`}
        >
          {total.toLocaleString("en-IN")}
        </h3>
      </div>

      <div className="h-48">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 22, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E4ECFA"
              />

              <XAxis
                dataKey={labelKey}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#506386", fontSize: 11, fontWeight: 600 }}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#8A98B3", fontSize: 10, fontWeight: 600 }}
              />

              <Tooltip
                cursor={{ fill: "#EAF2FF", radius: 8 }}
                formatter={(value) => [`${value} Bookings`, "Total"]}
                contentStyle={{
                  borderRadius: "14px",
                  border: "1px solid #BFDBFE",
                  backgroundColor: "#FFFFFF",
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "#0B1B3A",
                  boxShadow: "0 12px 30px rgba(37,99,235,0.14)",
                }}
              />

              <Bar
                dataKey="bookings"
                fill={isSky ? "#0EA5E9" : "#2563EB"}
                radius={[8, 8, 2, 2]}
                barSize={26}
              >
                <LabelList
                  dataKey="bookings"
                  position="top"
                  fill="#1D4ED8"
                  fontSize={11}
                  fontWeight={700}
                  formatter={(value) => (value > 0 ? value : "")}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#DBEAFE] bg-[#F8FAFF] text-[#8A98B3]">
            <BarChart3 size={30} className="mb-2 text-[#93C5FD]" />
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
      iconBg: "bg-[#EAF2FF] text-[#2563EB]",
      accent: "from-[#2563EB] to-[#3B82F6]",
      link: "/admin/users",
      description: "Registered customers",
    },
    {
      title: "Total Mechanics",
      value: stats.totalMechanics || 0,
      icon: Wrench,
      iconBg: "bg-sky-50 text-[#0284C7]",
      accent: "from-[#0EA5E9] to-[#38BDF8]",
      link: "/admin/mechanics",
      description: "Verified service providers",
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings || 0,
      icon: CalendarCheck,
      iconBg: "bg-indigo-50 text-indigo-600",
      accent: "from-[#1D4ED8] to-[#4F46E5]",
      link: "/admin/bookings",
      description: "All service bookings",
    },
    {
      title: "Pending Bookings",
      value: stats.pendingBookings || 0,
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
      accent: "from-amber-500 to-orange-400",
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
      color: "bg-emerald-50 text-emerald-600",
      border: "border-emerald-200/70 hover:border-emerald-300",
      tag: "Finished jobs",
    },
    {
      title: "In Progress",
      value: stats.inProgressBookings || 0,
      icon: Activity,
      color: "bg-sky-50 text-[#0284C7]",
      border: "border-[#BFDBFE] hover:border-[#60A5FA]",
      tag: "Active repairs",
    },
    {
      title: "Cancelled",
      value: stats.cancelledBookings || 0,
      icon: XCircle,
      color: "bg-rose-50 text-rose-600",
      border: "border-rose-200/70 hover:border-rose-300",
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
        style={{ fontFamily: "'DM Sans', sans-serif" }}
        className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#EAF2FF] to-[#F6F9FF] p-4"
      >
        <div className="flex flex-col items-center rounded-[28px] border border-[#DBEAFE] bg-white px-10 py-9 shadow-[0_24px_60px_rgba(37,99,235,0.14)]">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <span className="absolute inset-0 animate-spin rounded-full border-2 border-dashed border-[#93C5FD]" />
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#2563EB]">
              <Wrench size={22} className="animate-pulse" />
            </div>
          </div>
          <p className="mt-4 text-sm font-extrabold text-[#0B1B3A]">
            Loading FixNear Dashboard...
          </p>
          <p className="mt-1 text-xs font-medium text-[#6B7C99]">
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
        style={{ fontFamily: "'DM Sans', sans-serif" }}
        className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#EAF2FF] to-[#F6F9FF] p-4"
      >
        <div className="w-full max-w-sm rounded-[28px] border border-[#DBEAFE] bg-white p-8 text-center shadow-[0_24px_60px_rgba(37,99,235,0.14)]">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
            <XCircle size={30} />
          </div>
          <h3 className="text-lg font-extrabold text-[#0B1B3A]">
            Unable to load dashboard
          </h3>
          <p className="mt-1.5 text-xs font-medium leading-5 text-[#506386]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => dispatch(getAdminDashboardAdminThunks())}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] px-6 py-2.5 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  // ================= UI =================

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

        .fx-admin-display { font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; }

        @keyframes fxAdminFadeUp {
          0%   { opacity: 0; transform: translateY(18px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes fxAdminShimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes fxAdminPing {
          0%   { transform: scale(1); opacity: 0.75; }
          80%, 100% { transform: scale(2.3); opacity: 0; }
        }

        .fx-admin-up {
          animation: fxAdminFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .fx-admin-ping {
          animation: fxAdminPing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        .fx-admin-shimmer {
          background: linear-gradient(90deg, #1D4ED8, #38BDF8, #E0F2FE, #38BDF8, #1D4ED8);
          background-size: 200% 100%;
          animation: fxAdminShimmer 4s linear infinite;
        }
        .fx-admin-hero-bg {
          background:
            radial-gradient(circle at 92% 10%, rgba(125, 211, 252, 0.42), transparent 46%),
            linear-gradient(125deg, #1D4ED8 0%, #2563EB 55%, #0EA5E9 100%);
        }
        .fx-admin-dots {
          background-image: radial-gradient(rgba(255, 255, 255, 0.16) 1.2px, transparent 1.2px);
          background-size: 18px 18px;
        }
        .fx-admin-bg {
          background-color: #F3F7FF;
          background-image: radial-gradient(rgba(37, 99, 235, 0.06) 1.1px, transparent 1.1px);
          background-size: 24px 24px;
        }

        @media (prefers-reduced-motion: reduce) {
          [class*="fx-admin-"] { animation: none !important; }
        }
      `}</style>

      <div
        style={{ fontFamily: "'DM Sans', sans-serif" }}
        className="fx-admin-bg min-h-screen text-[#0B1B3A]"
      >
        {/* ================= NAVBAR ================= */}

        <nav className="sticky top-0 z-40 border-b border-[#DBEAFE]/90 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-3 sm:px-6 md:px-8">
            <Link to="/" className="group flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9] shadow-[0_8px_20px_rgba(37,99,235,0.28)] transition-transform duration-200 group-hover:scale-105">
                <Wrench className="text-white" size={20} />
              </div>

              <div>
                <h1 className="fx-admin-display text-xl font-extrabold tracking-tight text-[#0B1B3A]">
                  Fix<span className="text-[#2563EB]">Near</span>
                </h1>
                <p className="text-[10px] font-bold uppercase tracking-[2px] text-[#6B7C99]">
                  Admin Panel
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-2.5 sm:gap-4">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-extrabold text-[#0B1B3A]">
                  {adminName}
                </p>
                <p className="text-[11px] font-semibold text-[#6B7C99]">
                  Administrator
                </p>
              </div>

              <div className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#BFDBFE] bg-[#EAF2FF] font-extrabold text-[#1D4ED8] sm:flex">
                {adminInitial}
              </div>

              <div className="hidden h-7 w-px bg-[#E4ECFA] sm:block" />

              <button
                type="button"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4ECFA] bg-[#F8FAFF] text-[#506386] transition hover:border-[#BFDBFE] hover:bg-[#EAF2FF] hover:text-[#1D4ED8]"
                aria-label="Notifications"
              >
                <Bell size={19} />
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
              </button>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_8px_20px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5 active:scale-95"
                aria-label="Open menu"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
          <div className="fx-admin-shimmer h-[2px]" />
        </nav>

        {/* ================= OVERLAY ================= */}

        <div
          onClick={() => setIsSidebarOpen(false)}
          className={`fixed inset-0 z-50 bg-[#0B1B3A]/45 backdrop-blur-[2px] transition-opacity duration-300 ${
            isSidebarOpen
              ? "visible opacity-100"
              : "pointer-events-none invisible opacity-0"
          }`}
        />

        {/* ================= SIDEBAR ================= */}

        <aside
          className={`fixed right-0 top-0 z-[60] flex h-full w-[290px] flex-col bg-white shadow-2xl transition-transform duration-300 sm:w-[340px] ${
            isSidebarOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="fx-admin-hero-bg relative overflow-hidden p-6 text-white">
            <div className="fx-admin-dots pointer-events-none absolute inset-0" />

            <div className="relative mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-white/15 backdrop-blur-xs">
                  <ShieldCheck size={22} />
                </div>

                <div>
                  <h2 className="fx-admin-display text-lg font-extrabold">
                    FixNear
                  </h2>
                  <p className="text-xs font-medium text-white/80">
                    Admin Control Center
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white transition hover:rotate-90 hover:bg-white hover:text-[#1D4ED8]"
                aria-label="Close menu"
              >
                <X size={19} />
              </button>
            </div>

            <div className="relative flex items-center gap-3 rounded-2xl border border-white/20 bg-white/15 p-3 backdrop-blur-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white font-extrabold text-[#1D4ED8]">
                {adminInitial}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold">{adminName}</p>
                <p className="text-xs font-medium text-white/80">
                  Super Administrator
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            <p className="mb-3 px-2 text-[11px] font-extrabold uppercase tracking-wider text-[#8A98B3]">
              Main Menu
            </p>

            <div className="space-y-1.5">
              {sidebarLinks.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.link;

                return (
                  <Link
                    key={item.title}
                    to={item.link}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`group flex items-center justify-between rounded-xl px-3.5 py-3 transition-all ${
                      isActive
                        ? "bg-[#EAF2FF] text-[#1D4ED8] shadow-2xs"
                        : "text-[#506386] hover:bg-[#F3F8FF] hover:text-[#1D4ED8]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        size={18}
                        className={
                          isActive
                            ? "text-[#2563EB]"
                            : "text-[#8A98B3] group-hover:text-[#2563EB]"
                        }
                      />
                      <span className="text-sm font-bold">{item.title}</span>
                    </div>

                    <ChevronRight
                      size={16}
                      className={`transition-transform duration-200 group-hover:translate-x-0.5 ${
                        isActive ? "text-[#2563EB]" : "opacity-40"
                      }`}
                    />
                  </Link>
                );
              })}
            </div>

            <div className="my-5 h-px bg-[#E4ECFA]" />

            <p className="mb-3 px-2 text-[11px] font-extrabold uppercase tracking-wider text-[#8A98B3]">
              Other
            </p>

            <div className="space-y-1.5">
              <Link
                to="/"
                onClick={() => setIsSidebarOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-[#506386] transition hover:bg-[#F3F8FF] hover:text-[#1D4ED8]"
              >
                <Home size={18} className="text-[#8A98B3]" />
                <span className="text-sm font-bold">Visit Website</span>
              </Link>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-[#506386] transition hover:bg-[#F3F8FF] hover:text-[#1D4ED8]"
              >
                <Settings size={18} className="text-[#8A98B3]" />
                <span className="text-sm font-bold">Settings</span>
              </button>
            </div>

            <div className="mt-6 rounded-2xl border border-[#DBEAFE] bg-gradient-to-br from-[#EAF2FF] to-[#F6FAFF] p-4">
              <div className="mb-1.5 flex items-center gap-2 text-[#1D4ED8]">
                <ShieldCheck size={17} />
                <p className="text-xs font-extrabold">Admin Access</p>
              </div>

              <p className="text-xs font-medium leading-relaxed text-[#506386]">
                Manage customers, mechanics, and service bookings from one
                unified workspace.
              </p>
            </div>
          </div>
        </aside>

        {/* ================= MAIN ================= */}

        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 md:px-8 md:py-8">
          {/* ================= HERO COMMAND BANNER ================= */}

          <div className="fx-admin-up fx-admin-hero-bg relative mb-7 overflow-hidden rounded-[28px] p-6 text-white shadow-[0_22px_55px_rgba(37,99,235,0.24)] sm:p-8">
            <div className="fx-admin-dots pointer-events-none absolute inset-0" />

            <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[11px] font-bold backdrop-blur-xs">
                  <span className="relative flex h-2 w-2">
                    <span className="fx-admin-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  <span>Admin</span>
                  <ChevronRight size={12} className="opacity-75" />
                  <span>Dashboard Overview</span>
                </div>

                <h1 className="fx-admin-display text-2xl font-extrabold tracking-tight sm:text-3xl md:text-4xl">
                  Welcome back, {adminName}
                </h1>

                <p className="mt-1.5 max-w-xl text-xs font-medium leading-5 text-white/85 sm:text-sm">
                  Monitor real-time bookings, track mechanic activity, and keep
                  FixNear operations running smoothly.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => dispatch(getAdminDashboardAdminThunks())}
                  disabled={dashboardLoading}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/15 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white hover:text-[#1D4ED8] active:scale-95 disabled:opacity-50 sm:text-sm"
                >
                  <RefreshCw
                    size={16}
                    className={dashboardLoading ? "animate-spin" : ""}
                  />
                  Refresh
                </button>

                <Link
                  to="/admin/bookings"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-extrabold text-[#1D4ED8] shadow-[0_10px_24px_rgba(11,27,58,0.18)] transition hover:-translate-y-0.5 hover:bg-[#EAF2FF] active:scale-95 sm:text-sm"
                >
                  <ClipboardList size={16} />
                  View All Bookings
                  <ArrowUpRight size={16} />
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
                  className="fx-admin-up group relative overflow-hidden rounded-[22px] border border-[#DBEAFE] bg-white p-5 shadow-[0_8px_24px_rgba(37,99,235,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-[0_18px_38px_rgba(37,99,235,0.14)]"
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${card.accent} opacity-80`}
                  />

                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 ${card.iconBg}`}
                    >
                      <Icon size={22} />
                    </div>

                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F8FF] text-[#6B7C99] transition-colors group-hover:bg-[#2563EB] group-hover:text-white">
                      <ArrowUpRight size={16} />
                    </div>
                  </div>

                  <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#6B7C99]">
                    {card.title}
                  </p>

                  <h2 className="fx-admin-display mt-1 text-3xl font-extrabold text-[#0B1B3A]">
                    {Number(card.value).toLocaleString("en-IN")}
                  </h2>

                  <p className="mt-1.5 text-xs font-medium text-[#8A98B3]">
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
                  className={`fx-admin-up group flex items-center gap-4 rounded-[20px] border bg-white p-4 shadow-[0_6px_20px_rgba(37,99,235,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(37,99,235,0.11)] ${item.border}`}
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${item.color}`}
                  >
                    <Icon size={22} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#6B7C99]">
                      {item.title}
                    </p>

                    <div className="mt-0.5 flex items-baseline gap-2">
                      <h3 className="fx-admin-display text-2xl font-extrabold text-[#0B1B3A]">
                        {Number(item.value).toLocaleString("en-IN")}
                      </h3>
                      <span className="truncate text-[11px] font-medium text-[#8A98B3]">
                        {item.tag}
                      </span>
                    </div>
                  </div>

                  <ArrowUpRight
                    className="ml-auto shrink-0 text-[#9BA9C2] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563EB]"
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
                <h2 className="fx-admin-display text-xl font-extrabold text-[#0B1B3A]">
                  Booking Analytics
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#6B7C99] sm:text-sm">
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
                variant="blue"
              />

              <BookingTrendChart
                title="Yearly Bookings"
                subtitle="Total bookings received in each year"
                data={yearlyData}
                labelKey="year"
                icon={BarChart3}
                variant="sky"
              />
            </div>
          </section>

          {/* ================= BOOKING STATUS ================= */}

          <section className="mb-8 rounded-[24px] border border-[#DBEAFE] bg-white p-5 shadow-[0_10px_30px_rgba(37,99,235,0.06)] sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="fx-admin-display text-lg font-extrabold text-[#0B1B3A] sm:text-xl">
                  Booking Status Distribution
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#6B7C99] sm:text-sm">
                  Live breakdown across all service lifecycle stages
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#2563EB]">
                <Activity size={21} />
              </div>
            </div>

            <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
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
                          border: "1px solid #BFDBFE",
                          fontSize: "12px",
                          fontWeight: 600,
                          boxShadow: "0 12px 30px rgba(37,99,235,0.14)",
                        }}
                      />

                      <text
                        x="50%"
                        y="46%"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#6B7C99"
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
                        fill="#0B1B3A"
                        fontSize="24"
                        fontWeight="800"
                      >
                        {totalBookings}
                      </text>
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#DBEAFE] bg-[#F8FAFF] text-[#8A98B3]">
                    <Activity size={34} className="mb-2 text-[#93C5FD]" />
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
                      className="rounded-2xl border border-[#E4ECFA] bg-[#F8FAFF] p-3.5 transition hover:border-[#BFDBFE] hover:bg-white"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-3 w-3 rounded-full shadow-2xs"
                            style={{ backgroundColor: chartColors[index] }}
                          />

                          <span className="text-sm font-bold text-[#0B1B3A]">
                            {item.name}
                          </span>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-extrabold text-[#0B1B3A]">
                            {item.value}
                          </span>

                          <span className="ml-2 rounded-md bg-white px-1.5 py-0.5 text-[11px] font-bold text-[#6B7C99]">
                            {percentage}%
                          </span>
                        </div>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-[#E4ECFA]">
                        <div
                          className="h-full rounded-full transition-all duration-500"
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

          <section className="overflow-hidden rounded-[24px] border border-[#DBEAFE] bg-white shadow-[0_10px_30px_rgba(37,99,235,0.06)]">
            <div className="flex flex-col gap-3 border-b border-[#E4ECFA] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h2 className="fx-admin-display text-lg font-extrabold text-[#0B1B3A] sm:text-xl">
                  Recent Bookings
                </h2>

                <p className="mt-0.5 text-xs font-medium text-[#6B7C99] sm:text-sm">
                  Latest customer booking activity across FixNear
                </p>
              </div>

              <Link
                to="/admin/bookings"
                className="inline-flex items-center gap-1.5 self-start rounded-xl bg-[#EAF2FF] px-4 py-2 text-xs font-extrabold text-[#1D4ED8] transition hover:bg-[#2563EB] hover:text-white sm:self-auto sm:text-sm"
              >
                View All
                <ChevronRight size={16} />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead className="border-b border-[#E4ECFA] bg-[#F8FAFF]">
                  <tr className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B7C99]">
                    <th className="px-6 py-3.5">Customer</th>
                    <th className="px-6 py-3.5">Service</th>
                    <th className="px-6 py-3.5">Price</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#EEF4FF]">
                  {recentBookings.map((booking) => {
                    const bookingStatus = booking.status || "pending";
                    const badgeConfig = statusStyles[bookingStatus] || {
                      badge: "border-slate-200 bg-slate-100 text-slate-600",
                      dot: "bg-slate-500",
                    };

                    return (
                      <tr
                        key={booking._id}
                        className="group transition-colors hover:bg-[#F3F8FF]"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#BFDBFE] bg-[#EAF2FF] text-sm font-extrabold text-[#1D4ED8]">
                              {(booking.user?.name || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <span className="text-sm font-bold text-[#0B1B3A]">
                              {booking.user?.name || "Unknown"}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F3F8FF] px-2.5 py-1 text-xs font-semibold text-[#506386]">
                            <Wrench size={12} className="text-[#2563EB]" />
                            {booking.service || "Not available"}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm font-extrabold text-[#0B1B3A]">
                          ₹{booking.finalPrice ?? booking.mechanicPrice ?? 0}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold capitalize ${badgeConfig.badge}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${badgeConfig.dot}`}
                            />
                            {bookingStatus.replace("-", " ")}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-right">
                          <Link
                            to={`/admin/booking/${booking._id}`}
                            className="inline-flex items-center gap-1 rounded-xl border border-[#DBEAFE] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#1D4ED8] shadow-2xs transition group-hover:border-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white"
                          >
                            Details
                            <ArrowUpRight size={14} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}

                  {recentBookings.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="py-12 text-center text-[#8A98B3]"
                      >
                        <CalendarCheck
                          size={34}
                          className="mx-auto mb-3 text-[#93C5FD]"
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

          <footer className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#DBEAFE] py-5 text-xs font-medium text-[#6B7C99] sm:flex-row">
            <p className="flex items-center gap-1.5">
              <Sparkles size={13} className="text-[#2563EB]" />©{" "}
              {new Date().getFullYear()} FixNear Admin Panel. All rights
              reserved.
            </p>
            <p className="text-[11px] text-[#8A98B3]">
              Unified Operations & Service Analytics
            </p>
          </footer>
        </main>
      </div>
    </>
  );
};
