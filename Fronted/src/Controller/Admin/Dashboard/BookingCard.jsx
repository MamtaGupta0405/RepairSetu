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
    badge: "border-[#EAB308]/55 bg-[#FEFCE8] text-[#B45309]",
    bar: "from-[#D97706] via-[#EAB308] to-[#FACC15]",
    icon: AlertCircle,
  },
  accepted: {
    badge: "border-[#0D3B38]/25 bg-[#F0F5F3] text-[#0D3B38]",
    bar: "from-[#072422] via-[#0D3B38] to-[#134E4A]",
    icon: CheckCircle,
  },
  "in-progress": {
    badge: "border-sky-200 bg-sky-50 text-sky-700",
    bar: "from-[#0284C7] to-[#0EA5E9]",
    icon: Clock,
  },
  completed: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    bar: "from-emerald-600 to-emerald-400",
    icon: CheckCircle,
  },
  cancelled: {
    badge: "border-rose-200 bg-rose-50 text-rose-700",
    bar: "from-rose-600 to-rose-400",
    icon: XCircle,
  },
  rejected: {
    badge: "border-slate-200 bg-slate-100 text-slate-600",
    bar: "from-slate-500 to-slate-400",
    icon: XCircle,
  },
};

export const BookingCard = ({ booking }) => {
  const navigate = useNavigate();

  const status = (booking?.status || "pending").toLowerCase();
  const currentStatus = statusConfig[status] || {
    badge: "border-slate-200 bg-slate-100 text-slate-600",
    bar: "from-[#072422] via-[#0D3B38] to-[#EAB308]",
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
    <>
      <style>{`
        @keyframes fxCardFadeIn {
          0%   { opacity: 0; transform: translateY(16px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fxCardShine {
          0%   { transform: translateX(-140%) skewX(-20deg); }
          55%, 100% { transform: translateX(260%) skewX(-20deg); }
        }

        .fx-booking-card-anim {
          animation: fxCardFadeIn 0.48s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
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

        .fx-booking-btn {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1.5px solid rgba(234, 179, 8, 0.6);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }
        .fx-booking-btn::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }
        .fx-booking-btn:hover::before {
          transform: translateX(0);
        }
        .fx-booking-btn:hover {
          transform: translateY(-2px);
          color: #141413;
          box-shadow: 0 12px 26px -6px rgba(217, 119, 6, 0.45);
        }
        .fx-booking-btn::after {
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
          animation: fxCardShine 3.2s infinite;
          z-index: 1;
          pointer-events: none;
        }
        .fx-booking-btn > * {
          position: relative;
          z-index: 2;
        }

        @media (prefers-reduced-motion: reduce) {
          .fx-booking-card-anim, .fx-booking-card-shine::after, .fx-booking-btn, .fx-booking-btn::before, .fx-booking-btn::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="fx-booking-card-anim fx-booking-card-shine group rounded-[24px] border border-[#0D3B38]/14 bg-white p-5 shadow-[0_10px_26px_-10px_rgba(13,59,56,0.1)] transition-all duration-300 hover:-translate-y-1 hover:border-[#EAB308]/65 hover:shadow-[0_20px_44px_-12px_rgba(13,59,56,0.18)] sm:p-6"
      >
        {/* Top Status Accent Bar */}
        <div
          className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${currentStatus.bar} transition-all duration-300 group-hover:h-1.5`}
        />

        {/* Top Section: Booking ID & Status */}
        <div className="relative z-[1] mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[1.4px] text-[#71717A]">
              <Hash size={11} className="text-[#D97706]" />
              <span>Booking ID</span>
            </div>

            <h2 className="mt-1 break-all font-mono text-xs font-bold text-[#141413] sm:text-[13px]">
              {booking?._id || "N/A"}
            </h2>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold capitalize whitespace-nowrap ${currentStatus.badge}`}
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

        {/* Requested Service Banner */}
        <div className="relative z-[1] mb-4 rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3.5 transition-colors duration-200 group-hover:border-[#EAB308]/50">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#EAB308]/45 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] text-[#EAB308] shadow-[0_6px_16px_-4px_rgba(13,59,56,0.3)] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
              <Wrench size={19} />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[1.4px] text-[#71717A]">
                Requested Service
              </p>
              <h3 className="mt-0.5 truncate text-base font-extrabold text-[#141413]">
                {booking?.service || "N/A"}
              </h3>
            </div>
          </div>
        </div>

        {/* Customer & Mechanic Tiles */}
        <div className="relative z-[1] mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#0D3B38]/10 bg-[#FAF9F6] p-3 transition-colors duration-200 group-hover:border-[#0D3B38]/20 group-hover:bg-white">
            <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[1.3px] text-[#71717A]">
              <User size={12} className="text-[#0D3B38]" />
              <span>Customer</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#EAB308]/55 bg-[#0D3B38] text-[11px] font-extrabold text-[#FEF08A]">
                {customerName.charAt(0).toUpperCase()}
              </span>
              <p className="truncate text-sm font-bold text-[#141413]">
                {customerName}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0D3B38]/10 bg-[#FAF9F6] p-3 transition-colors duration-200 group-hover:border-[#0D3B38]/20 group-hover:bg-white">
            <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[1.3px] text-[#71717A]">
              <Wrench size={12} className="text-[#D97706]" />
              <span>Mechanic</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#EAB308]/50 bg-[#FEFCE8] text-[11px] font-extrabold text-[#B45309]">
                {mechanicName.charAt(0).toUpperCase()}
              </span>
              <p className="truncate text-sm font-bold text-[#141413]">
                {mechanicName}
              </p>
            </div>
          </div>
        </div>

        {/* Date & Final Price */}
        <div className="relative z-[1] mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#0D3B38]/10 bg-[#FAF9F6] px-4 py-3">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#71717A]">
              <CalendarDays size={13} className="text-[#0D3B38]" />
              <span>Booking Date</span>
            </div>

            <p className="mt-0.5 text-sm font-extrabold text-[#141413]">
              {formatDate(booking?.createdAt)}
            </p>
          </div>

          <div className="h-8 w-px bg-[#0D3B38]/12" />

          <div className="text-right">
            <div className="flex items-center justify-end gap-1 text-[11px] font-bold text-[#71717A]">
              <IndianRupee size={13} className="text-[#D97706]" />
              <span>Final Price</span>
            </div>

            <p className="mt-0.5 text-lg font-extrabold text-[#0D3B38]">
              ₹{booking?.finalPrice ?? booking?.mechanicPrice ?? 0}
            </p>
          </div>
        </div>

        {/* View Details CTA */}
        <button
          type="button"
          onClick={() => navigate(`/admin/booking/${booking?._id}`)}
          className="fx-booking-btn group/btn flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-extrabold shadow-[0_10px_22px_-6px_rgba(13,59,56,0.35)] active:scale-[0.98]"
        >
          <Eye
            size={16}
            className="text-[#EAB308] group-hover/btn:text-[#141413]"
          />
          <span>View Booking Details</span>
          <ArrowUpRight
            size={15}
            className="text-[#EAB308] transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 group-hover/btn:text-[#141413]"
          />
        </button>
      </div>
    </>
  );
};
