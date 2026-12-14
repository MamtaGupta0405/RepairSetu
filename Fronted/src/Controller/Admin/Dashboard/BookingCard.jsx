import React from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Wrench,
  CalendarDays,
  IndianRupee,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowUpRight,
  Hash,
} from "lucide-react";

const statusConfig = {
  pending: {
    badge: "border-amber-200/90 bg-amber-50 text-amber-700",
    bar: "from-amber-400 to-orange-400",
    icon: AlertCircle,
  },
  accepted: {
    badge: "border-[#BFDBFE] bg-[#EAF2FF] text-[#1D4ED8]",
    bar: "from-[#1D4ED8] to-[#3B82F6]",
    icon: CheckCircle,
  },
  "in-progress": {
    badge: "border-sky-200/90 bg-sky-50 text-sky-700",
    bar: "from-[#0EA5E9] to-[#38BDF8]",
    icon: Clock,
  },
  completed: {
    badge: "border-emerald-200/90 bg-emerald-50 text-emerald-700",
    bar: "from-emerald-500 to-teal-400",
    icon: CheckCircle,
  },
  cancelled: {
    badge: "border-rose-200/90 bg-rose-50 text-rose-700",
    bar: "from-rose-500 to-red-400",
    icon: XCircle,
  },
  rejected: {
    badge: "border-slate-200 bg-slate-100 text-slate-600",
    bar: "from-slate-400 to-slate-500",
    icon: XCircle,
  },
};

export const BookingCard = ({ booking }) => {
  const navigate = useNavigate();

  const status = (booking?.status || "pending").toLowerCase();
  const currentStatus = statusConfig[status] || {
    badge: "border-slate-200 bg-slate-100 text-slate-600",
    bar: "from-[#2563EB] to-[#0EA5E9]",
    icon: AlertCircle,
  };
  const StatusIcon = currentStatus.icon;

  const customerName = booking?.user?.name || "Not assigned";
  const mechanicName =
    booking?.mechanic?.shopName ||
    booking?.mechanic?.name ||
    booking?.mechanic?.user?.name ||
    "Not assigned";

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div
      style={{ fontFamily: "'DM Sans', sans-serif" }}
      className="group relative overflow-hidden rounded-[24px] border border-[#DBEAFE] bg-white p-5 shadow-[0_8px_24px_rgba(37,99,235,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-[0_18px_40px_rgba(37,99,235,0.14)] sm:p-6"
    >
      {/* Top Status Accent Bar */}
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${currentStatus.bar}`}
      />

      {/* Top Section: Booking ID & Status */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#8A98B3]">
            <Hash size={11} className="text-[#2563EB]" />
            <span>Booking ID</span>
          </div>

          <h2 className="mt-1 break-all font-mono text-xs font-bold text-[#0B1B3A] sm:text-[13px]">
            {booking?._id || "N/A"}
          </h2>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold capitalize whitespace-nowrap ${currentStatus.badge}`}
        >
          <StatusIcon size={14} />
          {status.replace("-", " ")}
        </span>
      </div>

      {/* Requested Service Banner */}
      <div className="mb-4 rounded-2xl border border-[#DBEAFE] bg-gradient-to-r from-[#EAF2FF] to-[#F6FAFF] p-3.5 transition-colors group-hover:border-[#BFDBFE]">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_6px_16px_rgba(37,99,235,0.24)]">
            <Wrench size={20} />
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7C99]">
              Requested Service
            </p>
            <h3 className="fx-admin-display mt-0.5 truncate text-base font-extrabold text-[#0B1B3A]">
              {booking?.service || "N/A"}
            </h3>
          </div>
        </div>
      </div>

      {/* Customer & Mechanic Tiles */}
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[#E4ECFA] bg-[#F8FAFF] p-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7C99]">
            <User size={13} className="text-[#2563EB]" />
            <span>Customer</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE] text-[11px] font-extrabold text-[#1D4ED8]">
              {customerName.charAt(0).toUpperCase()}
            </span>
            <p className="truncate text-sm font-bold text-[#0B1B3A]">
              {customerName}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#E4ECFA] bg-[#F8FAFF] p-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7C99]">
            <Wrench size={13} className="text-[#0EA5E9]" />
            <span>Mechanic</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-100 text-[11px] font-extrabold text-[#0284C7]">
              {mechanicName.charAt(0).toUpperCase()}
            </span>
            <p className="truncate text-sm font-bold text-[#0B1B3A]">
              {mechanicName}
            </p>
          </div>
        </div>
      </div>

      {/* Date & Final Price */}
      <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#E4ECFA] bg-[#FAFBFD] px-4 py-3">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#6B7C99]">
            <CalendarDays size={13} className="text-[#2563EB]" />
            <span>Booking Date</span>
          </div>

          <p className="mt-0.5 text-sm font-extrabold text-[#0B1B3A]">
            {formatDate(booking?.createdAt)}
          </p>
        </div>

        <div className="h-8 w-px bg-[#E4ECFA]" />

        <div className="text-right">
          <div className="flex items-center justify-end gap-1 text-[11px] font-bold text-[#6B7C99]">
            <IndianRupee size={13} className="text-emerald-600" />
            <span>Final Price</span>
          </div>

          <p className="fx-admin-display mt-0.5 text-lg font-extrabold text-emerald-600">
            ₹{booking?.finalPrice ?? booking?.mechanicPrice ?? 0}
          </p>
        </div>
      </div>

      {/* View Details CTA */}
      <button
        type="button"
        onClick={() => navigate(`/admin/booking/${booking?._id}`)}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(37,99,235,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(37,99,235,0.35)] active:scale-[0.98]"
      >
        <Eye size={16} />
        <span>View Booking Details</span>
        <ArrowUpRight
          size={15}
          className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      </button>
    </div>
  );
};