import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  ClipboardList,
  Menu,
  X,
  LayoutDashboard,
  Users,
  Wrench,
  Globe,
  CalendarCheck,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Layers,
} from "lucide-react";

import { BookingCard } from "./BookingCard";
import { getAllBookingsAdminThunks } from "../../../Store/Admin/Dashboard/AdminDashBoardApi";

const LIMIT = 10;

const statusFilters = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Accepted", value: "accepted" },
  { label: "In Progress", value: "in-progress" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export const AllBooking = () => {
  const { bookings, bookingsLoading, bookingsPagination } = useSelector(
    (state) => state.AdminDashBoardReducer,
  );

  const { user } = useSelector((state) => state.userReducer);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch bookings whenever page changes
  useEffect(() => {
    dispatch(
      getAllBookingsAdminThunks({
        page: currentPage,
        limit: LIMIT,
      }),
    );
  }, [dispatch, currentPage]);

  // Escape key closes sidebar
  useEffect(() => {
    if (!isSidebarOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsSidebarOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSidebarOpen]);

  const adminName = user?.name || "Admin";
  const adminInitial = adminName.charAt(0).toUpperCase();

  const totalBookings = bookingsPagination?.totalBookings || 0;
  const totalPages = bookingsPagination?.totalPages || 1;

  // Search & status filter within currently loaded bookings
  const filteredBookings = (bookings || []).filter((booking) => {
    const matchesStatus =
      statusFilter === "all" || booking?.status?.toLowerCase() === statusFilter;

    if (!matchesStatus) return false;

    const search = searchTerm.toLowerCase().trim();
    if (!search) return true;

    return (
      booking?._id?.toLowerCase().includes(search) ||
      booking?.service?.toLowerCase().includes(search) ||
      booking?.status?.toLowerCase().includes(search) ||
      booking?.user?.name?.toLowerCase().includes(search) ||
      booking?.mechanic?.shopName?.toLowerCase().includes(search)
    );
  });

  const menuItems = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      path: "/admin/dashboard",
    },
    {
      name: "Manage Users",
      icon: Users,
      path: "/admin/users",
    },
    {
      name: "Manage Mechanics",
      icon: Wrench,
      path: "/admin/mechanics",
    },
    {
      name: "All Bookings",
      icon: ClipboardList,
      path: "/admin/bookings",
    },
  ];

  const handleRefresh = () => {
    dispatch(
      getAllBookingsAdminThunks({
        page: currentPage,
        limit: LIMIT,
      }),
    );
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const startBooking = totalBookings === 0 ? 0 : (currentPage - 1) * LIMIT + 1;
  const endBooking = Math.min(currentPage * LIMIT, totalBookings);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes fxBookingFadeUp {
          0%   { opacity: 0; transform: translateY(18px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fxBookingShimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes fxBookingPing {
          0%   { transform: scale(1); opacity: 0.75; }
          80%, 100% { transform: scale(2.35); opacity: 0; }
        }
        @keyframes fxBookingOrbFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50%      { transform: translateY(-12px) scale(1.04); }
        }
        @keyframes fxBookingOrbit {
          to { transform: rotate(360deg); }
        }
        @keyframes fxBookingNavSlide {
          0%   { opacity: 0; transform: translateX(16px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes fxBookingShine {
          0%   { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .fx-booking-up {
          animation: fxBookingFadeUp 0.56s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .fx-booking-ping {
          animation: fxBookingPing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        .fx-booking-orb {
          animation: fxBookingOrbFloat 7s ease-in-out infinite;
        }
        .fx-booking-orb-slow {
          animation: fxBookingOrbFloat 9s ease-in-out 2s infinite;
        }
        .fx-booking-orbit {
          animation: fxBookingOrbit 18s linear infinite;
        }
        .fx-booking-nav-in {
          animation: fxBookingNavSlide 0.34s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .fx-booking-shimmer {
          background: linear-gradient(90deg, #0D3B38, #EAB308, #FACC15, #EAB308, #0D3B38);
          background-size: 200% 100%;
          animation: fxBookingShimmer 4.2s linear infinite;
        }
        .fx-booking-hero-bg {
          background:
            radial-gradient(circle at 90% 12%, rgba(234, 179, 8, 0.25), transparent 46%),
            linear-gradient(125deg, #072422 0%, #0D3B38 55%, #134E4A 100%);
        }
        .fx-booking-dots {
          background-image: radial-gradient(rgba(234, 179, 8, 0.16) 1.2px, transparent 1.2px);
          background-size: 20px 20px;
        }
        .fx-booking-bg {
          background-color: #FAF9F6;
          background-image: radial-gradient(rgba(13, 59, 56, 0.075) 1.1px, transparent 1.1px);
          background-size: 24px 24px;
        }

        /* Luxury Pill CTA (Forest Teal -> Metallic Gold Sweep + Shimmer) */
        .fx-booking-luxury-pill {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1.5px solid rgba(234, 179, 8, 0.6);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }
        .fx-booking-luxury-pill::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }
        .fx-booking-luxury-pill:hover:not(:disabled)::before {
          transform: translateX(0);
        }
        .fx-booking-luxury-pill:hover:not(:disabled) {
          transform: translateY(-2px);
          color: #141413;
          box-shadow: 0 12px 26px -6px rgba(217, 119, 6, 0.45);
        }
        .fx-booking-luxury-pill::after {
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
          animation: fxBookingShine 3.2s infinite;
          z-index: 1;
          pointer-events: none;
        }
        .fx-booking-luxury-pill > * {
          position: relative;
          z-index: 2;
        }

        /* Subtle Diagonal Card Sheen on Hover */
        .fx-booking-card-shine {
          position: relative;
          overflow: hidden;
        }
        .fx-booking-card-shine::after {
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
        .fx-booking-card-shine:hover::after {
          left: 165%;
        }

        @media (prefers-reduced-motion: reduce) {
          [class*="fx-booking-"], .fx-booking-luxury-pill, .fx-booking-luxury-pill::before, .fx-booking-luxury-pill::after, .fx-booking-card-shine::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="fx-booking-bg relative min-h-screen overflow-x-clip text-[#141413]"
      >
        {/* Ambient Animated Orbs */}
        <div className="fx-booking-orb pointer-events-none fixed -left-28 top-28 z-0 h-96 w-96 rounded-full bg-[#0D3B38]/[0.07] blur-3xl" />
        <div className="fx-booking-orb-slow pointer-events-none fixed -right-28 bottom-20 z-0 h-96 w-96 rounded-full bg-[#EAB308]/[0.12] blur-3xl" />

        {/* ================= NAVBAR ================= */}
        <nav className="sticky top-0 z-40 border-b border-[#0D3B38]/12 bg-white/92 backdrop-blur-md">
          <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 md:px-7">
            <div
              onClick={() => navigate("/admin/dashboard")}
              className="group flex cursor-pointer items-center gap-3"
            >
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
            </div>

            <div className="flex items-center gap-3 md:gap-4">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-extrabold text-[#141413]">
                  {adminName}
                </p>
                <p className="text-[11px] font-semibold text-[#71717A]">
                  Administrator
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EAB308]/55 bg-[#0D3B38] font-extrabold text-[#FEF08A] transition-transform duration-200 hover:scale-105">
                {adminInitial}
              </div>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EAB308]/55 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] text-[#EAB308] shadow-[0_8px_20px_-6px_rgba(13,59,56,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 active:scale-95"
                aria-label="Open menu"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
          <div className="fx-booking-shimmer h-[3px]" />
        </nav>

        {/* ================= SIDEBAR OVERLAY ================= */}
        <div
          onClick={() => setIsSidebarOpen(false)}
          className={`fixed inset-0 z-50 bg-[#072422]/50 backdrop-blur-[2px] transition-opacity duration-300 ${
            isSidebarOpen
              ? "visible opacity-100"
              : "pointer-events-none invisible opacity-0"
          }`}
        />

        {/* ================= RIGHT SIDEBAR ================= */}
        <aside
          className={`fixed right-0 top-0 z-[60] flex h-full w-[290px] flex-col border-l border-[#0D3B38]/15 bg-white shadow-2xl transition-transform duration-300 ease-out sm:w-[330px] ${
            isSidebarOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="fx-booking-hero-bg relative overflow-hidden p-6 text-white">
            <div className="fx-booking-dots pointer-events-none absolute inset-0" />
            <div className="fx-booking-orbit pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full border border-dashed border-[#EAB308]/35" />

            <div className="relative mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAB308]/45 bg-white/10 text-[#EAB308] backdrop-blur-xs">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-white">
                    FixNear Admin
                  </h2>
                  <p className="text-xs font-medium text-[#FEF08A]">
                    Manage your platform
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
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#EAB308]/60 bg-[#072422] font-extrabold text-[#EAB308]">
                {adminInitial}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-white">
                  {adminName}
                </p>
                <p className="text-xs font-medium text-white/75">
                  Administrator
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            <p className="mb-3 px-2 text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#71717A]">
              Main Menu
            </p>

            <div className="space-y-1.5">
              {menuItems.map((item, idx) => {
                const Icon = item.icon;
                const active = item.name === "All Bookings";

                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      setIsSidebarOpen(false);
                      navigate(item.path);
                    }}
                    style={
                      isSidebarOpen
                        ? { animationDelay: `${0.06 * (idx + 1)}s` }
                        : undefined
                    }
                    className={`${
                      isSidebarOpen ? "fx-booking-nav-in" : ""
                    } group flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm font-bold transition-all duration-200 hover:translate-x-1 ${
                      active
                        ? "border-[#EAB308]/55 bg-[#0D3B38] text-white shadow-[0_8px_18px_-6px_rgba(13,59,56,0.3)]"
                        : "border-transparent text-[#141413] hover:border-[#0D3B38]/12 hover:bg-[#FAF9F6] hover:text-[#0D3B38]"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        size={18}
                        className={`transition-transform duration-200 group-hover:scale-110 ${
                          active
                            ? "text-[#EAB308]"
                            : "text-[#71717A] group-hover:text-[#0D3B38]"
                        }`}
                      />
                      {item.name}
                    </span>

                    <ChevronRight
                      size={16}
                      className={`transition-transform duration-200 group-hover:translate-x-1 ${
                        active ? "text-[#FEF08A]" : "opacity-40"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="my-5 h-px bg-[#0D3B38]/10" />

            <button
              type="button"
              onClick={() => {
                setIsSidebarOpen(false);
                navigate("/");
              }}
              className="group flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-[#141413] transition-all duration-200 hover:translate-x-1 hover:bg-[#FAF9F6] hover:text-[#0D3B38]"
            >
              <Globe
                size={18}
                className="text-[#71717A] transition-transform duration-200 group-hover:scale-110"
              />
              Visit Website
            </button>
          </div>
        </aside>

        {/* ================= MAIN CONTENT ================= */}
        <main className="relative z-[1] mx-auto max-w-7xl px-4 py-6 md:px-7 md:py-8">
          {/* Back Button */}
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="group mb-5 inline-flex items-center gap-2 rounded-full border border-[#0D3B38]/16 bg-white px-4 py-2 text-xs font-extrabold text-[#0D3B38] shadow-2xs transition-all duration-200 hover:-translate-x-0.5 hover:border-[#EAB308] hover:bg-[#0D3B38] hover:text-[#FEF08A] sm:text-sm"
          >
            <ArrowLeft
              size={16}
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            Back
          </button>

          {/* ================= HERO BANNER ================= */}
          <div className="fx-booking-up fx-booking-hero-bg relative mb-7 overflow-hidden rounded-[28px] border border-[#EAB308]/35 p-6 text-white shadow-[0_24px_60px_-14px_rgba(13,59,56,0.34)] sm:p-8">
            <div className="fx-booking-dots pointer-events-none absolute inset-0" />
            <div className="fx-booking-orbit pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full border-2 border-dashed border-[#EAB308]/20" />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-white/10 text-[#EAB308] backdrop-blur-xs">
                  <ClipboardList size={26} />
                </div>

                <div>
                  <div className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-[#EAB308]/45 bg-white/10 px-3.5 py-0.5 text-[11px] font-bold text-[#FEF08A] backdrop-blur-xs">
                    <span className="relative flex h-2 w-2">
                      <span className="fx-booking-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981]" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
                    </span>
                    <span>Bookings Directory</span>
                  </div>

                  <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    All Bookings
                  </h1>
                  <p className="mt-1 text-xs font-medium text-white/80 sm:text-sm">
                    Manage, search, and track every customer service request on
                    FixNear
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={bookingsLoading}
                className="group inline-flex items-center justify-center gap-2 self-start rounded-full border border-[#EAB308]/45 bg-white/10 px-4 py-2.5 text-xs font-extrabold text-white backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#EAB308] hover:bg-[#EAB308] hover:text-[#141413] active:scale-95 disabled:opacity-50 sm:self-auto sm:text-sm"
              >
                <RefreshCw
                  size={16}
                  className={`transition-transform duration-500 group-hover:rotate-180 ${
                    bookingsLoading ? "animate-spin" : ""
                  }`}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* ================= STATS CARDS ================= */}
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div
              style={{ animationDelay: "0.05s" }}
              className="fx-booking-up fx-booking-card-shine group rounded-[22px] border border-[#0D3B38]/14 bg-white p-5 shadow-[0_10px_26px_-10px_rgba(13,59,56,0.1)] transition-all duration-300 hover:-translate-y-1 hover:border-[#EAB308]/65 hover:shadow-[0_20px_42px_-12px_rgba(13,59,56,0.18)]"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#072422] via-[#0D3B38] to-[#134E4A]" />
              <div className="relative z-[1] flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[1.3px] text-[#71717A]">
                    Total Bookings
                  </p>
                  <h2 className="mt-1.5 text-3xl font-extrabold text-[#141413]">
                    {Number(totalBookings).toLocaleString("en-IN")}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#71717A]">
                    All platform bookings
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                  <CalendarCheck size={22} />
                </div>
              </div>
            </div>

            <div
              style={{ animationDelay: "0.1s" }}
              className="fx-booking-up fx-booking-card-shine group rounded-[22px] border border-[#0D3B38]/14 bg-white p-5 shadow-[0_10px_26px_-10px_rgba(13,59,56,0.1)] transition-all duration-300 hover:-translate-y-1 hover:border-[#EAB308]/65 hover:shadow-[0_20px_42px_-12px_rgba(13,59,56,0.18)]"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#D97706] via-[#EAB308] to-[#FACC15]" />
              <div className="relative z-[1] flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[1.3px] text-[#71717A]">
                    Showing Bookings
                  </p>
                  <h2 className="mt-1.5 text-3xl font-extrabold text-[#141413]">
                    {filteredBookings.length}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#71717A]">
                    Filtered on this page
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EAB308]/50 bg-[#FEFCE8] text-[#B45309] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                  <ClipboardList size={22} />
                </div>
              </div>
            </div>

            <div
              style={{ animationDelay: "0.15s" }}
              className="fx-booking-up fx-booking-card-shine group rounded-[22px] border border-[#0D3B38]/14 bg-white p-5 shadow-[0_10px_26px_-10px_rgba(13,59,56,0.1)] transition-all duration-300 hover:-translate-y-1 hover:border-[#EAB308]/65 hover:shadow-[0_20px_42px_-12px_rgba(13,59,56,0.18)]"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0D3B38] via-[#EAB308] to-[#0D3B38]" />
              <div className="relative z-[1] flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[1.3px] text-[#71717A]">
                    Current Page
                  </p>
                  <h2 className="mt-1.5 text-3xl font-extrabold text-[#141413]">
                    {currentPage}{" "}
                    <span className="text-base font-bold text-[#71717A]">
                      / {totalPages}
                    </span>
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#71717A]">
                    {LIMIT} records per page
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#0D3B38]/15 bg-[#FAF9F6] text-[#0D3B38] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                  <Layers size={22} />
                </div>
              </div>
            </div>
          </div>

          {/* ================= SEARCH & QUICK STATUS FILTERS ================= */}
          <div className="mb-7 space-y-3 rounded-[24px] border border-[#0D3B38]/14 bg-white p-4 shadow-[0_10px_26px_-10px_rgba(13,59,56,0.1)]">
            <div className="flex items-center gap-3 rounded-2xl border border-[#0D3B38]/14 bg-[#FAF9F6] px-3.5 transition-all duration-200 focus-within:border-[#0D3B38] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#EAB308]/25">
              <Search size={18} className="shrink-0 text-[#0D3B38]" />

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSearchTerm("");
                }}
                placeholder="Search current page by booking ID, service, customer, shop or status..."
                className="w-full bg-transparent py-3 text-sm font-medium text-[#141413] outline-none placeholder:text-[#71717A]"
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="shrink-0 rounded-full border border-[#0D3B38]/20 bg-white px-3 py-1 text-xs font-extrabold text-[#0D3B38] transition hover:border-[#EAB308] hover:bg-[#0D3B38] hover:text-[#FEF08A]"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Quick Status Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 px-1">
              <span className="mr-1 text-[11px] font-extrabold uppercase tracking-[1.4px] text-[#71717A]">
                Status:
              </span>
              {statusFilters.map((item) => {
                const isSelected = statusFilter === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setStatusFilter(item.value)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all duration-200 ${
                      isSelected
                        ? "border border-[#EAB308]/60 bg-[#0D3B38] text-[#FEF08A] shadow-[0_6px_16px_-4px_rgba(13,59,56,0.35)]"
                        : "border border-[#0D3B38]/12 bg-[#FAF9F6] text-[#141413] hover:-translate-y-0.5 hover:border-[#EAB308]/60 hover:bg-white hover:text-[#0D3B38]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ================= BOOKING LIST HEADING ================= */}
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-[#141413] sm:text-xl">
                Booking Records
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                All customer service requests
              </p>
            </div>

            <span className="rounded-full border border-[#EAB308]/50 bg-[#0D3B38] px-3.5 py-1.5 text-xs font-extrabold text-[#FEF08A]">
              Page {currentPage} of {totalPages}
            </span>
          </div>

          {/* ================= BOOKING LIST ================= */}
          {bookingsLoading ? (
            <div className="rounded-[24px] border border-[#0D3B38]/14 bg-white py-20 text-center shadow-[0_10px_26px_-10px_rgba(13,59,56,0.1)]">
              <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center">
                <span className="fx-booking-orbit absolute inset-0 rounded-full border-2 border-dashed border-[#EAB308]" />
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308]">
                  <ClipboardList size={20} />
                </div>
              </div>
              <p className="text-sm font-extrabold text-[#141413]">
                Loading bookings...
              </p>
              <p className="mt-1 text-xs font-medium text-[#71717A]">
                Fetching records for page {currentPage}
              </p>
            </div>
          ) : filteredBookings.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {filteredBookings.map((booking) => (
                <BookingCard key={booking._id} booking={booking} />
              ))}
            </div>
          ) : (
            <div className="rounded-[24px] border border-[#0D3B38]/14 bg-white p-10 text-center shadow-[0_10px_26px_-10px_rgba(13,59,56,0.1)] md:p-16">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[26px] border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-md">
                <ClipboardList size={34} />
              </div>

              <h2 className="text-xl font-extrabold text-[#141413]">
                {searchTerm || statusFilter !== "all"
                  ? "No Matching Bookings"
                  : "No Bookings Found"}
              </h2>

              <p className="mx-auto mt-2 max-w-sm text-sm font-medium leading-6 text-[#71717A]">
                {searchTerm || statusFilter !== "all"
                  ? "Try clearing your search term or resetting the status filter."
                  : "There are no bookings available on this page."}
              </p>

              {(searchTerm || statusFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("all");
                  }}
                  className="fx-booking-luxury-pill mt-5 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-extrabold shadow-[0_10px_22px_-6px_rgba(13,59,56,0.35)]"
                >
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          )}

          {/* ================= PAGINATION ================= */}
          {!bookingsLoading && totalBookings > 0 && (
            <div className="mt-7 flex flex-col items-center justify-between gap-4 rounded-[22px] border border-[#0D3B38]/14 bg-white px-5 py-4 shadow-[0_10px_26px_-10px_rgba(13,59,56,0.1)] sm:flex-row">
              <p className="text-sm font-medium text-[#71717A]">
                Showing{" "}
                <span className="font-extrabold text-[#141413]">
                  {startBooking}-{endBooking}
                </span>{" "}
                of{" "}
                <span className="font-extrabold text-[#141413]">
                  {totalBookings}
                </span>{" "}
                bookings
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 rounded-full border border-[#0D3B38]/18 bg-[#FAF9F6] px-4 py-2 text-xs font-extrabold text-[#0D3B38] transition hover:border-[#EAB308] hover:bg-[#0D3B38] hover:text-[#FEF08A] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, index) => index + 1)
                    .filter(
                      (page) =>
                        page === 1 ||
                        page === totalPages ||
                        Math.abs(page - currentPage) <= 1,
                    )
                    .map((page, index, array) => (
                      <React.Fragment key={page}>
                        {index > 0 && array[index - 1] !== page - 1 && (
                          <span className="px-1.5 font-bold text-[#71717A]">
                            ...
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => setCurrentPage(page)}
                          className={`h-9 w-9 rounded-full text-xs font-extrabold transition sm:text-sm ${
                            currentPage === page
                              ? "border border-[#EAB308]/60 bg-[#0D3B38] text-[#FEF08A] shadow-[0_6px_16px_-4px_rgba(13,59,56,0.35)]"
                              : "text-[#141413] hover:bg-[#FAF9F6] hover:text-[#0D3B38]"
                          }`}
                        >
                          {page}
                        </button>
                      </React.Fragment>
                    ))}
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-1 rounded-full border border-[#0D3B38]/18 bg-[#FAF9F6] px-4 py-2 text-xs font-extrabold text-[#0D3B38] transition hover:border-[#EAB308] hover:bg-[#0D3B38] hover:text-[#FEF08A] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* ================= FOOTER ================= */}
          <footer className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#0D3B38]/12 py-5 text-xs font-medium text-[#71717A] sm:flex-row">
            <p className="flex items-center gap-1.5">
              <Sparkles size={13} className="text-[#D97706]" />©{" "}
              {new Date().getFullYear()} FixNear Admin Panel. All rights
              reserved.
            </p>
            <p className="text-[11px] text-[#71717A]">
              Unified Operations & Booking Directory
            </p>
          </footer>
        </main>
      </div>
    </>
  );
};
