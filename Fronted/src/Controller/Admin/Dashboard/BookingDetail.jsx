import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  User,
  Wrench,
  MapPin,
  Phone,
  Mail,
  IndianRupee,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
  Store,
  BriefcaseBusiness,
  Menu,
  X,
  Bell,
  LayoutDashboard,
  ClipboardList,
  Users,
  ShieldCheck,
  ChevronRight,
  Home,
  ArrowUpRight,
  Copy,
  Check,
  Sparkles,
} from "lucide-react";

import { getBookingDetailsAdminThunks } from "../../../Store/Admin/Dashboard/AdminDashBoardApi";

const LedgerRow = ({ icon: Icon, label, value, goldAccent = false }) => (
  <div className="group/row flex items-center justify-between gap-3 border-b border-[#0D3B38]/10 py-2.5 last:border-b-0">
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover/row:scale-105 ${
          goldAccent
            ? "border-[#EAB308]/50 bg-[#FEFCE8] text-[#B45309]"
            : "border-[#0D3B38]/15 bg-[#FAF9F6] text-[#0D3B38]"
        }`}
      >
        <Icon size={15} />
      </span>
      <span className="truncate text-xs font-bold text-[#71717A]">{label}</span>
    </div>

    <span
      className={`max-w-[58%] break-words text-right text-xs font-extrabold sm:text-sm ${
        goldAccent ? "text-[#B45309]" : "text-[#141413]"
      }`}
    >
      {value !== undefined && value !== null && value !== ""
        ? value
        : "Not available"}
    </span>
  </div>
);

const AddressCard = ({ title, subtitle, address, delay = "0s" }) => {
  const parts = address
    ? [
        address.addressLine,
        address.landmark,
        address.city,
        address.state,
        address.pincode,
      ].filter(Boolean)
    : [];

  return (
    <div
      style={{ animationDelay: delay }}
      className="fx-bd3-up fx-bd3-shine group rounded-[24px] border border-[#0D3B38]/14 bg-white p-5 shadow-[0_10px_28px_-10px_rgba(13,59,56,0.1)] transition-all duration-300 hover:-translate-y-1 hover:border-[#EAB308]/65 hover:shadow-[0_20px_44px_-12px_rgba(13,59,56,0.18)]"
    >
      <div className="relative z-[1]">
        <div className="mb-3.5 flex items-center justify-between gap-3 border-b border-[#0D3B38]/10 pb-3">
          <div>
            <h3 className="text-base font-extrabold text-[#141413]">{title}</h3>
            <p className="mt-0.5 text-xs font-medium text-[#71717A]">
              {subtitle}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
            <MapPin size={18} />
          </div>
        </div>

        {parts.length > 0 ? (
          <div className="rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-4">
            <p className="text-sm font-bold leading-relaxed text-[#141413]">
              {parts.join(", ")}
            </p>
            {address?.landmark && (
              <span className="mt-2.5 inline-block rounded-full border border-[#EAB308]/50 bg-[#FEFCE8] px-3 py-1 text-xs font-extrabold text-[#B45309]">
                Landmark: {address.landmark}
              </span>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#0D3B38]/20 bg-[#FAF9F6] p-5 text-center text-xs font-semibold text-[#71717A]">
            Address not available
          </div>
        )}
      </div>
    </div>
  );
};

export const BookingDetail = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const { bookingDetails, bookingDetailsLoading } = useSelector(
    (state) => state.AdminDashBoardReducer,
  );

  const { user } = useSelector((state) => state.userReducer);

  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(getBookingDetailsAdminThunks(id));
  }, [dispatch, id]);

  // Escape key closes drawer
  useEffect(() => {
    if (!isSidebarOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsSidebarOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSidebarOpen]);

  const booking = bookingDetails?.booking || bookingDetails;

  const adminName = user?.name || "Admin";
  const adminInitial = adminName.charAt(0).toUpperCase();

  const handleCopyId = () => {
    if (!booking?._id) return;
    navigator.clipboard?.writeText(booking._id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const statusStyles = {
    pending: "border-[#EAB308]/55 bg-[#FEFCE8] text-[#B45309]",
    accepted: "border-[#0D3B38]/25 bg-[#F0F5F3] text-[#0D3B38]",
    rejected: "border-rose-200 bg-rose-50 text-rose-700",
    cancelled: "border-slate-200 bg-slate-100 text-slate-600",
    "in-progress": "border-sky-200 bg-sky-50 text-sky-700",
    completed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  };

  const statusIcons = {
    pending: AlertCircle,
    accepted: CheckCircle,
    rejected: XCircle,
    cancelled: XCircle,
    "in-progress": Clock,
    completed: CheckCircle,
  };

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

  // Loading Screen
  if (bookingDetailsLoading) {
    return (
      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-4"
      >
        <div className="fx-bd3-up flex flex-col items-center rounded-[28px] border border-[#0D3B38]/15 bg-white px-10 py-9 shadow-[0_24px_60px_-14px_rgba(13,59,56,0.18)]">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <span className="fx-bd3-spin absolute inset-0 rounded-full border-2 border-dashed border-[#EAB308]" />
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308]">
              <ClipboardList size={21} className="animate-pulse" />
            </div>
          </div>
          <p className="mt-4 text-sm font-extrabold text-[#141413]">
            Loading Booking Details...
          </p>
          <p className="mt-1 text-xs font-medium text-[#71717A]">
            Fetching complete service record
          </p>
        </div>
      </div>
    );
  }

  // Booking Not Found
  if (!booking) {
    return (
      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] p-5"
      >
        <div className="fx-bd3-up w-full max-w-sm rounded-[28px] border border-[#0D3B38]/15 bg-white p-8 text-center shadow-[0_24px_60px_-14px_rgba(13,59,56,0.18)]">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600">
            <FileText size={30} />
          </div>

          <h2 className="text-xl font-extrabold text-[#141413]">
            Booking Not Found
          </h2>

          <p className="mt-2 text-sm font-medium leading-5 text-[#71717A]">
            Unable to find the requested booking details.
          </p>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="fx-bd3-pill mt-6 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold shadow-[0_10px_22px_-6px_rgba(13,59,56,0.35)]"
          >
            <ArrowLeft size={16} className="text-[#EAB308]" />
            <span>Go Back</span>
          </button>
        </div>
      </div>
    );
  }

  const customer = booking.user || {};
  const mechanic = booking.mechanic || {};
  const mechanicUser = mechanic.user || {};

  const status = (booking.status || "pending").toLowerCase();
  const StatusIcon = statusIcons[status] || AlertCircle;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes fxBd3FadeUp {
          0%   { opacity: 0; transform: translateY(18px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fxBd3Shimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes fxBd3OrbFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50%      { transform: translateY(-12px) scale(1.04); }
        }
        @keyframes fxBd3Spin {
          to { transform: rotate(360deg); }
        }
        @keyframes fxBd3DrawerItem {
          0%   { opacity: 0; transform: translateX(16px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes fxBd3Shine {
          0%   { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .fx-bd3-up {
          animation: fxBd3FadeUp 0.56s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .fx-bd3-orb {
          animation: fxBd3OrbFloat 7s ease-in-out infinite;
        }
        .fx-bd3-orb-slow {
          animation: fxBd3OrbFloat 9s ease-in-out 2s infinite;
        }
        .fx-bd3-spin {
          animation: fxBd3Spin 18s linear infinite;
        }
        .fx-bd3-drawer-in {
          animation: fxBd3DrawerItem 0.34s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .fx-bd3-shimmer {
          background: linear-gradient(90deg, #0D3B38, #EAB308, #FACC15, #EAB308, #0D3B38);
          background-size: 200% 100%;
          animation: fxBd3Shimmer 4.2s linear infinite;
        }
        .fx-bd3-hero-bg {
          background:
            radial-gradient(circle at 90% 12%, rgba(234, 179, 8, 0.25), transparent 46%),
            linear-gradient(125deg, #072422 0%, #0D3B38 55%, #134E4A 100%);
        }
        .fx-bd3-dots {
          background-image: radial-gradient(rgba(234, 179, 8, 0.16) 1.2px, transparent 1.2px);
          background-size: 20px 20px;
        }
        .fx-bd3-bg {
          background-color: #FAF9F6;
          background-image: radial-gradient(rgba(13, 59, 56, 0.075) 1.1px, transparent 1.1px);
          background-size: 24px 24px;
        }

        .fx-bd3-pill {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1.5px solid rgba(234, 179, 8, 0.6);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }
        .fx-bd3-pill::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }
        .fx-bd3-pill:hover::before {
          transform: translateX(0);
        }
        .fx-bd3-pill:hover {
          transform: translateY(-2px);
          color: #141413;
          box-shadow: 0 12px 26px -6px rgba(217, 119, 6, 0.45);
        }
        .fx-bd3-pill::after {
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
          animation: fxBd3Shine 3.2s infinite;
          z-index: 1;
          pointer-events: none;
        }
        .fx-bd3-pill > * {
          position: relative;
          z-index: 2;
        }

        .fx-bd3-shine {
          position: relative;
          overflow: hidden;
        }
        .fx-bd3-shine::after {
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
        .fx-bd3-shine:hover::after {
          left: 165%;
        }

        @media (prefers-reduced-motion: reduce) {
          [class*="fx-bd3-"], .fx-bd3-pill, .fx-bd3-pill::before, .fx-bd3-pill::after, .fx-bd3-shine::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="fx-bd3-bg relative min-h-screen overflow-x-clip text-[#141413]"
      >
        {/* Ambient Orbs */}
        <div className="fx-bd3-orb pointer-events-none fixed -left-28 top-28 z-0 h-96 w-96 rounded-full bg-[#0D3B38]/[0.07] blur-3xl" />
        <div className="fx-bd3-orb-slow pointer-events-none fixed -right-28 bottom-20 z-0 h-96 w-96 rounded-full bg-[#EAB308]/[0.12] blur-3xl" />

        {/* ================= TOP NAVBAR ================= */}

        <nav className="sticky top-0 z-40 border-b border-[#0D3B38]/12 bg-white/92 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1500px] items-center justify-between px-4 py-3 md:px-8">
            <Link
              to="/admin/dashboard"
              className="group flex items-center gap-3"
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
                aria-label="Notifications"
                className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-[#0D3B38]/14 bg-[#FAF9F6] text-[#0D3B38] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#EAB308] hover:bg-[#0D3B38] hover:text-[#EAB308]"
              >
                <Bell
                  size={18}
                  className="transition-transform duration-200 group-hover:rotate-12"
                />
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#EAB308] ring-2 ring-white" />
              </button>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Open menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EAB308]/55 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] text-[#EAB308] shadow-[0_8px_20px_-6px_rgba(13,59,56,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 active:scale-95"
              >
                <Menu size={19} />
              </button>
            </div>
          </div>
          <div className="fx-bd3-shimmer h-[3px]" />
        </nav>

        {/* ================= RIGHT SIDE SLIDE MENU ================= */}

        <div
          onClick={() => setIsSidebarOpen(false)}
          className={`fixed inset-0 z-50 bg-[#072422]/50 backdrop-blur-[2px] transition-all duration-300 ${
            isSidebarOpen
              ? "visible opacity-100"
              : "pointer-events-none invisible opacity-0"
          }`}
        />

        <aside
          className={`fixed right-0 top-0 z-[60] flex h-full w-[290px] flex-col border-l border-[#0D3B38]/15 bg-white shadow-2xl transition-transform duration-300 ease-out sm:w-[340px] ${
            isSidebarOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="fx-bd3-hero-bg relative overflow-hidden p-6 text-white">
            <div className="fx-bd3-dots pointer-events-none absolute inset-0" />
            <div className="fx-bd3-spin pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full border border-dashed border-[#EAB308]/35" />

            <div className="relative mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAB308]/45 bg-white/10 text-[#EAB308] backdrop-blur-xs">
                  <ShieldCheck size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-extrabold text-white">FixNear</h2>
                  <p className="text-xs font-medium text-[#FEF08A]">
                    Admin Dashboard
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-white transition hover:rotate-90 hover:bg-[#EAB308] hover:text-[#141413]"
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
              {sidebarLinks.map((item, idx) => {
                const Icon = item.icon;
                const isActive = item.title === "All Bookings";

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
                      isSidebarOpen ? "fx-bd3-drawer-in" : ""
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

            <div className="mt-6 rounded-2xl border border-[#EAB308]/40 bg-[#FAF9F6] p-4">
              <div className="mb-1.5 flex items-center gap-2 text-[#0D3B38]">
                <ShieldCheck size={17} className="text-[#D97706]" />
                <p className="text-xs font-extrabold">Admin Access</p>
              </div>

              <p className="text-xs font-medium leading-relaxed text-[#71717A]">
                Manage customers, mechanics, and service bookings from one
                place.
              </p>
            </div>
          </div>
        </aside>

        {/* ================= MAIN CONTENT ================= */}

        <main className="relative z-[1] mx-auto max-w-[1500px] p-4 md:p-8">
          {/* Top Breadcrumb + Back Strip */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#71717A]">
              <Link
                to="/admin/dashboard"
                className="transition hover:text-[#0D3B38]"
              >
                Admin
              </Link>
              <ChevronRight size={13} />
              <Link
                to="/admin/bookings"
                className="transition hover:text-[#0D3B38]"
              >
                Bookings
              </Link>
              <ChevronRight size={13} />
              <span className="font-extrabold text-[#B45309]">
                Booking Details
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="group inline-flex items-center gap-2 rounded-full border border-[#0D3B38]/16 bg-white px-4 py-2 text-xs font-extrabold text-[#0D3B38] shadow-2xs transition-all duration-200 hover:-translate-x-0.5 hover:border-[#EAB308] hover:bg-[#0D3B38] hover:text-[#FEF08A]"
            >
              <ArrowLeft
                size={15}
                className="transition-transform duration-200 group-hover:-translate-x-0.5"
              />
              <span>Back</span>
            </button>
          </div>

          {/* ================= COMPACT HERO + TIMELINE STRIP ================= */}

          <div className="fx-bd3-up fx-bd3-hero-bg relative mb-6 overflow-hidden rounded-[28px] border border-[#EAB308]/35 p-6 text-white shadow-[0_24px_60px_-14px_rgba(13,59,56,0.34)] md:p-7">
            <div className="fx-bd3-dots pointer-events-none absolute inset-0" />
            <div className="fx-bd3-spin pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full border-2 border-dashed border-[#EAB308]/20" />

            <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <div className="mb-2.5 flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAB308]/45 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FEF08A] backdrop-blur-xs">
                    <ClipboardList size={13} className="text-[#EAB308]" />
                    Booking Ledger
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-extrabold capitalize shadow-2xs ${
                      statusStyles[status] ||
                      "border-slate-200 bg-slate-100 text-slate-600"
                    }`}
                  >
                    <StatusIcon
                      size={14}
                      className={
                        status === "pending" || status === "in-progress"
                          ? "animate-pulse"
                          : ""
                      }
                    />
                    {status.replace("-", " ")}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="break-all font-mono text-lg font-extrabold text-white md:text-2xl">
                    #{booking._id}
                  </h1>

                  <button
                    type="button"
                    onClick={handleCopyId}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#EAB308]/45 bg-white/10 px-3.5 py-1.5 text-xs font-extrabold text-white backdrop-blur-xs transition hover:border-[#EAB308] hover:bg-[#EAB308] hover:text-[#141413] active:scale-95"
                  >
                    {copiedId ? (
                      <>
                        <Check size={13} className="text-emerald-300" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} className="text-[#EAB308]" />
                        <span>Copy ID</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-[#EAB308]/30 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/95 sm:text-sm">
                  <Wrench size={14} className="text-[#EAB308]" />
                  <span>{booking.service || "Service booking"}</span>
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:min-w-[410px]">
                <div className="rounded-2xl border border-[#EAB308]/30 bg-white/10 px-4 py-3 backdrop-blur-xs">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FEF08A]">
                    <CalendarDays size={12} className="text-[#EAB308]" />
                    Created On
                  </div>
                  <p className="mt-0.5 text-xs font-extrabold text-white sm:text-sm">
                    {formatDate(booking.createdAt)}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#EAB308]/30 bg-white/10 px-4 py-3 backdrop-blur-xs">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FEF08A]">
                    <Clock size={12} className="text-[#EAB308]" />
                    Last Updated
                  </div>
                  <p className="mt-0.5 text-xs font-extrabold text-white sm:text-sm">
                    {formatDate(booking.updatedAt)}
                  </p>
                </div>

                {booking.completedAt && (
                  <div className="rounded-2xl border border-emerald-300/35 bg-emerald-500/20 px-4 py-3 backdrop-blur-xs sm:col-span-2">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                      <CheckCircle size={12} />
                      Completed On
                    </div>
                    <p className="mt-0.5 text-xs font-extrabold text-white sm:text-sm">
                      {formatDate(booking.completedAt)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ================= ROW 1: CUSTOMER & MECHANIC LEDGER CARDS ================= */}

          <div className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Customer */}
            <div
              style={{ animationDelay: "0.06s" }}
              className="fx-bd3-up fx-bd3-shine group rounded-[24px] border border-[#0D3B38]/14 bg-white p-5 shadow-[0_10px_28px_-10px_rgba(13,59,56,0.1)] transition-all duration-300 hover:-translate-y-1 hover:border-[#EAB308]/65 hover:shadow-[0_20px_44px_-12px_rgba(13,59,56,0.18)] sm:p-6"
            >
              <div className="relative z-[1]">
                <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#0D3B38]/10 pb-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/50 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] text-lg font-extrabold text-[#EAB308] transition-transform duration-300 group-hover:scale-105">
                      {(customer.name || "U").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold text-[#141413]">
                        Customer Details
                      </h2>
                      <p className="text-xs font-medium text-[#71717A]">
                        Customer who created this booking
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-[#EAB308]/50 bg-[#FEFCE8] px-3 py-1 text-[11px] font-extrabold text-[#B45309]">
                    Verified
                  </span>
                </div>

                <div>
                  <LedgerRow
                    icon={User}
                    label="Full Name"
                    value={customer.name}
                  />
                  <LedgerRow
                    icon={Phone}
                    label="Phone Number"
                    value={customer.phone}
                    goldAccent
                  />
                  <LedgerRow
                    icon={Mail}
                    label="Email Address"
                    value={customer.email}
                  />
                </div>
              </div>
            </div>

            {/* Mechanic */}
            <div
              style={{ animationDelay: "0.12s" }}
              className="fx-bd3-up fx-bd3-shine group rounded-[24px] border border-[#0D3B38]/14 bg-white p-5 shadow-[0_10px_28px_-10px_rgba(13,59,56,0.1)] transition-all duration-300 hover:-translate-y-1 hover:border-[#EAB308]/65 hover:shadow-[0_20px_44px_-12px_rgba(13,59,56,0.18)] sm:p-6"
            >
              <div className="relative z-[1]">
                <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#0D3B38]/10 pb-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/55 bg-[#FEFCE8] text-[#B45309] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
                      <Wrench size={21} />
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold text-[#141413]">
                        Mechanic Details
                      </h2>
                      <p className="text-xs font-medium text-[#71717A]">
                        Assigned service provider
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-[#0D3B38]/18 bg-[#FAF9F6] px-3 py-1 text-[11px] font-extrabold text-[#0D3B38]">
                    {mechanic.shopName || "Partner"}
                  </span>
                </div>

                <div>
                  <LedgerRow
                    icon={Store}
                    label="Shop Name"
                    value={mechanic.shopName}
                    goldAccent
                  />
                  <LedgerRow
                    icon={User}
                    label="Mechanic Name"
                    value={mechanicUser.name}
                  />
                  <LedgerRow
                    icon={Phone}
                    label="Phone Number"
                    value={mechanicUser.phone}
                  />
                  <LedgerRow
                    icon={BriefcaseBusiness}
                    label="Experience"
                    value={mechanic.experience}
                  />
                  <LedgerRow
                    icon={Mail}
                    label="Email Address"
                    value={mechanicUser.email}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ================= ROW 2: SERVICE (7 COLS) & PRICING + ADDRESSES (5 COLS) ================= */}

          <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left 7 Cols: Service Ledger & Problem Description */}
            <div
              style={{ animationDelay: "0.18s" }}
              className="fx-bd3-up fx-bd3-shine group rounded-[24px] border border-[#0D3B38]/14 bg-white p-5 shadow-[0_10px_28px_-10px_rgba(13,59,56,0.1)] transition-all duration-300 hover:-translate-y-1 hover:border-[#EAB308]/65 hover:shadow-[0_20px_44px_-12px_rgba(13,59,56,0.18)] lg:col-span-7 sm:p-6"
            >
              <div className="relative z-[1]">
                <div className="mb-4 flex items-center gap-3.5 border-b border-[#0D3B38]/10 pb-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] transition-transform duration-300 group-hover:scale-105">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-[#141413]">
                      Service Details
                    </h2>
                    <p className="text-xs font-medium text-[#71717A]">
                      Requested repair information and problem notes
                    </p>
                  </div>
                </div>

                <div className="mb-5">
                  <LedgerRow
                    icon={FileText}
                    label="Service Category"
                    value={booking.service}
                    goldAccent
                  />
                  <LedgerRow
                    icon={CalendarDays}
                    label="Booking Date"
                    value={formatDate(booking.createdAt)}
                  />
                  <LedgerRow
                    icon={IndianRupee}
                    label="Mechanic Service Charges"
                    value={
                      mechanic.serviceCharges !== undefined
                        ? `₹${mechanic.serviceCharges}`
                        : "Not available"
                    }
                  />
                  <LedgerRow
                    icon={Clock}
                    label="Booking Status"
                    value={status.replace("-", " ")}
                  />
                </div>

                <div className="rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-4">
                  <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-[1.3px] text-[#B45309]">
                    Problem Description
                  </p>
                  <p className="whitespace-pre-wrap text-sm font-medium leading-relaxed text-[#71717A]">
                    {booking.description || "No description provided"}
                  </p>
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Price Ledger + Customer & Mechanic Addresses */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              <div
                style={{ animationDelay: "0.24s" }}
                className="fx-bd3-up fx-bd3-shine group rounded-[24px] border border-[#0D3B38]/14 bg-white p-5 shadow-[0_10px_28px_-10px_rgba(13,59,56,0.1)] transition-all duration-300 hover:-translate-y-1 hover:border-[#EAB308]/65 hover:shadow-[0_20px_44px_-12px_rgba(13,59,56,0.18)] sm:p-6"
              >
                <div className="relative z-[1]">
                  <div className="mb-4 flex items-center gap-3.5 border-b border-[#0D3B38]/10 pb-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/55 bg-[#FEFCE8] text-[#B45309] transition-transform duration-300 group-hover:scale-105">
                      <IndianRupee size={20} />
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold text-[#141413]">
                        Price Details
                      </h2>
                      <p className="text-xs font-medium text-[#71717A]">
                        Complete booking price breakdown
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#0D3B38]/10 bg-[#FAF9F6] px-4 py-3">
                      <div>
                        <p className="text-xs font-extrabold text-[#141413] sm:text-sm">
                          Customer Offer
                        </p>
                        <p className="text-[11px] font-medium text-[#71717A]">
                          Amount offered by customer
                        </p>
                      </div>
                      <p className="text-base font-extrabold text-[#141413]">
                        ₹{booking.userOffer ?? 0}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#0D3B38]/10 bg-[#FAF9F6] px-4 py-3">
                      <div>
                        <p className="text-xs font-extrabold text-[#141413] sm:text-sm">
                          Mechanic Price
                        </p>
                        <p className="text-[11px] font-medium text-[#71717A]">
                          Price quoted by mechanic
                        </p>
                      </div>
                      <p className="text-base font-extrabold text-[#141413]">
                        ₹{booking.mechanicPrice ?? 0}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#EAB308]/55 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] p-4 text-white shadow-[0_14px_30px_-8px_rgba(13,59,56,0.32)]">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-extrabold text-[#FEF08A] sm:text-sm">
                            Final Booking Price
                          </p>
                          <p className="text-[11px] font-medium text-white/75">
                            Final confirmed service amount
                          </p>
                        </div>

                        <div className="flex items-center gap-0.5 text-[#EAB308]">
                          <IndianRupee size={20} />
                          <span className="text-2xl font-extrabold text-white sm:text-3xl">
                            {booking.finalPrice ?? 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <AddressCard
                title="Customer Address"
                subtitle="Location where the service is requested"
                address={booking.userAddress}
                delay="0.3s"
              />

              <AddressCard
                title="Mechanic Address"
                subtitle="Mechanic's registered workshop address"
                address={booking.mechanicAddress}
                delay="0.36s"
              />
            </div>
          </div>

          {/* ================= FOOTER ================= */}

          <footer className="flex flex-col items-center justify-between gap-3 border-t border-[#0D3B38]/12 py-6 sm:flex-row">
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#71717A]">
              <Sparkles size={13} className="text-[#D97706]" />©{" "}
              {new Date().getFullYear()} FixNear Admin Panel. All rights
              reserved.
            </p>

            <Link
              to="/admin/bookings"
              className="fx-bd3-pill inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-extrabold shadow-[0_8px_20px_-6px_rgba(13,59,56,0.3)] sm:text-sm"
            >
              <span>Back to All Bookings</span>
              <ArrowUpRight size={16} className="text-[#EAB308]" />
            </Link>
          </footer>
        </main>
      </div>
    </>
  );
};
