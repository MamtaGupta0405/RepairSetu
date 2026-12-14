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

const DetailItem = ({ icon: Icon, label, value, accent = "blue" }) => {
  const iconColors = {
    blue: "bg-[#EAF2FF] text-[#2563EB]",
    sky: "bg-sky-50 text-[#0284C7]",
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-[#E4ECFA] bg-[#FAFBFD] p-3 transition-colors hover:border-[#BFDBFE] hover:bg-white">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
          iconColors[accent] || iconColors.blue
        }`}
      >
        <Icon size={18} />
      </div>

      <div className="min-w-0 pt-0.5">
        <p className="mb-0.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7C99]">
          {label}
        </p>

        <p className="break-words text-sm font-extrabold text-[#0B1B3A]">
          {value !== undefined && value !== null && value !== ""
            ? value
            : "Not available"}
        </p>
      </div>
    </div>
  );
};

const SectionCard = ({
  icon: Icon,
  title,
  subtitle,
  children,
  iconColor = "blue",
  delay = "0s",
}) => {
  const colors = {
    blue: {
      badge: "bg-[#EAF2FF] text-[#2563EB]",
      bar: "from-[#1D4ED8] to-[#2563EB]",
    },
    sky: {
      badge: "bg-sky-50 text-[#0284C7]",
      bar: "from-[#0EA5E9] to-[#38BDF8]",
    },
    indigo: {
      badge: "bg-indigo-50 text-indigo-600",
      bar: "from-[#1D4ED8] to-[#4F46E5]",
    },
    emerald: {
      badge: "bg-emerald-50 text-emerald-600",
      bar: "from-emerald-500 to-teal-400",
    },
    amber: {
      badge: "bg-amber-50 text-amber-600",
      bar: "from-amber-500 to-orange-400",
    },
  };

  const current = colors[iconColor] || colors.blue;

  return (
    <div
      style={{ animationDelay: delay }}
      className="fx-admin-up relative overflow-hidden rounded-[24px] border border-[#DBEAFE] bg-white shadow-[0_10px_30px_rgba(37,99,235,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#93C5FD] hover:shadow-[0_18px_40px_rgba(37,99,235,0.12)]"
    >
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${current.bar}`}
      />

      <div className="p-5 md:p-6">
        <div className="mb-5 flex items-center gap-3.5 border-b border-[#E4ECFA] pb-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${current.badge}`}
          >
            <Icon size={22} />
          </div>

          <div>
            <h2 className="fx-admin-display text-lg font-extrabold text-[#0B1B3A]">
              {title}
            </h2>

            <p className="mt-0.5 text-xs font-medium text-[#6B7C99]">
              {subtitle}
            </p>
          </div>
        </div>

        {children}
      </div>
    </div>
  );
};

const AddressDetails = ({ address }) => {
  if (!address) {
    return (
      <div className="rounded-2xl border border-dashed border-[#DBEAFE] bg-[#F8FAFF] p-6 text-center">
        <MapPin size={26} className="mx-auto mb-2 text-[#93C5FD]" />
        <p className="text-sm font-semibold text-[#8A98B3]">
          Address not available
        </p>
      </div>
    );
  }

  const addressParts = [
    address.addressLine,
    address.landmark,
    address.city,
    address.state,
    address.pincode,
  ].filter(Boolean);

  return (
    <div className="rounded-2xl border border-[#DBEAFE] bg-gradient-to-r from-[#F3F8FF] to-[#F8FBFF] p-4 md:p-5">
      <div className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#2563EB] shadow-[0_4px_12px_rgba(37,99,235,0.12)]">
          <MapPin size={20} />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-extrabold leading-relaxed text-[#0B1B3A]">
            {addressParts.join(", ") || "Address not available"}
          </p>

          {address.landmark && (
            <span className="mt-2 inline-block rounded-lg border border-[#BFDBFE] bg-white px-2.5 py-1 text-xs font-bold text-[#1D4ED8]">
              Landmark: {address.landmark}
            </span>
          )}
        </div>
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
    pending: "border-amber-200/90 bg-amber-50 text-amber-700",
    accepted: "border-[#BFDBFE] bg-[#EAF2FF] text-[#1D4ED8]",
    rejected: "border-rose-200/90 bg-rose-50 text-rose-700",
    cancelled: "border-slate-200 bg-slate-100 text-slate-600",
    "in-progress": "border-sky-200/90 bg-sky-50 text-sky-700",
    completed: "border-emerald-200/90 bg-emerald-50 text-emerald-700",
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
        style={{ fontFamily: "'DM Sans', sans-serif" }}
        className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#EAF2FF] to-[#F6F9FF] p-4"
      >
        <div className="flex flex-col items-center rounded-[28px] border border-[#DBEAFE] bg-white px-10 py-9 shadow-[0_24px_60px_rgba(37,99,235,0.14)]">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <span className="absolute inset-0 animate-spin rounded-full border-2 border-dashed border-[#93C5FD]" />
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#2563EB]">
              <ClipboardList size={22} className="animate-pulse" />
            </div>
          </div>
          <p className="mt-4 text-sm font-extrabold text-[#0B1B3A]">
            Loading Booking Details...
          </p>
          <p className="mt-1 text-xs font-medium text-[#6B7C99]">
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
        style={{ fontFamily: "'DM Sans', sans-serif" }}
        className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#EAF2FF] to-[#F6F9FF] p-5"
      >
        <div className="w-full max-w-sm rounded-[28px] border border-[#DBEAFE] bg-white p-8 text-center shadow-[0_24px_60px_rgba(37,99,235,0.14)]">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
            <FileText size={30} />
          </div>

          <h2 className="text-xl font-extrabold text-[#0B1B3A]">
            Booking Not Found
          </h2>

          <p className="mt-2 text-sm font-medium leading-5 text-[#506386]">
            Unable to find the requested booking details.
          </p>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] px-6 py-3 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5"
          >
            <ArrowLeft size={16} />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Booking Data
  const customer = booking.user || {};
  const mechanic = booking.mechanic || {};
  const mechanicUser = mechanic.user || {};

  const status = (booking.status || "pending").toLowerCase();
  const StatusIcon = statusIcons[status] || AlertCircle;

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

        .fx-admin-up {
          animation: fxAdminFadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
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
        {/* ================= TOP NAVBAR ================= */}

        <nav className="sticky top-0 z-40 border-b border-[#DBEAFE]/90 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1500px] items-center justify-between px-4 py-3 md:px-8">
            {/* Logo */}
            <Link to="/admin/dashboard" className="group flex items-center gap-3">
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

            {/* Navbar Right */}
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
                aria-label="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4ECFA] bg-[#F8FAFF] text-[#506386] transition hover:border-[#BFDBFE] hover:bg-[#EAF2FF] hover:text-[#1D4ED8]"
              >
                <Bell size={19} />
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
              </button>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Open menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_8px_20px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5 active:scale-95"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
          <div className="fx-admin-shimmer h-[2px]" />
        </nav>

        {/* ================= RIGHT SIDE SLIDE MENU ================= */}

        <div
          onClick={() => setIsSidebarOpen(false)}
          className={`fixed inset-0 z-50 bg-[#0B1B3A]/45 backdrop-blur-[2px] transition-all duration-300 ${
            isSidebarOpen
              ? "visible opacity-100"
              : "pointer-events-none invisible opacity-0"
          }`}
        />

        <aside
          className={`fixed right-0 top-0 z-[60] flex h-full w-[290px] flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out sm:w-[340px] ${
            isSidebarOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Sidebar Header */}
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
                    Admin Dashboard
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white transition hover:rotate-90 hover:bg-white hover:text-[#1D4ED8]"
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
                  Administrator
                </p>
              </div>
            </div>
          </div>

          {/* Sidebar Navigation */}
          <div className="flex-1 overflow-y-auto p-5">
            <p className="mb-3 px-2 text-[11px] font-extrabold uppercase tracking-wider text-[#8A98B3]">
              Main Menu
            </p>

            <div className="space-y-1.5">
              {sidebarLinks.map((item) => {
                const Icon = item.icon;
                const isActive = item.title === "All Bookings";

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
                      className={isActive ? "text-[#2563EB]" : "opacity-40"}
                    />
                  </Link>
                );
              })}
            </div>

            <div className="my-5 h-px bg-[#E4ECFA]" />

            <p className="mb-3 px-2 text-[11px] font-extrabold uppercase tracking-wider text-[#8A98B3]">
              Other
            </p>

            <Link
              to="/"
              onClick={() => setIsSidebarOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-[#506386] transition hover:bg-[#F3F8FF] hover:text-[#1D4ED8]"
            >
              <Home size={18} className="text-[#8A98B3]" />
              <span className="text-sm font-bold">Visit Website</span>
            </Link>

            <div className="mt-6 rounded-2xl border border-[#DBEAFE] bg-gradient-to-br from-[#EAF2FF] to-[#F6FAFF] p-4">
              <div className="mb-1.5 flex items-center gap-2 text-[#1D4ED8]">
                <ShieldCheck size={17} />
                <p className="text-xs font-extrabold">Admin Access</p>
              </div>

              <p className="text-xs font-medium leading-relaxed text-[#506386]">
                Manage customers, mechanics, and service bookings from one
                place.
              </p>
            </div>
          </div>
        </aside>

        {/* ================= MAIN CONTENT ================= */}

        <main className="mx-auto max-w-[1500px] p-4 md:p-8">
          {/* Breadcrumb */}
          <div className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6B7C99]">
            <Link
              to="/admin/dashboard"
              className="transition hover:text-[#2563EB]"
            >
              Admin
            </Link>

            <ChevronRight size={13} />

            <Link
              to="/admin/bookings"
              className="transition hover:text-[#2563EB]"
            >
              Bookings
            </Link>

            <ChevronRight size={13} />

            <span className="font-extrabold text-[#1D4ED8]">
              Booking Details
            </span>
          </div>

          {/* ================= PAGE HEADER ================= */}

          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3.5">
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Go back"
                className="group flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DBEAFE] bg-white text-[#506386] shadow-2xs transition hover:border-[#2563EB] hover:bg-[#EAF2FF] hover:text-[#1D4ED8]"
              >
                <ArrowLeft
                  size={20}
                  className="transition-transform duration-200 group-hover:-translate-x-0.5"
                />
              </button>

              <div>
                <h1 className="fx-admin-display text-2xl font-extrabold tracking-tight text-[#0B1B3A] md:text-3xl">
                  Booking Details
                </h1>

                <p className="mt-1 text-xs font-medium text-[#6B7C99] sm:text-sm">
                  Complete booking audit, participant contacts, and pricing
                  breakdown
                </p>
              </div>
            </div>

            <div
              className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-xs font-extrabold capitalize shadow-2xs sm:text-sm ${
                statusStyles[status] ||
                "border-slate-200 bg-slate-100 text-slate-600"
              }`}
            >
              <StatusIcon size={17} />
              {status.replace("-", " ")}
            </div>
          </div>

          {/* ================= BOOKING SUMMARY HERO ================= */}

          <div className="fx-admin-up fx-admin-hero-bg relative mb-7 overflow-hidden rounded-[28px] p-6 text-white shadow-[0_22px_55px_rgba(37,99,235,0.24)] md:p-8">
            <div className="fx-admin-dots pointer-events-none absolute inset-0" />

            <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur-xs">
                  <ClipboardList size={14} />
                  <span>Booking Reference</span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="fx-admin-display break-all text-xl font-extrabold md:text-2xl">
                    #{booking._id}
                  </h2>

                  <button
                    type="button"
                    onClick={handleCopyId}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white hover:text-[#1D4ED8] active:scale-95"
                  >
                    {copiedId ? (
                      <>
                        <Check size={13} className="text-emerald-300" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>Copy ID</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-2.5 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/95 sm:text-sm">
                  <Wrench size={14} />
                  <span>{booking.service || "Service booking"}</span>
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:min-w-[420px]">
                <div className="rounded-2xl border border-white/20 bg-white/15 p-3.5 backdrop-blur-xs">
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/80">
                    <CalendarDays size={13} />
                    <span>Created On</span>
                  </div>

                  <p className="text-xs font-extrabold sm:text-sm">
                    {formatDate(booking.createdAt)}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/20 bg-white/15 p-3.5 backdrop-blur-xs">
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/80">
                    <Clock size={13} />
                    <span>Last Updated</span>
                  </div>

                  <p className="text-xs font-extrabold sm:text-sm">
                    {formatDate(booking.updatedAt)}
                  </p>
                </div>

                {booking.completedAt && (
                  <div className="rounded-2xl border border-emerald-300/30 bg-emerald-400/20 p-3.5 backdrop-blur-xs sm:col-span-2">
                    <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-100">
                      <CheckCircle size={13} />
                      <span>Completed On</span>
                    </div>

                    <p className="text-xs font-extrabold sm:text-sm">
                      {formatDate(booking.completedAt)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ================= CUSTOMER + MECHANIC ================= */}

          <div className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Customer */}
            <SectionCard
              icon={User}
              title="Customer Details"
              subtitle="Customer who created this booking"
              iconColor="blue"
              delay="0.06s"
            >
              <div className="mb-5 flex items-center gap-4 rounded-2xl border border-[#DBEAFE] bg-gradient-to-r from-[#EAF2FF] to-[#F6FAFF] p-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-xl font-extrabold text-white shadow-[0_8px_18px_rgba(37,99,235,0.24)]">
                  {(customer.name || "U").charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0">
                  <h3 className="fx-admin-display truncate text-base font-extrabold text-[#0B1B3A]">
                    {customer.name || "Unknown Customer"}
                  </h3>

                  <span className="mt-1 inline-block rounded-full border border-[#BFDBFE] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#1D4ED8]">
                    Verified Customer
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <DetailItem
                  icon={User}
                  label="Full Name"
                  value={customer.name}
                  accent="blue"
                />

                <DetailItem
                  icon={Phone}
                  label="Phone Number"
                  value={customer.phone}
                  accent="sky"
                />

                <div className="sm:col-span-2">
                  <DetailItem
                    icon={Mail}
                    label="Email Address"
                    value={customer.email}
                    accent="indigo"
                  />
                </div>
              </div>
            </SectionCard>

            {/* Mechanic */}
            <SectionCard
              icon={Wrench}
              title="Mechanic Details"
              subtitle="Assigned service provider"
              iconColor="sky"
              delay="0.12s"
            >
              <div className="mb-5 flex items-center gap-4 rounded-2xl border border-[#DBEAFE] bg-gradient-to-r from-[#EAF2FF] to-[#F6FAFF] p-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0EA5E9] to-[#2563EB] text-white shadow-[0_8px_18px_rgba(14,165,233,0.24)]">
                  <Wrench size={24} />
                </div>

                <div className="min-w-0">
                  <h3 className="fx-admin-display truncate text-base font-extrabold text-[#0B1B3A]">
                    {mechanicUser.name || "Unknown Mechanic"}
                  </h3>

                  <span className="mt-1 inline-block rounded-full border border-[#BFDBFE] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0284C7]">
                    {mechanic.shopName || "Service Provider"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <DetailItem
                  icon={Store}
                  label="Shop Name"
                  value={mechanic.shopName}
                  accent="sky"
                />

                <DetailItem
                  icon={User}
                  label="Mechanic Name"
                  value={mechanicUser.name}
                  accent="blue"
                />

                <DetailItem
                  icon={Phone}
                  label="Phone Number"
                  value={mechanicUser.phone}
                  accent="sky"
                />

                <DetailItem
                  icon={BriefcaseBusiness}
                  label="Experience"
                  value={mechanic.experience}
                  accent="indigo"
                />

                <div className="sm:col-span-2">
                  <DetailItem
                    icon={Mail}
                    label="Email Address"
                    value={mechanicUser.email}
                    accent="blue"
                  />
                </div>
              </div>
            </SectionCard>
          </div>

          {/* ================= SERVICE + PRICE ================= */}

          <div className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Service Details */}
            <SectionCard
              icon={Wrench}
              title="Service Details"
              subtitle="Requested repair information"
              iconColor="indigo"
              delay="0.18s"
            >
              <div className="mb-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <DetailItem
                  icon={FileText}
                  label="Service Category"
                  value={booking.service}
                  accent="blue"
                />

                <DetailItem
                  icon={CalendarDays}
                  label="Booking Date"
                  value={formatDate(booking.createdAt)}
                  accent="sky"
                />

                <DetailItem
                  icon={IndianRupee}
                  label="Mechanic Service Charges"
                  value={
                    mechanic.serviceCharges !== undefined
                      ? `₹${mechanic.serviceCharges}`
                      : "Not available"
                  }
                  accent="emerald"
                />

                <DetailItem
                  icon={Clock}
                  label="Booking Status"
                  value={status.replace("-", " ")}
                  accent="indigo"
                />
              </div>

              <div className="border-t border-[#E4ECFA] pt-4">
                <div className="mb-2.5 flex items-center gap-2">
                  <FileText size={16} className="text-[#2563EB]" />

                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                    Problem Description
                  </p>
                </div>

                <div className="rounded-2xl border border-[#DBEAFE] bg-[#F8FAFF] p-4">
                  <p className="whitespace-pre-wrap text-sm font-medium leading-relaxed text-[#506386]">
                    {booking.description || "No description provided"}
                  </p>
                </div>
              </div>
            </SectionCard>

            {/* Price Details */}
            <SectionCard
              icon={IndianRupee}
              title="Price Details"
              subtitle="Complete booking price breakdown"
              iconColor="emerald"
              delay="0.24s"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#E4ECFA] bg-[#F8FAFF] p-4 transition hover:border-[#BFDBFE] hover:bg-white">
                  <div>
                    <p className="text-sm font-extrabold text-[#0B1B3A]">
                      Customer Offer
                    </p>

                    <p className="mt-0.5 text-xs font-medium text-[#6B7C99]">
                      Amount offered by customer
                    </p>
                  </div>

                  <p className="fx-admin-display text-lg font-extrabold text-[#0B1B3A]">
                    ₹{booking.userOffer ?? 0}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#E4ECFA] bg-[#F8FAFF] p-4 transition hover:border-[#BFDBFE] hover:bg-white">
                  <div>
                    <p className="text-sm font-extrabold text-[#0B1B3A]">
                      Mechanic Price
                    </p>

                    <p className="mt-0.5 text-xs font-medium text-[#6B7C99]">
                      Price quoted by mechanic
                    </p>
                  </div>

                  <p className="fx-admin-display text-lg font-extrabold text-[#0B1B3A]">
                    ₹{booking.mechanicPrice ?? 0}
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-200/90 bg-gradient-to-br from-emerald-50 to-teal-50/70 p-5 shadow-[0_6px_18px_rgba(16,185,129,0.08)]">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-extrabold text-emerald-900">
                        Final Booking Price
                      </p>

                      <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                        Final confirmed service amount
                      </p>
                    </div>

                    <div className="flex items-center gap-0.5 text-emerald-700">
                      <IndianRupee size={22} />

                      <span className="fx-admin-display text-3xl font-extrabold">
                        {booking.finalPrice ?? 0}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </SectionCard>
          </div>

          {/* ================= ADDRESS DETAILS ================= */}

          <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Customer Address */}
            <SectionCard
              icon={MapPin}
              title="Customer Address"
              subtitle="Location where the service is requested"
              iconColor="amber"
              delay="0.3s"
            >
              <AddressDetails address={booking.userAddress} />
            </SectionCard>

            {/* Mechanic Address */}
            <SectionCard
              icon={MapPin}
              title="Mechanic Address"
              subtitle="Mechanic's registered workshop address"
              iconColor="blue"
              delay="0.36s"
            >
              <AddressDetails address={booking.mechanicAddress} />
            </SectionCard>
          </div>

          {/* ================= FOOTER ================= */}

          <footer className="flex flex-col items-center justify-between gap-3 border-t border-[#DBEAFE] py-6 sm:flex-row">
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#6B7C99]">
              <Sparkles size={13} className="text-[#2563EB]" />©{" "}
              {new Date().getFullYear()} FixNear Admin Panel. All rights
              reserved.
            </p>

            <Link
              to="/admin/bookings"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#EAF2FF] px-4 py-2 text-xs font-extrabold text-[#1D4ED8] transition hover:bg-[#2563EB] hover:text-white sm:text-sm"
            >
              Back to All Bookings
              <ArrowUpRight size={16} />
            </Link>
          </footer>
        </main>
      </div>
    </>
  );
};