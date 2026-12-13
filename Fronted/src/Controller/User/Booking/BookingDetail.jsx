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
        badge: "border-amber-200 bg-amber-50 text-amber-700",
        dot: "bg-amber-500",
        pulse: true,
      },
      accepted: {
        badge: "border-blue-200 bg-blue-50 text-blue-700",
        dot: "bg-blue-600",
        pulse: true,
      },
      rejected: {
        badge: "border-red-200 bg-red-50 text-red-700",
        dot: "bg-red-500",
        pulse: false,
      },
      "in-progress": {
        badge: "border-sky-200 bg-sky-50 text-sky-700",
        dot: "bg-sky-500",
        pulse: true,
      },
      completed: {
        badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
        dot: "bg-emerald-500",
        pulse: false,
      },
      cancelled: {
        badge: "border-slate-200 bg-slate-100 text-slate-600",
        dot: "bg-slate-400",
        pulse: false,
      },
    };

    return (
      map[status] || {
        badge: "border-slate-200 bg-slate-100 text-slate-600",
        dot: "bg-slate-400",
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
    <div className="group flex items-start gap-3.5 rounded-2xl border border-slate-200/75 bg-slate-50/70 p-3.5 transition-all duration-250 hover:border-blue-200 hover:bg-blue-50/40">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-2xs transition-transform duration-250 group-hover:scale-110">
        <Icon size={17} />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-bold text-slate-800">
          {value || "Not available"}
        </p>
      </div>
    </div>
  );

  // Loading
  if (loading && !booking) {
    return (
      <div
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#eef6ff] via-white to-[#f0f7ff]"
      >
        <div className="animate-bounce rounded-3xl border border-blue-100 bg-white px-10 py-8 text-center shadow-[0_20px_50px_rgba(37,99,235,0.12)]">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-md">
            <Loader2 size={28} className="animate-spin" />
          </div>
          <p className="text-sm font-extrabold text-slate-800">
            Loading booking details...
          </p>
          <p className="mt-1 text-xs text-slate-500">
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
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#eef6ff] via-white to-[#f0f7ff] px-4"
      >
        <div className="w-full max-w-sm rounded-3xl border border-blue-100 bg-white p-8 text-center shadow-[0_18px_45px_rgba(37,99,235,0.08)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <ClipboardList size={28} />
          </div>

          <h2 className="mt-4 text-xl font-extrabold text-slate-900">
            Booking Not Found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            We couldn't find the booking you're looking for.
          </p>

          <button
            onClick={() => navigate("/my-bookings")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-2.5 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5"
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
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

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

        .bd-btn-shine::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.42),
            transparent
          );
          animation: bdBtnShine 3.2s infinite;
        }

        .bd-modal-pop {
          animation: bdModalSpring 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <div
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#eef6ff] via-white to-[#f0f7ff] px-4 py-7 sm:px-6 lg:px-10"
      >
        {/* Ambient Glow Orbs */}
        <div className="pointer-events-none fixed -left-24 -top-24 h-96 w-96 animate-pulse rounded-full bg-blue-400/15 blur-3xl" />
        <div className="pointer-events-none fixed -bottom-24 -right-24 h-96 w-96 animate-pulse rounded-full bg-sky-400/15 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-5xl">
          {/* TOP BAR */}
          <div className="bd-sec-1 mb-5 flex items-center justify-between">
            <button
              onClick={() => navigate("/my-bookings")}
              className="group inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-2xs transition-all duration-250 hover:-translate-x-1 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 hover:shadow-md"
            >
              <ArrowLeft
                size={17}
                className="transition-transform duration-250 group-hover:-translate-x-1"
              />
              Back to My Bookings
            </button>

            <span className="hidden items-center gap-1.5 rounded-full border border-blue-100 bg-white px-3.5 py-1.5 text-xs font-bold text-blue-700 shadow-2xs sm:inline-flex">
              <ShieldCheck size={15} className="text-blue-600" />
              Protected Booking
            </span>
          </div>

          {/* HERO HEADER & LIVE PROGRESS TRACKER */}
          <div className="bd-hero-enter mb-6 overflow-hidden rounded-3xl border border-blue-100/90 bg-white shadow-[0_20px_50px_rgba(37,99,235,0.09)]">
            <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 px-6 py-6 text-white sm:px-8">
              <div className="bd-orbit-cw pointer-events-none absolute -bottom-24 -right-14 h-60 w-60 rounded-full border-2 border-dashed border-white/25" />
              <div className="bd-orbit-ccw pointer-events-none absolute -bottom-14 -right-4 h-40 w-40 rounded-full border border-white/25" />

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-blue-50 backdrop-blur-xs">
                    <Sparkles size={12} />
                    Booking Summary
                  </div>

                  <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    Booking Details
                  </h1>

                  <p className="mt-1 text-xs font-semibold text-blue-100 sm:text-sm">
                    Booking ID:{" "}
                    <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono font-bold text-white">
                      #{booking._id?.slice(-8)?.toUpperCase()}
                    </span>
                  </p>
                </div>

                {/* ANIMATED STATUS PILL */}
                <span
                  className={`inline-flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-wide shadow-md ${statusMeta.badge}`}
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
            <div className="bg-gradient-to-b from-blue-50/40 to-white px-6 py-5 sm:px-8">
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
                                  ? "bg-gradient-to-r from-blue-600 to-sky-500"
                                  : "bg-slate-200"
                              }`}
                            />
                          )}

                          <div
                            className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-extrabold transition-all duration-300 ${
                              isCompleted
                                ? "border-blue-600 bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-[0_6px_16px_rgba(37,99,235,0.3)]"
                                : "border-slate-200 bg-white text-slate-400"
                            } ${isCurrent ? "scale-110 ring-4 ring-blue-500/20" : ""}`}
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
                            isCompleted ? "text-blue-700" : "text-slate-400"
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
            <section className="bd-sec-1 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_10px_30px_rgba(37,99,235,0.04)] transition-all duration-300 hover:border-blue-200 sm:p-6">
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Wrench size={18} />
                </div>
                <h2 className="text-base font-extrabold text-slate-900">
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
            <section className="bd-sec-2 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_10px_30px_rgba(37,99,235,0.04)] transition-all duration-300 hover:border-blue-200 sm:p-6">
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <User size={18} />
                </div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Mechanic Information
                </h2>
              </div>

              <div className="mb-5 flex items-center gap-4 rounded-2xl border border-blue-100/80 bg-gradient-to-r from-blue-50/80 via-sky-50/50 to-white p-4">
                {mechanicUser.profilePhoto ? (
                  <img
                    src={mechanicUser.profilePhoto}
                    alt="Mechanic"
                    className="h-16 w-16 shrink-0 rounded-2xl border-2 border-white object-cover shadow-[0_8px_20px_rgba(37,99,235,0.18)]"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-white bg-white text-blue-600 shadow-[0_8px_20px_rgba(37,99,235,0.14)]">
                    <User size={28} />
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="truncate text-lg font-extrabold text-slate-900">
                      {mechanicUser.name || "Mechanic"}
                    </h3>
                    <ShieldCheck
                      size={16}
                      className="shrink-0 text-blue-600"
                      title="Verified Mechanic"
                    />
                  </div>

                  <p className="mt-0.5 truncate text-xs font-bold text-blue-600">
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

              {/* MESSAGE MECHANIC SHIMMER CTA */}
              <button
                onClick={handleOpenChat}
                disabled={chatLoading}
                className="bd-btn-shine group relative mt-6 flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_12px_26px_rgba(37,99,235,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(37,99,235,0.4)] active:scale-98 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {chatLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Opening Chat...
                  </>
                ) : (
                  <>
                    <MessageCircle
                      size={18}
                      className="transition-transform duration-300 group-hover:scale-110"
                    />
                    Message {mechanicUser.name || "Mechanic"}
                  </>
                )}
              </button>
            </section>

            {/* PAYMENT INFORMATION */}
            <section className="bd-sec-3 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_10px_30px_rgba(37,99,235,0.04)] transition-all duration-300 hover:border-blue-200 sm:p-6">
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <IndianRupee size={18} />
                </div>
                <h2 className="text-base font-extrabold text-slate-900">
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
                        ? "border-blue-200 bg-gradient-to-br from-blue-50/90 to-sky-50/60 shadow-xs"
                        : "border-slate-200/80 bg-slate-50/70"
                    }`}
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {item.label}
                    </p>

                    <p
                      className={`mt-2 text-xl font-extrabold ${
                        item.highlight ? "text-blue-700" : "text-slate-900"
                      }`}
                    >
                      {formatPrice(item.price)}
                    </p>
                  </div>
                ))}
              </div>

              {/* ACCEPT PRICE BUTTON */}
              {canAcceptPrice && (
                <div className="mt-5 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-sky-50/70 to-white p-5">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md">
                      <CheckCircle2 size={22} />
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-blue-950">
                        Mechanic has sent a price quote!
                      </h3>

                      <p className="mt-1 text-xs font-medium text-blue-700 sm:text-sm">
                        Please review the quoted amount before confirming your
                        service.
                      </p>

                      <p className="mt-2.5 text-2xl font-extrabold text-blue-700">
                        {formatPrice(booking.mechanicPrice)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleAcceptPrice}
                    disabled={priceLoading || actionLoading}
                    className="bd-btn-shine relative mt-5 flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_12px_26px_rgba(37,99,235,0.32)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(37,99,235,0.42)] active:scale-98 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {priceLoading || actionLoading ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Confirming Price...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={18} />
                        Accept Quoted Price
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* PRICE ACCEPTED MESSAGE */}
              {isPriceAccepted && (
                <div className="mt-5 flex items-start gap-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white">
                    <CheckCircle2 size={19} />
                  </div>

                  <div>
                    <h3 className="text-sm font-extrabold text-emerald-900">
                      Price Accepted Successfully
                    </h3>

                    <p className="mt-0.5 text-xs font-medium text-emerald-700 sm:text-sm">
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
            <section className="bd-sec-4 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_10px_30px_rgba(37,99,235,0.04)] transition-all duration-300 hover:border-blue-200 sm:p-6">
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                  <Star size={18} fill="#f59e0b" />
                </div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Your Review
                </h2>
              </div>

              {review ? (
                <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/70 to-orange-50/30 p-5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={20}
                        className={
                          star <= review.rating
                            ? "fill-amber-400 text-amber-400 transition-transform duration-200 hover:scale-125"
                            : "text-slate-300"
                        }
                      />
                    ))}

                    <span className="ml-2 rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-amber-700 shadow-2xs">
                      {review.rating}/5
                    </span>
                  </div>

                  <p className="mt-3 break-words text-sm font-medium leading-6 text-slate-700">
                    {review.comment || "No comment provided."}
                  </p>

                  {review.createdAt && (
                    <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                      <Clock size={12} />
                      Reviewed on {formatDate(review.createdAt)}
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-7 text-center">
                  <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-2xs">
                    <Star size={22} />
                  </div>

                  <p className="text-sm font-extrabold text-slate-700">
                    No review added yet
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    You haven't submitted a review for this booking.
                  </p>
                </div>
              )}
            </section>

            {/* CUSTOMER INFORMATION */}
            <section className="bd-sec-5 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_10px_30px_rgba(37,99,235,0.04)] transition-all duration-300 hover:border-blue-200 sm:p-6">
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <User size={18} />
                </div>
                <h2 className="text-base font-extrabold text-slate-900">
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
                  className="inline-flex items-center gap-2 rounded-2xl border border-red-200 bg-white px-5 py-3 text-sm font-extrabold text-red-600 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50 hover:shadow-md"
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bd-modal-pop w-full max-w-md overflow-hidden rounded-3xl border border-red-100 bg-white p-6 shadow-[0_28px_70px_rgba(15,23,42,0.28)]"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
                  <AlertTriangle size={26} />
                </div>

                <button
                  onClick={() => setShowCancelPopup(false)}
                  disabled={cancelLoading}
                  aria-label="Close modal"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition-all duration-200 hover:rotate-90 hover:bg-slate-200 hover:text-slate-800 disabled:opacity-50"
                >
                  <X size={18} />
                </button>
              </div>

              <h2 className="mt-4 text-xl font-extrabold text-slate-900">
                Cancel Booking?
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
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
                  className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-extrabold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Keep Booking
                </button>

                <button
                  onClick={handleCancelBooking}
                  disabled={cancelLoading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-rose-500 px-4 py-3 text-sm font-extrabold text-white shadow-[0_10px_22px_rgba(220,38,38,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(220,38,38,0.38)] disabled:cursor-not-allowed disabled:opacity-60"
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
