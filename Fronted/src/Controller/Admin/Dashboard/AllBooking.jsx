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
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

        .fx-admin-display { font-family: 'Bricolage Grotesque', 'DM Sans', sans-serif; }

        @keyframes fxAdminFadeUp {
          0%   { opacity: 0; transform: translateY(16px); }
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
          animation: fxAdminFadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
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
          <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 md:px-7">
            <div
              onClick={() => navigate("/admin/dashboard")}
              className="group flex cursor-pointer items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9] text-white shadow-[0_8px_20px_rgba(37,99,235,0.28)] transition-transform duration-200 group-hover:scale-105">
                <Wrench size={20} />
              </div>

              <div>
                <h1 className="fx-admin-display text-xl font-extrabold tracking-tight text-[#0B1B3A]">
                  Fix<span className="text-[#2563EB]">Near</span>
                </h1>
                <p className="text-[10px] font-bold uppercase tracking-[2px] text-[#6B7C99]">
                  Admin Panel
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 md:gap-4">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-extrabold text-[#0B1B3A]">
                  {adminName}
                </p>
                <p className="text-[11px] font-semibold text-[#6B7C99]">
                  Administrator
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#BFDBFE] bg-[#EAF2FF] font-extrabold text-[#1D4ED8]">
                {adminInitial}
              </div>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_8px_20px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5 active:scale-95"
                aria-label="Open menu"
              >
                <Menu size={21} />
              </button>
            </div>
          </div>
          <div className="fx-admin-shimmer h-[2px]" />
        </nav>

        {/* ================= SIDEBAR OVERLAY ================= */}
        <div
          onClick={() => setIsSidebarOpen(false)}
          className={`fixed inset-0 z-50 bg-[#0B1B3A]/45 backdrop-blur-[2px] transition-opacity duration-300 ${
            isSidebarOpen
              ? "visible opacity-100"
              : "pointer-events-none invisible opacity-0"
          }`}
        />

        {/* ================= RIGHT SIDEBAR ================= */}
        <aside
          className={`fixed right-0 top-0 z-[60] flex h-full w-[290px] flex-col bg-white shadow-2xl transition-transform duration-300 sm:w-[330px] ${
            isSidebarOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="fx-admin-hero-bg relative overflow-hidden p-6 text-white">
            <div className="fx-admin-dots pointer-events-none absolute inset-0" />

            <div className="relative mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-white/15 backdrop-blur-xs">
                  <ShieldCheck size={21} />
                </div>
                <div>
                  <h2 className="fx-admin-display text-lg font-extrabold">
                    FixNear Admin
                  </h2>
                  <p className="text-xs font-medium text-white/80">
                    Manage your platform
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
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white font-extrabold text-[#1D4ED8]">
                {adminInitial}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold">{adminName}</p>
                <p className="text-xs font-medium text-white/80">
                  Administrator
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            <p className="mb-3 px-2 text-[11px] font-extrabold uppercase tracking-wider text-[#8A98B3]">
              Main Menu
            </p>

            <div className="space-y-1.5">
              {menuItems.map((item) => {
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
                    className={`group flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition-all ${
                      active
                        ? "bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_8px_20px_rgba(37,99,235,0.25)]"
                        : "text-[#506386] hover:bg-[#EAF2FF] hover:text-[#1D4ED8]"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        size={18}
                        className={
                          active
                            ? "text-white"
                            : "text-[#8A98B3] group-hover:text-[#2563EB]"
                        }
                      />
                      {item.name}
                    </span>

                    <ChevronRight
                      size={16}
                      className={active ? "text-white" : "opacity-40"}
                    />
                  </button>
                );
              })}
            </div>

            <div className="my-5 h-px bg-[#E4ECFA]" />

            <button
              type="button"
              onClick={() => {
                setIsSidebarOpen(false);
                navigate("/");
              }}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-[#506386] transition hover:bg-[#EAF2FF] hover:text-[#1D4ED8]"
            >
              <Globe size={18} className="text-[#8A98B3]" />
              Visit Website
            </button>
          </div>
        </aside>

        {/* ================= MAIN CONTENT ================= */}
        <main className="mx-auto max-w-7xl px-4 py-6 md:px-7 md:py-8">
          {/* Back Button */}
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="group mb-5 inline-flex items-center gap-2 rounded-xl border border-[#DBEAFE] bg-white px-3.5 py-2 text-xs font-bold text-[#506386] shadow-2xs transition hover:border-[#2563EB] hover:bg-[#EAF2FF] hover:text-[#1D4ED8] sm:text-sm"
          >
            <ArrowLeft
              size={16}
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            Back
          </button>

          {/* ================= HERO BANNER ================= */}
          <div className="fx-admin-up fx-admin-hero-bg relative mb-7 overflow-hidden rounded-[28px] p-6 text-white shadow-[0_22px_55px_rgba(37,99,235,0.24)] sm:p-8">
            <div className="fx-admin-dots pointer-events-none absolute inset-0" />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur-xs">
                  <ClipboardList size={28} />
                </div>

                <div>
                  <div className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-0.5 text-[11px] font-bold backdrop-blur-xs">
                    <span className="relative flex h-2 w-2">
                      <span className="fx-admin-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    <span>Bookings Directory</span>
                  </div>

                  <h1 className="fx-admin-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                    All Bookings
                  </h1>
                  <p className="mt-1 text-xs font-medium text-white/85 sm:text-sm">
                    Manage, search, and track every customer service request on
                    FixNear
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={bookingsLoading}
                className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/25 bg-white/15 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white hover:text-[#1D4ED8] active:scale-95 disabled:opacity-50 sm:self-auto sm:text-sm"
              >
                <RefreshCw
                  size={16}
                  className={bookingsLoading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* ================= STATS CARDS ================= */}
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div
              style={{ animationDelay: "0.05s" }}
              className="fx-admin-up relative overflow-hidden rounded-[22px] border border-[#DBEAFE] bg-white p-5 shadow-[0_8px_24px_rgba(37,99,235,0.06)] transition hover:-translate-y-0.5 hover:border-[#93C5FD]"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#1D4ED8] to-[#2563EB]" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6B7C99]">
                    Total Bookings
                  </p>
                  <h2 className="fx-admin-display mt-1.5 text-3xl font-extrabold text-[#0B1B3A]">
                    {Number(totalBookings).toLocaleString("en-IN")}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#8A98B3]">
                    All platform bookings
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#2563EB]">
                  <CalendarCheck size={24} />
                </div>
              </div>
            </div>

            <div
              style={{ animationDelay: "0.1s" }}
              className="fx-admin-up relative overflow-hidden rounded-[22px] border border-[#DBEAFE] bg-white p-5 shadow-[0_8px_24px_rgba(37,99,235,0.06)] transition hover:-translate-y-0.5 hover:border-[#93C5FD]"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0EA5E9] to-[#38BDF8]" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6B7C99]">
                    Showing Bookings
                  </p>
                  <h2 className="fx-admin-display mt-1.5 text-3xl font-extrabold text-[#0B1B3A]">
                    {filteredBookings.length}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#8A98B3]">
                    Filtered on this page
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-[#0284C7]">
                  <ClipboardList size={24} />
                </div>
              </div>
            </div>

            <div
              style={{ animationDelay: "0.15s" }}
              className="fx-admin-up relative overflow-hidden rounded-[22px] border border-[#DBEAFE] bg-white p-5 shadow-[0_8px_24px_rgba(37,99,235,0.06)] transition hover:-translate-y-0.5 hover:border-[#93C5FD]"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#1D4ED8] to-[#0EA5E9]" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6B7C99]">
                    Current Page
                  </p>
                  <h2 className="fx-admin-display mt-1.5 text-3xl font-extrabold text-[#0B1B3A]">
                    {currentPage}{" "}
                    <span className="text-base font-bold text-[#8A98B3]">
                      / {totalPages}
                    </span>
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#8A98B3]">
                    {LIMIT} records per page
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <Layers size={24} />
                </div>
              </div>
            </div>
          </div>

          {/* ================= SEARCH & QUICK STATUS FILTERS ================= */}
          <div className="mb-7 space-y-3 rounded-[22px] border border-[#DBEAFE] bg-white p-3.5 shadow-[0_8px_24px_rgba(37,99,235,0.06)]">
            <div className="flex items-center gap-3 rounded-xl border-2 border-transparent bg-[#EEF4FF] px-3.5 transition-all focus-within:border-[#2563EB] focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(37,99,235,0.10)]">
              <Search size={19} className="shrink-0 text-[#2563EB]" />

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSearchTerm("");
                }}
                placeholder="Search current page by booking ID, service, customer, shop or status..."
                className="w-full bg-transparent py-3 text-sm font-medium text-[#0B1B3A] outline-none placeholder:text-[#8A98B3]"
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="shrink-0 rounded-lg bg-[#EAF2FF] px-2.5 py-1 text-xs font-bold text-[#1D4ED8] transition hover:bg-[#2563EB] hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Quick Status Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 px-1">
              <span className="mr-1 text-[11px] font-extrabold uppercase tracking-wider text-[#8A98B3]">
                Status:
              </span>
              {statusFilters.map((item) => {
                const isSelected = statusFilter === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setStatusFilter(item.value)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition-all ${
                      isSelected
                        ? "bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_4px_12px_rgba(37,99,235,0.25)]"
                        : "border border-[#E4ECFA] bg-[#F8FAFF] text-[#506386] hover:border-[#BFDBFE] hover:bg-[#EAF2FF] hover:text-[#1D4ED8]"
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
              <h2 className="fx-admin-display text-lg font-extrabold text-[#0B1B3A] sm:text-xl">
                Booking Records
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#6B7C99]">
                All customer service requests
              </p>
            </div>

            <span className="rounded-xl border border-[#BFDBFE] bg-[#EAF2FF] px-3.5 py-1.5 text-xs font-extrabold text-[#1D4ED8]">
              Page {currentPage} of {totalPages}
            </span>
          </div>

          {/* ================= BOOKING LIST ================= */}
          {bookingsLoading ? (
            <div className="rounded-[24px] border border-[#DBEAFE] bg-white py-20 text-center shadow-[0_8px_24px_rgba(37,99,235,0.06)]">
              <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center">
                <span className="absolute inset-0 animate-spin rounded-full border-2 border-dashed border-[#93C5FD]" />
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2FF] text-[#2563EB]">
                  <ClipboardList size={20} />
                </div>
              </div>
              <p className="text-sm font-extrabold text-[#0B1B3A]">
                Loading bookings...
              </p>
              <p className="mt-1 text-xs font-medium text-[#6B7C99]">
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
            <div className="rounded-[24px] border border-[#DBEAFE] bg-white p-10 text-center shadow-[0_8px_24px_rgba(37,99,235,0.06)] md:p-16">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[26px] bg-gradient-to-br from-[#EAF2FF] to-[#DBEAFE] text-[#2563EB]">
                <ClipboardList size={36} />
              </div>

              <h2 className="fx-admin-display text-xl font-extrabold text-[#0B1B3A]">
                {searchTerm || statusFilter !== "all"
                  ? "No Matching Bookings"
                  : "No Bookings Found"}
              </h2>

              <p className="mx-auto mt-2 max-w-sm text-sm font-medium leading-6 text-[#506386]">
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
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] px-5 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5"
                >
                  Reset Filters
                </button>
              )}
            </div>
          )}

          {/* ================= PAGINATION ================= */}
          {!bookingsLoading && totalBookings > 0 && (
            <div className="mt-7 flex flex-col items-center justify-between gap-4 rounded-[22px] border border-[#DBEAFE] bg-white px-5 py-4 shadow-[0_8px_24px_rgba(37,99,235,0.06)] sm:flex-row">
              <p className="text-sm font-medium text-[#506386]">
                Showing{" "}
                <span className="font-extrabold text-[#0B1B3A]">
                  {startBooking}-{endBooking}
                </span>{" "}
                of{" "}
                <span className="font-extrabold text-[#0B1B3A]">
                  {totalBookings}
                </span>{" "}
                bookings
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 rounded-xl border border-[#DBEAFE] bg-[#F8FAFF] px-3.5 py-2 text-sm font-bold text-[#1D4ED8] transition hover:bg-[#EAF2FF] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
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
                          <span className="px-1.5 font-bold text-[#8A98B3]">
                            ...
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => setCurrentPage(page)}
                          className={`h-9 w-9 rounded-xl text-sm font-extrabold transition ${
                            currentPage === page
                              ? "bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_6px_16px_rgba(37,99,235,0.30)]"
                              : "text-[#506386] hover:bg-[#EAF2FF] hover:text-[#1D4ED8]"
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
                  className="flex items-center gap-1 rounded-xl border border-[#DBEAFE] bg-[#F8FAFF] px-3.5 py-2 text-sm font-bold text-[#1D4ED8] transition hover:bg-[#EAF2FF] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          )}

          {/* ================= FOOTER ================= */}
          <footer className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#DBEAFE] py-5 text-xs font-medium text-[#6B7C99] sm:flex-row">
            <p className="flex items-center gap-1.5">
              <Sparkles size={13} className="text-[#2563EB]" />©{" "}
              {new Date().getFullYear()} FixNear Admin Panel. All rights
              reserved.
            </p>
            <p className="text-[11px] text-[#8A98B3]">
              Unified Operations & Booking Directory
            </p>
          </footer>
        </main>
      </div>
    </>
  );
};
