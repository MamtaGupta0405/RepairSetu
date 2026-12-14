import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";

import {
  getBookingDetailsThunk,
  acceptBookingThunk,
  acceptUserOfferThunk,
  updateBookingStatusThunk,
} from "../../../Store/Booking/MechanicBooking/MechanicBookingApi";

import { openRejectBookingPopup } from "../../../Store/Booking/MechanicBooking/MechanicBookingSlice";
import { getChatByBookingThunk } from "../../../Store/Chat/ChatApi";

import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Clock,
  Wrench,
  IndianRupee,
  FileText,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  RefreshCw,
  ClipboardList,
  MessageCircle,
  Sparkles,
  Send,
  Copy,
  Check,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

import { RejectPopup } from "./RejectPopup";

export const BookingDetail = () => {
  const { BookingId } = useParams();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { booking, loading, actionLoading, isRejectBookingPopupOpen } =
    useSelector((state) => state.mechanicBookingReducer);

  const [price, setPrice] = useState("");
  const [messageLoading, setMessageLoading] = useState(false);
  const [offerLoading, setOfferLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  // FETCH BOOKING DETAILS
  useEffect(() => {
    if (BookingId) {
      dispatch(getBookingDetailsThunk(BookingId));
    }
  }, [dispatch, BookingId]);

  useEffect(() => {
    if (booking?.mechanicPrice != null) {
      setPrice(booking.mechanicPrice);
    }
  }, [booking?.mechanicPrice]);

  // BOOKING STATUS
  const normalizedStatus = booking?.status?.toLowerCase();
  const isPending = normalizedStatus === "pending";
  const isAccepted = normalizedStatus === "accepted";
  const isInProgress = normalizedStatus === "in-progress";
  const isCompleted = normalizedStatus === "completed";
  const isRejectedOrCancelled =
    normalizedStatus === "rejected" || normalizedStatus === "cancelled";

  const isPriceAccepted =
    booking?.finalPrice !== null && booking?.finalPrice !== undefined;

  // COPY BOOKING ID
  const handleCopyId = () => {
    if (!booking?._id) return;
    navigator.clipboard?.writeText(booking._id);
    setCopiedId(true);
    toast.success("Booking ID copied!");
    setTimeout(() => setCopiedId(false), 2000);
  };

  // DIRECTLY ACCEPT CUSTOMER'S OFFER
  const handleAcceptUserOffer = async () => {
    try {
      setOfferLoading(true);

      const response = await dispatch(acceptUserOfferThunk(BookingId)).unwrap();

      toast.success(
        response?.message || "Customer's offer accepted successfully!",
      );

      await dispatch(getBookingDetailsThunk(BookingId));
    } catch (error) {
      toast.error(
        error?.message ||
          (typeof error === "string"
            ? error
            : "Unable to accept customer's offer"),
      );
    } finally {
      setOfferLoading(false);
    }
  };

  // SEND MECHANIC'S COUNTER OFFER
  const handleAccept = async () => {
    if (!price || !Number.isFinite(Number(price)) || Number(price) <= 0) {
      toast.error("Please enter a valid service price");
      return;
    }

    try {
      const response = await dispatch(
        acceptBookingThunk({
          bookingId: BookingId,
          price: Number(price),
        }),
      ).unwrap();

      toast.success(response?.message || "Counter offer sent successfully!");

      await dispatch(getBookingDetailsThunk(BookingId));
    } catch (error) {
      toast.error(
        error?.message ||
          (typeof error === "string" ? error : "Unable to send counter offer"),
      );
    }
  };

  // UPDATE BOOKING STATUS
  const handleStatusUpdate = async (status) => {
    try {
      const response = await dispatch(
        updateBookingStatusThunk({
          bookingId: BookingId,
          status,
        }),
      ).unwrap();

      toast.success(
        response?.message || "Booking status updated successfully!",
      );

      await dispatch(getBookingDetailsThunk(BookingId));
    } catch (error) {
      toast.error(
        error?.message ||
          (typeof error === "string"
            ? error
            : "Unable to update booking status"),
      );
    }
  };

  // OPEN CUSTOMER CHAT
  const handleMessage = async () => {
    try {
      setMessageLoading(true);

      const result = await dispatch(getChatByBookingThunk(BookingId)).unwrap();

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
      setMessageLoading(false);
    }
  };

  // DATE & TIME FORMAT
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // STATUS PILL CONFIG
  const getStatusMeta = (status) => {
    const val = status?.toLowerCase();
    if (val === "completed") {
      return {
        pill: "border-emerald-200 bg-emerald-50 text-emerald-800",
        dot: "bg-emerald-500",
        pulse: false,
      };
    }
    if (val === "accepted" || val === "in-progress") {
      return {
        pill: "border-[#EAB308]/50 bg-[#072422]/85 text-[#EAB308]",
        dot: "bg-[#EAB308]",
        pulse: true,
      };
    }
    if (val === "rejected" || val === "cancelled") {
      return {
        pill: "border-rose-200 bg-rose-50 text-rose-700",
        dot: "bg-rose-500",
        pulse: false,
      };
    }
    return {
      pill: "border-[#EAB308]/55 bg-amber-50 text-[#92400E]",
      dot: "bg-[#D97706]",
      pulse: true,
    };
  };

  // PROGRESS STEPPER INDEX
  const stepOrder = ["pending", "accepted", "in-progress", "completed"];
  const currentStepIndex = stepOrder.indexOf(normalizedStatus);

  // ADDRESS CARD COMPONENT
  const AddressCard = ({ title, subtitle, address, accent }) => (
    <div className="group rounded-2xl border border-[#E2DFD7] bg-[#FAF9F6] p-4.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38]/40 hover:bg-white hover:shadow-sm">
      <div className="mb-3 flex items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${accent}`}
        >
          <MapPin size={18} />
        </div>

        <div>
          <h3 className="text-sm font-extrabold text-[#141413]">{title}</h3>
          <p className="text-[11px] font-medium text-[#71717A]">{subtitle}</p>
        </div>
      </div>

      {address ? (
        <div className="space-y-1 pl-1">
          <p className="text-sm font-bold leading-6 text-[#141413]">
            {address.addressLine || "Address not available"}
          </p>

          {address.landmark && (
            <p className="text-xs font-semibold text-[#D97706]">
              Landmark: {address.landmark}
            </p>
          )}

          <p className="text-xs font-medium text-[#71717A]">
            {[address.city, address.state, address.pincode]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
      ) : (
        <p className="pl-1 text-xs font-medium text-[#71717A]">
          Address not available
        </p>
      )}
    </div>
  );

  // LOADING STATE
  if (loading && !booking) {
    return (
      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] p-6 text-[#3F3F46]"
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EAB308]/40 bg-[#0D3B38] text-[#EAB308] shadow-sm">
          <LoaderCircle className="animate-spin" size={30} />
        </div>
        <p className="mt-4 text-sm font-extrabold text-[#141413]">
          Loading booking details...
        </p>
        <p className="mt-1 text-xs font-medium text-[#71717A]">
          Fetching customer and service records
        </p>
      </div>
    );
  }

  // BOOKING NOT FOUND STATE
  if (!booking) {
    return (
      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] p-6 text-center"
      >
        <div className="w-full max-w-sm rounded-3xl border border-[#E2DFD7] bg-white p-8 shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EAB308]/40 bg-[#0D3B38] text-[#EAB308]">
            <ClipboardList size={32} />
          </div>

          <h2 className="text-xl font-extrabold text-[#141413]">
            Booking Not Found
          </h2>

          <p className="mt-2 text-xs font-medium leading-6 text-[#71717A] sm:text-sm">
            This booking may have been removed or the link is invalid.
          </p>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] py-3 text-sm font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 active:scale-95"
          >
            <ArrowLeft size={16} className="text-[#EAB308]" />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const statusMeta = getStatusMeta(booking.status);
  const baseOffer = Number(booking.userOffer) || 0;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes bdWaveUp {
          0% {
            opacity: 0;
            transform: translateY(20px) scale(0.985);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes bdBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        @keyframes bdOrbFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-9px) scale(1.04); }
        }

        .bd-wave-1 { opacity: 0; animation: bdWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.04s forwards; }
        .bd-wave-2 { opacity: 0; animation: bdWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.12s forwards; }
        .bd-wave-3 { opacity: 0; animation: bdWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards; }
        .bd-wave-4 { opacity: 0; animation: bdWaveUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.28s forwards; }

        .bd-shine::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(234, 179, 8, 0.35),
            transparent
          );
          animation: bdBtnShine 3.2s infinite;
        }

        .bd-orb {
          animation: bdOrbFloat 6s ease-in-out infinite;
        }
      `}</style>

      <div
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#F1F6F4] via-[#FAF9F6] to-[#F5F1E8] px-4 py-6 text-[#141413] sm:px-6 sm:py-8 lg:px-8"
      >
        {/* Subtle Ambient Teal & Gold Background Orbs */}
        <div className="bd-orb pointer-events-none fixed -left-24 top-20 h-80 w-80 rounded-full bg-[#0D3B38]/[0.07] blur-3xl" />
        <div
          className="bd-orb pointer-events-none fixed -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#EAB308]/[0.11] blur-3xl"
          style={{ animationDelay: "2s" }}
        />

        <div className="relative z-10 mx-auto max-w-6xl">
          {/* =====================================
              TOP BAR
          ====================================== */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="group inline-flex items-center gap-2 rounded-xl border border-[#E2DFD7] bg-white px-4 py-2.5 text-xs font-extrabold text-[#0D3B38] shadow-2xs transition-all duration-200 hover:-translate-x-1 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-white active:scale-95 sm:text-sm"
            >
              <ArrowLeft
                size={16}
                className="transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-[#EAB308]"
              />
              Back to Bookings
            </button>

            <button
              type="button"
              onClick={handleCopyId}
              title="Click to copy Booking ID"
              className="inline-flex items-center gap-2 rounded-full border border-[#E2DFD7] bg-white px-3.5 py-1.5 text-xs font-bold text-[#3F3F46] shadow-2xs transition hover:border-[#0D3B38]/40 hover:text-[#0D3B38]"
            >
              <span className="text-[#71717A]">ID:</span>
              <span className="font-mono font-extrabold text-[#141413]">
                #{booking._id}
              </span>
              {copiedId ? (
                <Check size={14} className="text-emerald-600" />
              ) : (
                <Copy size={13} className="text-[#D97706]" />
              )}
            </button>
          </div>

          {/* =====================================
              HERO HEADER BANNER
          ====================================== */}
          <section className="bd-wave-1 relative mb-6 overflow-hidden rounded-3xl border border-[#EAB308]/30 bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] p-6 text-white shadow-[0_24px_55px_rgba(13,59,56,0.24)] sm:p-8">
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

            <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[#EAB308]/40 bg-white/[0.07] px-3.5 py-1 backdrop-blur-xs">
                  <Sparkles size={12} className="text-[#EAB308]" />
                  <span className="text-[10px] font-extrabold uppercase tracking-[1.8px] text-[#EAB308]">
                    Mechanic Dashboard • Booking Details
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {booking.service || "Service Request"}{" "}
                  <span className="bg-gradient-to-r from-[#FACC15] via-[#EAB308] to-[#F59E0B] bg-clip-text text-transparent">
                    Overview
                  </span>
                </h1>

                <p className="mt-1.5 max-w-xl text-xs font-medium leading-6 text-white/75 sm:text-sm">
                  Review customer details, negotiate or accept service pricing,
                  and manage real-time job progress.
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-extrabold capitalize shadow-sm ${statusMeta.pill}`}
                >
                  <span className="relative flex h-2.5 w-2.5">
                    {statusMeta.pulse && (
                      <span
                        className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${statusMeta.dot}`}
                      />
                    )}
                    <span
                      className={`relative inline-flex h-2.5 w-2.5 rounded-full ${statusMeta.dot}`}
                    />
                  </span>
                  {booking.status}
                </span>

                <span className="text-[11px] font-semibold text-white/65">
                  Requested on {formatDate(booking.createdAt)}
                </span>
              </div>
            </div>
          </section>

          {/* =====================================
              4-STEP SERVICE PROGRESS TRACKER
          ====================================== */}
          {!isRejectedOrCancelled ? (
            <section className="bd-wave-2 mb-6 rounded-3xl border border-[#E2DFD7] bg-white p-5 shadow-[0_8px_25px_rgba(13,59,56,0.04)] sm:px-8">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  {
                    key: "pending",
                    label: "Request Sent",
                    desc: "Awaiting review",
                  },
                  {
                    key: "accepted",
                    label: "Accepted",
                    desc: "Price & slot confirmed",
                  },
                  {
                    key: "in-progress",
                    label: "In Progress",
                    desc: "Technician working",
                  },
                  {
                    key: "completed",
                    label: "Completed",
                    desc: "Service finished",
                  },
                ].map((step, index) => {
                  const isDone = currentStepIndex >= index;
                  const isCurrent = currentStepIndex === index;

                  return (
                    <div
                      key={step.key}
                      className={`flex items-center gap-3 rounded-2xl border p-3 transition-all ${
                        isCurrent
                          ? "border-[#0D3B38] bg-[#F1F6F4] shadow-2xs"
                          : isDone
                            ? "border-emerald-200/80 bg-emerald-50/50"
                            : "border-[#E2DFD7]/70 bg-[#FAF9F6] opacity-65"
                      }`}
                    >
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${
                          isCurrent
                            ? "bg-[#0D3B38] text-[#EAB308] shadow-xs"
                            : isDone
                              ? "bg-emerald-600 text-white"
                              : "bg-[#E2DFD7] text-[#3F3F46]"
                        }`}
                      >
                        {isDone && !isCurrent ? <Check size={15} /> : index + 1}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-[#141413]">
                          {step.label}
                        </p>
                        <p className="truncate text-[10px] font-medium text-[#71717A]">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : (
            <section className="bd-wave-2 mb-6 flex items-center gap-3.5 rounded-3xl border border-rose-200 bg-rose-50/90 p-5 text-rose-800">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-600 text-white">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 className="text-sm font-extrabold capitalize">
                  Booking {booking.status}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-rose-700">
                  This service request has been {normalizedStatus} and requires
                  no further action.
                </p>
              </div>
            </section>
          )}

          {/* =====================================
              MAIN 2-COLUMN LAYOUT
          ====================================== */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* =====================================
                LEFT COLUMN (7 COLS): CUSTOMER, SERVICE, ADDRESSES
            ====================================== */}
            <div className="bd-wave-3 space-y-6 lg:col-span-7">
              {/* CUSTOMER INFORMATION CARD */}
              <div className="rounded-3xl border border-[#E2DFD7] bg-white p-6 shadow-[0_10px_30px_rgba(13,59,56,0.05)]">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F1F6F4] text-[#0D3B38]">
                      <UserRound size={20} />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-[#141413] sm:text-lg">
                        Customer Information
                      </h2>
                      <p className="text-xs font-medium text-[#71717A]">
                        Verified FixNear customer details
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold text-emerald-800">
                    <ShieldCheck size={13} />
                    Verified
                  </span>
                </div>

                {/* Avatar & Name Header */}
                <div className="flex items-center gap-4 rounded-2xl border border-[#E2DFD7]/80 bg-[#FAF9F6] p-4">
                  {booking.user?.profilePhoto ? (
                    <img
                      src={booking.user.profilePhoto}
                      alt="Customer"
                      className="h-15 w-15 rounded-2xl object-cover ring-2 ring-[#EAB308]/50 shadow-xs"
                    />
                  ) : (
                    <div className="flex h-15 w-15 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/40 bg-gradient-to-br from-[#0D3B38] to-[#134E4A] text-2xl font-extrabold text-[#EAB308] shadow-sm">
                      {booking.user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="truncate text-base font-extrabold text-[#141413] sm:text-lg">
                      {booking.user?.name || "Customer"}
                    </h3>
                    <p className="mt-0.5 text-xs font-bold text-[#D97706]">
                      Customer Account
                    </p>
                  </div>
                </div>

                {/* Email & Phone Grid */}
                <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-2xl border border-[#E2DFD7] bg-white p-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1F6F4] text-[#0D3B38]">
                      <Mail size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                        Email Address
                      </p>
                      <p className="mt-0.5 break-all text-xs font-extrabold text-[#141413] sm:text-sm">
                        {booking.user?.email || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl border border-[#E2DFD7] bg-white p-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                      <Phone size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                        Phone Number
                      </p>
                      <p className="mt-0.5 text-xs font-extrabold text-[#141413] sm:text-sm">
                        {booking.user?.phone || "N/A"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* SERVICE INFORMATION CARD */}
              <div className="rounded-3xl border border-[#E2DFD7] bg-white p-6 shadow-[0_10px_30px_rgba(13,59,56,0.05)]">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308]">
                    <Wrench size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-[#141413] sm:text-lg">
                      Service Information
                    </h2>
                    <p className="text-xs font-medium text-[#71717A]">
                      Category, schedule, and problem summary
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#E2DFD7]/80 bg-[#FAF9F6] p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                      Service Category
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-[#141413]">
                      {booking.service || "N/A"}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E2DFD7]/80 bg-[#FAF9F6] p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                      Booking Status
                    </p>
                    <p className="mt-1 text-sm font-extrabold capitalize text-[#0D3B38]">
                      {booking.status || "N/A"}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl border border-[#E2DFD7]/80 bg-[#FAF9F6] p-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F1F6F4] text-[#0D3B38]">
                      <CalendarDays size={17} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                        Booking Date
                      </p>
                      <p className="mt-0.5 text-xs font-extrabold text-[#141413] sm:text-sm">
                        {formatDate(booking.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl border border-[#E2DFD7]/80 bg-[#FAF9F6] p-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                      <Clock size={17} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                        Booking Time
                      </p>
                      <p className="mt-0.5 text-xs font-extrabold text-[#141413] sm:text-sm">
                        {formatTime(booking.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Problem Description */}
                <div className="mt-4">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#3F3F46]">
                    <FileText size={14} className="text-[#D97706]" />
                    Problem Description
                  </div>

                  <div className="rounded-2xl border border-[#0D3B38]/15 bg-[#F1F6F4]/70 p-4 text-xs font-medium leading-6 text-[#141413] sm:text-sm">
                    {booking.description || "No description provided."}
                  </div>
                </div>
              </div>

              {/* LOCATION INFORMATION CARD */}
              <div className="rounded-3xl border border-[#E2DFD7] bg-white p-6 shadow-[0_10px_30px_rgba(13,59,56,0.05)]">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F1F6F4] text-[#0D3B38]">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-[#141413] sm:text-lg">
                      Location Information
                    </h2>
                    <p className="text-xs font-medium text-[#71717A]">
                      Customer doorstep & workshop addresses
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <AddressCard
                    title="Customer Service Location"
                    subtitle="Where the repair is requested"
                    address={booking.userAddress}
                    accent="bg-[#0D3B38] text-[#EAB308]"
                  />

                  <AddressCard
                    title="Mechanic / Shop Address"
                    subtitle="Your registered workshop location"
                    address={booking.mechanicAddress}
                    accent="bg-amber-50 text-[#D97706]"
                  />
                </div>
              </div>
            </div>

            {/* =====================================
                RIGHT COLUMN (5 COLS): PRICING, CHAT, STATUS
            ====================================== */}
            <div className="bd-wave-4 space-y-6 lg:col-span-5">
              {/* BOOKING PRICE & NEGOTIATION CARD */}
              <div className="overflow-hidden rounded-3xl border border-[#E2DFD7] bg-white shadow-[0_14px_38px_rgba(13,59,56,0.07)]">
                <div className="h-1.5 w-full bg-gradient-to-r from-[#0D3B38] via-[#EAB308] to-[#134E4A]" />

                <div className="p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308]">
                      <IndianRupee size={20} />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-[#141413] sm:text-lg">
                        Booking Price
                      </h2>
                      <p className="text-xs font-medium text-[#71717A]">
                        Offer negotiation & service fee
                      </p>
                    </div>
                  </div>

                  {/* Customer Offer Banner */}
                  <div className="mb-5 rounded-2xl border border-[#0D3B38]/15 bg-gradient-to-r from-[#F1F6F4] via-[#FAF9F6] to-[#F5F1E8] p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#3F3F46]">
                        Customer Offered Price
                      </span>
                      <span className="rounded-full border border-[#EAB308]/40 bg-amber-50 px-2.5 py-0.5 text-[10px] font-extrabold text-[#92400E]">
                        Initial Offer
                      </span>
                    </div>

                    <p className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#0D3B38]">
                      ₹{booking.userOffer ?? 0}
                    </p>
                  </div>

                  {/* PENDING STATE ACTIONS */}
                  {isPending && (
                    <>
                      <div className="mb-4 rounded-2xl border border-emerald-200/80 bg-emerald-50/80 p-3.5">
                        <p className="text-xs font-medium leading-5 text-emerald-900">
                          If you agree with the customer's offered price, accept
                          it directly — no extra customer approval will be
                          needed.
                        </p>
                      </div>

                      {/* DIRECT ACCEPT CUSTOMER OFFER */}
                      <button
                        type="button"
                        onClick={handleAcceptUserOffer}
                        disabled={actionLoading || offerLoading}
                        className="bd-shine relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] px-4 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(13,59,56,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-55"
                      >
                        {offerLoading ? (
                          <LoaderCircle
                            className="animate-spin text-[#EAB308]"
                            size={18}
                          />
                        ) : (
                          <CheckCircle2 size={18} className="text-[#EAB308]" />
                        )}
                        <span>
                          {offerLoading
                            ? "Accepting Offer..."
                            : `Accept Customer Offer ₹${booking.userOffer ?? 0}`}
                        </span>
                      </button>

                      {/* DIVIDER */}
                      <div className="my-5 flex items-center gap-3">
                        <div className="h-px flex-1 bg-[#E2DFD7]" />
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#71717A]">
                          Or Send Counter Offer
                        </span>
                        <div className="h-px flex-1 bg-[#E2DFD7]" />
                      </div>

                      {/* COUNTER OFFER INPUT */}
                      <div>
                        <div className="mb-2 flex items-center justify-between">
                          <label className="text-xs font-extrabold text-[#141413]">
                            Your Counter Offer (₹)
                          </label>

                          <div className="flex items-center gap-1">
                            {[50, 100, 200].map((bump) => (
                              <button
                                key={bump}
                                type="button"
                                disabled={actionLoading || offerLoading}
                                onClick={() => setPrice(baseOffer + bump)}
                                className="rounded-lg border border-[#E2DFD7] bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-extrabold text-[#0D3B38] transition hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308]"
                              >
                                +₹{bump}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="mb-4 flex h-12 items-center gap-2.5 rounded-2xl border border-[#E2DFD7] bg-[#FAF9F6] px-3.5 transition-all focus-within:border-[#0D3B38] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#0D3B38]/10">
                          <IndianRupee
                            size={17}
                            className="shrink-0 text-[#0D3B38]"
                          />
                          <input
                            type="number"
                            min="1"
                            placeholder="Enter your service price"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            disabled={actionLoading || offerLoading}
                            className="w-full bg-transparent text-sm font-extrabold text-[#141413] outline-none placeholder:font-medium placeholder:text-[#71717A]"
                          />
                        </div>

                        <div className="space-y-2.5">
                          <button
                            type="button"
                            onClick={handleAccept}
                            disabled={actionLoading || offerLoading}
                            className="bd-shine relative flex h-11.5 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl border border-[#EAB308]/50 bg-gradient-to-r from-[#D97706] via-[#EAB308] to-[#FACC15] px-4 text-sm font-extrabold text-[#141413] shadow-[0_10px_22px_rgba(217,119,6,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-55"
                          >
                            {actionLoading ? (
                              <LoaderCircle
                                className="animate-spin"
                                size={18}
                              />
                            ) : (
                              <Send size={17} />
                            )}
                            <span>Send Counter Offer</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              dispatch(openRejectBookingPopup(BookingId))
                            }
                            disabled={actionLoading || offerLoading}
                            className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50/85 px-4 text-sm font-extrabold text-rose-600 transition-all duration-200 hover:border-rose-300 hover:bg-rose-600 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-55"
                          >
                            <XCircle size={17} />
                            <span>Reject Booking</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  {/* ACCEPTED / ONGOING / COMPLETED PRICE DISPLAY */}
                  {!isPending && (
                    <div className="rounded-2xl border border-[#E2DFD7] bg-[#FAF9F6] p-4">
                      <span className="text-xs font-bold text-[#71717A]">
                        Confirmed Service Price
                      </span>

                      <p className="mt-1 text-2xl font-extrabold text-[#141413]">
                        ₹{booking.finalPrice ?? booking.mechanicPrice ?? 0}
                      </p>

                      {isPriceAccepted ? (
                        <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-800">
                          <CheckCircle2 size={14} />
                          Final price confirmed
                        </div>
                      ) : (
                        <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#EAB308]/50 bg-amber-50 px-3 py-1 text-xs font-bold text-[#92400E]">
                          <Clock size={14} />
                          Waiting for customer to accept your counter offer
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* MESSAGE CUSTOMER CARD */}
              <div className="rounded-3xl border border-[#E2DFD7] bg-white p-6 shadow-[0_10px_30px_rgba(13,59,56,0.05)]">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F1F6F4] text-[#0D3B38]">
                    <MessageCircle size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-[#141413]">
                      Customer Communication
                    </h2>
                    <p className="text-xs font-medium text-[#71717A]">
                      Direct real-time chat
                    </p>
                  </div>
                </div>

                <p className="mb-4 text-xs font-medium leading-6 text-[#3F3F46]">
                  Discuss the appliance issue, clarify spare parts, and share
                  arrival updates with your customer.
                </p>

                <button
                  type="button"
                  onClick={handleMessage}
                  disabled={messageLoading}
                  className="flex h-11.5 w-full items-center justify-center gap-2 rounded-2xl border border-[#0D3B38]/25 bg-[#F1F6F4] px-4 text-sm font-extrabold text-[#0D3B38] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-[#EAB308] hover:shadow-[0_10px_22px_rgba(13,59,56,0.22)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {messageLoading ? (
                    <LoaderCircle className="animate-spin" size={18} />
                  ) : (
                    <MessageCircle size={18} />
                  )}
                  <span>
                    {messageLoading ? "Opening Chat..." : "Message Customer"}
                  </span>
                </button>
              </div>

              {/* STATUS MANAGEMENT CARD */}
              {(isAccepted || isInProgress) && (
                <div className="rounded-3xl border border-[#E2DFD7] bg-white p-6 shadow-[0_10px_30px_rgba(13,59,56,0.05)]">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0D3B38] text-[#EAB308]">
                      <RefreshCw size={20} />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-[#141413]">
                        Update Booking Status
                      </h2>
                      <p className="text-xs font-medium text-[#71717A]">
                        Move this job to the next stage
                      </p>
                    </div>
                  </div>

                  <p className="mb-4 text-xs font-medium leading-6 text-[#3F3F46]">
                    Keep your customer informed by updating the live status of
                    this service request.
                  </p>

                  <div className="space-y-3">
                    {isAccepted && (
                      <>
                        {!isPriceAccepted && (
                          <div className="rounded-2xl border border-[#EAB308]/50 bg-amber-50/90 p-3.5 text-xs font-medium leading-5 text-[#92400E]">
                            Customer must accept your counter offer before you
                            can start the service.
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => handleStatusUpdate("in-progress")}
                          disabled={actionLoading || !isPriceAccepted}
                          className="bd-shine relative flex h-11.5 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl border border-[#EAB308]/40 bg-gradient-to-r from-[#0D3B38] to-[#134E4A] px-4 text-sm font-extrabold text-white shadow-[0_10px_22px_rgba(13,59,56,0.26)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {actionLoading ? (
                            <LoaderCircle
                              className="animate-spin text-[#EAB308]"
                              size={18}
                            />
                          ) : (
                            <Wrench size={17} className="text-[#EAB308]" />
                          )}
                          <span>Mark In Progress</span>
                        </button>
                      </>
                    )}

                    {isInProgress && (
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate("completed")}
                        disabled={actionLoading}
                        className="bd-shine relative flex h-11.5 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl border border-[#EAB308]/50 bg-gradient-to-r from-[#D97706] via-[#EAB308] to-[#FACC15] px-4 text-sm font-extrabold text-[#141413] shadow-[0_10px_22px_rgba(217,119,6,0.26)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-55"
                      >
                        {actionLoading ? (
                          <LoaderCircle className="animate-spin" size={18} />
                        ) : (
                          <CheckCircle2 size={17} />
                        )}
                        <span>Mark Completed</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* COMPLETED BANNER CARD */}
              {isCompleted && (
                <div className="rounded-3xl border border-emerald-200/90 bg-gradient-to-br from-emerald-50 via-[#F1F6F4] to-white p-6 shadow-2xs">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-xs">
                      <CheckCircle2 size={22} />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-emerald-950">
                        Service Completed
                      </h2>
                      <p className="mt-0.5 text-xs font-medium text-emerald-800">
                        This booking has been marked as completed successfully.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* REJECT POPUP */}
        {isRejectBookingPopupOpen && <RejectPopup />}
      </div>
    </>
  );
};
