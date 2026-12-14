import React, { useEffect, useState } from "react";
import {
  useLocation,
  useNavigate,
  useParams,
  Navigate,
} from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { getChatByBookingThunk } from "../../../Store/Chat/ChatApi";

import {
  getBookingDetailsThunk,
  cancelBookingThunk,
  acceptMechanicPriceThunk,
} from "../../../Store/Booking/UserBooking/UserBookingApi";

import toast from "react-hot-toast";

import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  User,
  Wrench,
  Phone,
  Mail,
  ClipboardList,
  X,
  AlertTriangle,
  Loader2,
  MessageCircle,
  Star,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  IndianRupee,
  Clock,
  Check,
  XCircle,
} from "lucide-react";

const STATUS_STEPS = [
  { key: "pending", label: "Requested" },
  { key: "accepted", label: "Accepted" },
  { key: "in-progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

export const BookingDetail = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { bookingId } = useParams();

  const { isAuthorized } = useSelector((state) => state.userReducer);

  const {
    booking: fetchedBooking,
    loading,
    actionLoading,
  } = useSelector((state) => state.UserBookingReducer);

  const [showCancelPopup, setShowCancelPopup] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [priceLoading, setPriceLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);

  const passedBooking = location.state?.booking;

  const booking =
    fetchedBooking?._id === bookingId ? fetchedBooking : passedBooking;

  useEffect(() => {
    if (isAuthorized && bookingId) {
      dispatch(getBookingDetailsThunk(bookingId));
    }
  }, [dispatch, isAuthorized, bookingId]);

  useEffect(() => {
    if (!showCancelPopup) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !cancelLoading) {
        setShowCancelPopup(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showCancelPopup, cancelLoading]);

  if (!isAuthorized) {
    return <Navigate to="/" replace />;
  }

  const mechanic = booking?.mechanic || {};
  const mechanicUser = mechanic?.user || {};
  const user = booking?.user || {};

  const mechanicAddress = booking?.mechanicAddress || {};
  const userAddress = booking?.userAddress || {};

  const review = booking?.review || null;

  const isPriceAvailable =
    booking?.mechanicPrice !== null && booking?.mechanicPrice !== undefined;

  const isPriceAccepted =
    booking?.finalPrice !== null && booking?.finalPrice !== undefined;

  const canAcceptPrice =
    booking?.status === "accepted" && isPriceAvailable && !isPriceAccepted;

  const formatPrice = (price) => {
    if (price === null || price === undefined) {
      return "Not set";
    }

    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getAddress = (address) => {
    return [
      address?.addressLine,
      address?.landmark,
      address?.city,
      address?.state,
      address?.pincode,
    ]
      .filter(Boolean)
      .join(", ");
  };

  const getStatusMeta = (status) => {
    const map = {
      pending: {
        badge: "border-[#EAB308]/50 bg-[#FEFCE8] text-[#B45309]",
        dot: "bg-[#D97706]",
        pulse: true,
      },
      accepted: {
        badge: "border-[#0D3B38]/30 bg-white text-[#0D3B38]",
        dot: "bg-[#0D3B38]",
        pulse: true,
      },
      rejected: {
        badge: "border-red-200 bg-red-50 text-red-700",
        dot: "bg-red-500",
        pulse: false,
      },
      "in-progress": {
        badge: "border-[#EAB308]/60 bg-[#0D3B38] text-[#FEF08A]",
        dot: "bg-[#EAB308]",
        pulse: true,
      },
      completed: {
        badge: "border-[#10B981]/35 bg-[#ECFDF5] text-[#059669]",
        dot: "bg-[#10B981]",
        pulse: false,
      },
      cancelled: {
        badge: "border-zinc-200 bg-zinc-100 text-zinc-600",
        dot: "bg-zinc-400",
        pulse: false,
      },
    };

    return (
      map[status] || {
        badge: "border-zinc-200 bg-zinc-100 text-zinc-600",
        dot: "bg-zinc-400",
        pulse: false,
      }
    );
  };

  // OPEN CHAT
  const handleOpenChat = async () => {
    if (!booking?._id) {
      toast.error("Booking details not found");
      return;
    }

    try {
      setChatLoading(true);

      const response = await dispatch(
        getChatByBookingThunk(booking._id),
      ).unwrap();

      const chatId = response?.chat?._id;

      if (!chatId) {
        toast.error("Chat not found");
        return;
      }

      navigate(`/chat/${chatId}`);
    } catch (error) {
      toast.error(error?.message || error?.error || "Unable to open chat");
    } finally {
      setChatLoading(false);
    }
  };

  // ACCEPT MECHANIC PRICE
  const handleAcceptPrice = async () => {
    if (!booking?._id) {
      toast.error("Booking details not found");
      return;
    }

    if (booking.status !== "accepted") {
      toast.error("Booking is not ready for price confirmation");
      return;
    }

    if (!isPriceAvailable) {
      toast.error("Mechanic has not provided a price yet");
      return;
    }

    if (isPriceAccepted) {
      toast.error("Price has already been confirmed");
      return;
    }

    try {
      setPriceLoading(true);

      const response = await dispatch(
        acceptMechanicPriceThunk(booking._id),
      ).unwrap();

      toast.success(
        response?.message || "Mechanic price accepted successfully!",
      );

      await dispatch(getBookingDetailsThunk(booking._id)).unwrap();
    } catch (error) {
      toast.error(
        error?.message || error?.error || "Unable to accept mechanic price",
      );
    } finally {
      setPriceLoading(false);
    }
  };

  // CANCEL BOOKING
  const handleCancelBooking = async () => {
    if (!booking?._id) return;

    try {
      setCancelLoading(true);

      const response = await dispatch(cancelBookingThunk(booking._id)).unwrap();

      toast.success(response?.message || "Booking cancelled successfully!");

      setShowCancelPopup(false);

      await dispatch(getBookingDetailsThunk(booking._id)).unwrap();
    } catch (error) {
      toast.error(error?.message || error?.error || "Unable to cancel booking");
    } finally {
      setCancelLoading(false);
    }
  };

  // Reusable detail row
  const DetailRow = ({ icon: Icon, label, value }) => (
    <div className="group flex items-start gap-3.5 rounded-2xl border border-[#0D3B38]/12 bg-[#FAF9F6] p-3.5 transition-all duration-250 hover:border-[#0D3B38]/35 hover:bg-white">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308] shadow-2xs transition-transform duration-250 group-hover:scale-110">
        <Icon size={16} />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-bold text-[#141413]">
          {value || "Not available"}
        </p>
      </div>
    </div>
  );

  // Loading
  if (loading && !booking) {
    return (
      <div
        style={{
          fontFamily: "'Sora', sans-serif",
          background:
            "radial-gradient(circle at 15% 15%, #F0F5F3 0%, #FAF9F6 55%, #F5F2EA 100%)",
        }}
        className="flex min-h-screen items-center justify-center px-4"
      >
        <div className="rounded-[28px] border border-[#0D3B38]/15 bg-white/95 px-10 py-9 text-center shadow-[0_24px_55px_-15px_rgba(13,59,56,0.16)]">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308] shadow-lg">
            <Loader2 size={30} className="animate-spin" />
          </div>
          <p className="text-base font-extrabold text-[#141413]">
            Loading booking details...
          </p>
          <p className="mt-1 text-xs text-[#71717A]">
            Syncing latest status and quote info
          </p>
        </div>
      </div>
    );
  }

  // Not found
  if (!booking) {
    return (
      <div
        style={{
          fontFamily: "'Sora', sans-serif",
          background:
            "radial-gradient(circle at 15% 15%, #F0F5F3 0%, #FAF9F6 55%, #F5F2EA 100%)",
        }}
        className="flex min-h-screen items-center justify-center px-4"
      >
        <div className="w-full max-w-sm rounded-[28px] border border-[#0D3B38]/15 bg-white p-8 text-center shadow-[0_24px_55px_-15px_rgba(13,59,56,0.14)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#0D3B38] text-[#EAB308]">
            <ClipboardList size={28} />
          </div>

          <h2 className="mt-4 text-xl font-extrabold text-[#141413]">
            Booking Not Found
          </h2>

          <p className="mt-2 text-sm text-[#71717A]">
            We couldn't find the booking you're looking for.
          </p>

          <button
            onClick={() => navigate("/my-bookings")}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#EAB308]/45 bg-[#0D3B38] px-7 py-3 text-sm font-bold text-white shadow-[0_12px_26px_-8px_rgba(13,59,56,0.4)] transition hover:-translate-y-0.5 hover:bg-[#EAB308] hover:text-[#141413]"
          >
            <ArrowLeft size={16} />
            Back to Bookings
          </button>
        </div>
      </div>
    );
  }

  const statusMeta = getStatusMeta(booking.status);
  const currentStepIndex = STATUS_STEPS.findIndex(
    (s) => s.key === booking.status,
  );
  const isTerminated =
    booking.status === "cancelled" || booking.status === "rejected";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        @keyframes bdSpringUp {
          0% {
            opacity: 0;
            transform: translateY(26px) scale(0.97);
          }
          75% {
            opacity: 1;
            transform: translateY(-3px) scale(1.003);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes bdFadeSlide {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes bdOrbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes bdBtnShine {
          0% { transform: translateX(-140%) skewX(-18deg); }
          55%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        @keyframes bdModalSpring {
          0% {
            opacity: 0;
            transform: translateY(24px) scale(0.92);
          }
          70% {
            opacity: 1;
            transform: translateY(-4px) scale(1.01);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .bd-shell {
          font-family: 'Sora', sans-serif;
          background: radial-gradient(circle at 12% 10%, #F0F5F3 0%, #FAF9F6 50%, #F5F2EA 100%);
          color: #141413;
        }

        .bd-dots {
          background-image: radial-gradient(rgba(13, 59, 56, 0.085) 1px, transparent 1px);
          background-size: 26px 26px;
        }

        .bd-hero-enter {
          animation: bdSpringUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .bd-sec-1 { opacity: 0; animation: bdFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.1s forwards; }
        .bd-sec-2 { opacity: 0; animation: bdFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards; }
        .bd-sec-3 { opacity: 0; animation: bdFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.3s forwards; }
        .bd-sec-4 { opacity: 0; animation: bdFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.4s forwards; }
        .bd-sec-5 { opacity: 0; animation: bdFadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.5s forwards; }

        .bd-orbit-cw {
          animation: bdOrbitSpin 24s linear infinite;
        }

        .bd-orbit-ccw {
          animation: bdOrbitSpin 16s linear infinite reverse;
        }

        /* Luxury Pill CTA (Forest Teal -> Gold Sweep + Shimmer) */
        .bd-luxury-btn {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0D3B38 0%, #134E4A 100%);
          border: 1.5px solid rgba(234, 179, 8, 0.55);
          color: #FFFFFF;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                      box-shadow 0.32s ease,
                      color 0.3s ease;
        }

        .bd-luxury-btn::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #D97706, #EAB308, #FACC15);
          transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 0;
        }

        .bd-luxury-btn:hover:not(:disabled)::before {
          transform: translateX(0);
        }

        .bd-luxury-btn:hover:not(:disabled) {
          color: #141413;
          box-shadow: 0 18px 36px -10px rgba(217, 119, 6, 0.48);
        }

        .bd-luxury-btn::after {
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
          animation: bdBtnShine 3.2s infinite;
          z-index: 1;
          pointer-events: none;
        }

        .bd-luxury-btn > * {
          position: relative;
          z-index: 2;
        }

        .bd-modal-pop {
          animation: bdModalSpring 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <div className="bd-shell relative min-h-screen overflow-x-hidden px-4 py-7 sm:px-6 lg:px-10">
        <div className="bd-dots pointer-events-none fixed inset-0 z-0" />

        <div className="relative z-10 mx-auto max-w-5xl">
          {/* TOP BAR */}
          <div className="bd-sec-1 mb-5 flex items-center justify-between">
            <button
              onClick={() => navigate("/my-bookings")}
              className="group inline-flex items-center gap-2 rounded-full border border-[#0D3B38]/18 bg-white/95 px-4 py-2 text-sm font-bold text-[#0D3B38] shadow-2xs transition-all duration-250 hover:-translate-x-1 hover:border-[#0D3B38] hover:bg-[#0D3B38] hover:text-white hover:shadow-md"
            >
              <ArrowLeft
                size={16}
                strokeWidth={2.5}
                className="transition-transform duration-250 group-hover:-translate-x-0.5 group-hover:text-[#EAB308]"
              />
              Back to My Bookings
            </button>

            <span className="hidden items-center gap-2 rounded-full border border-[#EAB308]/45 bg-[#0D3B38] px-4 py-1.5 text-xs font-bold text-white shadow-2xs sm:inline-flex">
              <ShieldCheck size={14} className="text-[#EAB308]" />
              Protected Booking
            </span>
          </div>

          {/* HERO HEADER & LIVE PROGRESS TRACKER */}
          <div className="bd-hero-enter mb-6 overflow-hidden rounded-[30px] border border-[#0D3B38]/14 bg-white shadow-[0_24px_60px_-16px_rgba(13,59,56,0.16)]">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#072422] via-[#0D3B38] to-[#134E4A] px-6 py-6 text-white sm:px-8">
              <div
                className="pointer-events-none absolute inset-0 opacity-25"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(234, 179, 8, 0.28) 1px, transparent 1px)",
                  backgroundSize: "20px 20px",
                }}
              />
              <div className="bd-orbit-cw pointer-events-none absolute -bottom-24 -right-14 h-60 w-60 rounded-full border-2 border-dashed border-[#EAB308]/30" />
              <div className="bd-orbit-ccw pointer-events-none absolute -bottom-14 -right-4 h-40 w-40 rounded-full border border-white/15" />

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#EAB308]/40 bg-[#EAB308]/14 px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-[1.6px] text-[#FEF08A] backdrop-blur-xs">
                    <Sparkles size={12} className="text-[#EAB308]" />
                    Booking Summary
                  </div>

                  <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    Booking Details
                  </h1>

                  <p className="mt-1.5 text-xs font-semibold text-white/75 sm:text-sm">
                    Booking ID:{" "}
                    <span className="rounded-lg border border-[#EAB308]/35 bg-white/10 px-2.5 py-0.5 font-mono font-bold text-[#FEF08A]">
                      #{booking._id?.slice(-8)?.toUpperCase()}
                    </span>
                  </p>
                </div>

                {/* ANIMATED STATUS PILL */}
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-extrabold uppercase tracking-wider shadow-md ${statusMeta.badge}`}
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
                  {booking.status?.replace("-", " ")}
                </span>
              </div>
            </div>

            {/* 4-STEP PROGRESS TRACKER */}
            <div className="bg-gradient-to-b from-[#FAF9F6] to-white px-6 py-5 sm:px-8">
              {isTerminated ? (
                <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50/70 px-4 py-3 text-sm font-bold text-red-700">
                  <XCircle size={20} className="shrink-0 text-red-500" />
                  <span>
                    This booking was{" "}
                    <span className="capitalize">{booking.status}</span>. No
                    further actions are required.
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2 sm:gap-4">
                  {STATUS_STEPS.map((step, idx) => {
                    const isCompleted = idx <= currentStepIndex;
                    const isCurrent = idx === currentStepIndex;

                    return (
                      <div
                        key={step.key}
                        className="flex flex-col items-center text-center"
                      >
                        <div className="relative flex w-full items-center justify-center">
                          {idx > 0 && (
                            <div
                              className={`absolute right-1/2 top-1/2 h-1 w-full -translate-y-1/2 rounded-full transition-colors duration-500 ${
                                idx <= currentStepIndex
                                  ? "bg-gradient-to-r from-[#0D3B38] to-[#EAB308]"
                                  : "bg-[#0D3B38]/12"
                              }`}
                            />
                          )}

                          <div
                            className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-extrabold transition-all duration-300 ${
                              isCompleted
                                ? "border-[#EAB308] bg-[#0D3B38] text-[#EAB308] shadow-[0_6px_16px_rgba(13,59,56,0.28)]"
                                : "border-[#0D3B38]/18 bg-white text-[#71717A]"
                            } ${isCurrent ? "scale-110 ring-4 ring-[#EAB308]/30" : ""}`}
                          >
                            {isCompleted ? (
                              <Check size={16} strokeWidth={2.8} />
                            ) : (
                              idx + 1
                            )}
                          </div>
                        </div>

                        <span
                          className={`mt-2 text-[11px] font-extrabold sm:text-xs ${
                            isCompleted ? "text-[#0D3B38]" : "text-[#71717A]"
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-5">
            {/* SERVICE INFORMATION */}
            <section className="bd-sec-1 rounded-[28px] border border-[#0D3B38]/12 bg-white p-5 shadow-[0_14px_35px_-12px_rgba(13,59,56,0.08)] transition-all duration-300 hover:border-[#0D3B38]/28 sm:p-6">
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                  <Wrench size={17} />
                </div>
                <h2 className="text-base font-extrabold text-[#141413]">
                  Service Information
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <DetailRow
                  icon={Wrench}
                  label="Service"
                  value={booking.service}
                />

                <DetailRow
                  icon={CalendarDays}
                  label="Booking Date"
                  value={formatDate(booking.createdAt)}
                />

                <div className="sm:col-span-2">
                  <DetailRow
                    icon={ClipboardList}
                    label="Problem Description"
                    value={booking.description}
                  />
                </div>
              </div>
            </section>

            {/* MECHANIC INFORMATION */}
            <section className="bd-sec-2 rounded-[28px] border border-[#0D3B38]/12 bg-white p-5 shadow-[0_14px_35px_-12px_rgba(13,59,56,0.08)] transition-all duration-300 hover:border-[#0D3B38]/28 sm:p-6">
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                  <User size={17} />
                </div>
                <h2 className="text-base font-extrabold text-[#141413]">
                  Mechanic Information
                </h2>
              </div>

              <div className="mb-5 flex items-center gap-4 rounded-2xl border border-[#0D3B38]/14 bg-[#FAF9F6] p-4">
                {mechanicUser.profilePhoto ? (
                  <img
                    src={mechanicUser.profilePhoto}
                    alt="Mechanic"
                    className="h-16 w-16 shrink-0 rounded-2xl border-2 border-[#EAB308]/70 bg-white object-cover shadow-[0_10px_22px_rgba(13,59,56,0.16)]"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-[#EAB308]/60 bg-[#0D3B38] text-[#EAB308] shadow-[0_10px_22px_rgba(13,59,56,0.16)]">
                    <User size={28} />
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="truncate text-lg font-extrabold text-[#141413]">
                      {mechanicUser.name || "Mechanic"}
                    </h3>
                    <ShieldCheck
                      size={16}
                      className="shrink-0 text-[#D97706]"
                      title="Verified Mechanic"
                    />
                  </div>

                  <p className="mt-0.5 truncate text-xs font-bold text-[#0D3B38]">
                    {mechanic.shopName || "Authorized Repair Shop"}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <DetailRow
                  icon={Phone}
                  label="Phone Number"
                  value={mechanicUser.phone}
                />

                <DetailRow
                  icon={Mail}
                  label="Email Address"
                  value={mechanicUser.email}
                />

                <div className="sm:col-span-2">
                  <DetailRow
                    icon={MapPin}
                    label="Workshop Address"
                    value={getAddress(mechanicAddress)}
                  />
                </div>
              </div>

              {/* MESSAGE MECHANIC LUXURY CTA */}
              <button
                onClick={handleOpenChat}
                disabled={chatLoading}
                className="bd-luxury-btn group mt-6 flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-4 text-sm font-extrabold shadow-[0_14px_30px_-8px_rgba(13,59,56,0.38)] hover:-translate-y-0.5 active:scale-98 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {chatLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Opening Chat...</span>
                  </>
                ) : (
                  <>
                    <MessageCircle
                      size={18}
                      className="transition-transform duration-300 group-hover:scale-110"
                    />
                    <span>Message {mechanicUser.name || "Mechanic"}</span>
                  </>
                )}
              </button>
            </section>

            {/* PAYMENT INFORMATION */}
            <section className="bd-sec-3 rounded-[28px] border border-[#0D3B38]/12 bg-white p-5 shadow-[0_14px_35px_-12px_rgba(13,59,56,0.08)] transition-all duration-300 hover:border-[#0D3B38]/28 sm:p-6">
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                  <IndianRupee size={17} />
                </div>
                <h2 className="text-base font-extrabold text-[#141413]">
                  Payment & Quote Details
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  {
                    label: "Your Offer",
                    price: booking.userOffer,
                    highlight: false,
                  },
                  {
                    label: "Mechanic Quote",
                    price: booking.mechanicPrice,
                    highlight: canAcceptPrice,
                  },
                  {
                    label: "Final Agreed Price",
                    price: booking.finalPrice,
                    highlight: isPriceAccepted,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-2xl border p-4 transition-all duration-250 hover:-translate-y-1 ${
                      item.highlight
                        ? "border-[#EAB308]/60 bg-[#0D3B38] text-white shadow-[0_12px_28px_-8px_rgba(13,59,56,0.35)]"
                        : "border-[#0D3B38]/12 bg-[#FAF9F6]"
                    }`}
                  >
                    <p
                      className={`text-xs font-bold uppercase tracking-wider ${
                        item.highlight ? "text-[#FEF08A]" : "text-[#71717A]"
                      }`}
                    >
                      {item.label}
                    </p>

                    <p
                      className={`mt-2 text-xl font-extrabold ${
                        item.highlight ? "text-[#EAB308]" : "text-[#141413]"
                      }`}
                    >
                      {formatPrice(item.price)}
                    </p>
                  </div>
                ))}
              </div>

              {/* ACCEPT PRICE BUTTON */}
              {canAcceptPrice && (
                <div className="mt-5 rounded-2xl border border-[#EAB308]/50 bg-[#FAF9F6] p-5">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/50 bg-[#0D3B38] text-[#EAB308] shadow-md">
                      <CheckCircle2 size={21} />
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-[#141413]">
                        Mechanic has sent a price quote!
                      </h3>

                      <p className="mt-1 text-xs font-medium text-[#3F3F46] sm:text-sm">
                        Please review the quoted amount before confirming your
                        service.
                      </p>

                      <p className="mt-2.5 text-2xl font-extrabold text-[#0D3B38]">
                        {formatPrice(booking.mechanicPrice)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleAcceptPrice}
                    disabled={priceLoading || actionLoading}
                    className="bd-luxury-btn mt-5 flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-extrabold shadow-[0_14px_30px_-8px_rgba(13,59,56,0.38)] hover:-translate-y-0.5 active:scale-98 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {priceLoading || actionLoading ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        <span>Confirming Price...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={18} />
                        <span>Accept Quoted Price</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* PRICE ACCEPTED MESSAGE */}
              {isPriceAccepted && (
                <div className="mt-5 flex items-start gap-3.5 rounded-2xl border border-[#10B981]/30 bg-[#ECFDF5] p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#10B981] text-white">
                    <CheckCircle2 size={19} />
                  </div>

                  <div>
                    <h3 className="text-sm font-extrabold text-[#065F46]">
                      Price Accepted Successfully
                    </h3>

                    <p className="mt-0.5 text-xs font-medium text-[#047857] sm:text-sm">
                      You have confirmed the mechanic's quoted price of{" "}
                      <strong className="font-extrabold">
                        {formatPrice(booking.finalPrice)}
                      </strong>
                      .
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* CUSTOMER REVIEW */}
            <section className="bd-sec-4 rounded-[28px] border border-[#0D3B38]/12 bg-white p-5 shadow-[0_14px_35px_-12px_rgba(13,59,56,0.08)] transition-all duration-300 hover:border-[#0D3B38]/28 sm:p-6">
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                  <Star size={17} fill="#EAB308" />
                </div>
                <h2 className="text-base font-extrabold text-[#141413]">
                  Your Review
                </h2>
              </div>

              {review ? (
                <div className="rounded-2xl border border-[#EAB308]/45 bg-[#FAF9F6] p-5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={20}
                        className={
                          star <= review.rating
                            ? "fill-[#EAB308] text-[#EAB308] transition-transform duration-200 hover:scale-125"
                            : "text-[#0D3B38]/20"
                        }
                      />
                    ))}

                    <span className="ml-2 rounded-full bg-[#0D3B38] px-3 py-0.5 text-xs font-extrabold text-[#FEF08A]">
                      {review.rating}/5
                    </span>
                  </div>

                  <p className="mt-3 break-words text-sm font-medium leading-6 text-[#3F3F46]">
                    {review.comment || "No comment provided."}
                  </p>

                  {review.createdAt && (
                    <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#71717A]">
                      <Clock size={12} className="text-[#D97706]" />
                      Reviewed on {formatDate(review.createdAt)}
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#0D3B38]/20 bg-[#FAF9F6] px-4 py-7 text-center">
                  <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#0D3B38]/12 bg-white text-[#71717A] shadow-2xs">
                    <Star size={21} />
                  </div>

                  <p className="text-sm font-extrabold text-[#141413]">
                    No review added yet
                  </p>

                  <p className="mt-1 text-xs text-[#71717A]">
                    You haven't submitted a review for this booking.
                  </p>
                </div>
              )}
            </section>

            {/* CUSTOMER INFORMATION */}
            <section className="bd-sec-5 rounded-[28px] border border-[#0D3B38]/12 bg-white p-5 shadow-[0_14px_35px_-12px_rgba(13,59,56,0.08)] transition-all duration-300 hover:border-[#0D3B38]/28 sm:p-6">
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D3B38] text-[#EAB308]">
                  <User size={17} />
                </div>
                <h2 className="text-base font-extrabold text-[#141413]">
                  Customer Information
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <DetailRow
                  icon={User}
                  label="Customer Name"
                  value={user.name}
                />

                <DetailRow
                  icon={Phone}
                  label="Phone Number"
                  value={user.phone}
                />

                <DetailRow
                  icon={Mail}
                  label="Email Address"
                  value={user.email}
                />

                <DetailRow
                  icon={MapPin}
                  label="Service Address"
                  value={getAddress(userAddress)}
                />
              </div>
            </section>

            {/* CANCEL BOOKING BUTTON */}
            {booking.status === "pending" && (
              <div className="flex justify-end pt-1">
                <button
                  onClick={() => setShowCancelPopup(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white px-6 py-3 text-sm font-extrabold text-red-600 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50 hover:shadow-md"
                >
                  <XCircle size={17} />
                  Cancel Booking
                </button>
              </div>
            )}
          </div>
        </div>

        {/* SPRING CANCEL CONFIRMATION POPUP */}
        {showCancelPopup && (
          <div
            onClick={() => !cancelLoading && setShowCancelPopup(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#072422]/65 px-4 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bd-modal-pop w-full max-w-md overflow-hidden rounded-[30px] border border-red-200 bg-white p-6 shadow-[0_32px_80px_rgba(7,36,34,0.38)]"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
                  <AlertTriangle size={26} />
                </div>

                <button
                  onClick={() => setShowCancelPopup(false)}
                  disabled={cancelLoading}
                  aria-label="Close modal"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0D3B38]/12 bg-[#FAF9F6] text-[#3F3F46] transition-all duration-200 hover:rotate-90 hover:bg-[#0D3B38] hover:text-[#EAB308] disabled:opacity-50"
                >
                  <X size={18} />
                </button>
              </div>

              <h2 className="mt-4 text-xl font-extrabold text-[#141413]">
                Cancel Booking?
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#71717A]">
                Are you sure you want to cancel this booking? This action will
                immediately cancel your current repair request.
              </p>

              <div className="mt-4 rounded-2xl border border-red-100 bg-red-50/70 px-4 py-3">
                <p className="text-xs font-extrabold text-red-600">
                  Booking ID: #{booking._id?.slice(-8)?.toUpperCase()}
                </p>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowCancelPopup(false)}
                  disabled={cancelLoading}
                  className="flex-1 rounded-full border border-[#0D3B38]/18 bg-white px-4 py-3 text-sm font-extrabold text-[#0D3B38] transition hover:bg-[#FAF9F6] disabled:opacity-50"
                >
                  Keep Booking
                </button>

                <button
                  onClick={handleCancelBooking}
                  disabled={cancelLoading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-red-600 to-rose-500 px-4 py-3 text-sm font-extrabold text-white shadow-[0_12px_24px_rgba(220,38,38,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_30px_rgba(220,38,38,0.38)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {cancelLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Cancelling...
                    </>
                  ) : (
                    "Confirm Cancel"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};