import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  ClipboardList,
  ArrowRight,
  CalendarCheck,
  Clock,
  Sparkles,
  RefreshCw,
  Wrench,
  ArrowLeft,
  UserRound,
  LayoutDashboard,
  CheckCircle2,
  TrendingUp,
  ChevronRight,
  Inbox,
  X,
  User,
} from "lucide-react";

import { BookingCard } from "./BookingCard";
import { RejectPopup } from "./RejectPopup";

import { getIncomingBookingsThunk } from "../../../Store/Booking/MechanicBooking/MechanicBookingApi";

import { getMyChatsThunk } from "../../../Store/Chat/ChatApi";

import { applyChatUnreadUpdate } from "../../../Store/Chat/ChatSlice";
import socket from "../../../Socket/socket";

export const Booking = () => {
  const {
    incomingBookings = [],
    isRejectBookingPopupOpen,
    loading,
  } = useSelector((state) => state.mechanicBookingReducer);

  const { user } = useSelector((state) => state.userReducer);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // FETCH INCOMING BOOKINGS AND CHATS
  useEffect(() => {
    dispatch(getIncomingBookingsThunk());
    dispatch(getMyChatsThunk());
  }, [dispatch]);

  // REAL-TIME UNREAD MESSAGE UPDATE
  useEffect(() => {
    const handleUnreadUpdate = (data) => {
      console.log("Unread message event received:", data);

      if (!data?.chatId || !data?.message?._id) {
        return;
      }

      dispatch(applyChatUnreadUpdate(data));
    };

    socket.on("chat-unread-update", handleUnreadUpdate);

    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.off("chat-unread-update", handleUnreadUpdate);
    };
  }, [dispatch]);

  // REFRESH BOOKINGS AND UNREAD MESSAGE COUNTS
  const handleRefresh = () => {
    dispatch(getIncomingBookingsThunk());
    dispatch(getMyChatsThunk());
  };

  // SIDEBAR NAVIGATION
  const handleMenuNavigate = (path) => {
    setIsProfileMenuOpen(false);
    navigate(path);
  };

  const pendingCount = incomingBookings.filter(
    (booking) => booking.status === "pending",
  ).length;

  const acceptedCount = incomingBookings.filter(
    (booking) => booking.status === "accepted",
  ).length;

  return (
    <div className="min-h-screen bg-[#f8f7fb] text-slate-800">
      {/* NAVBAR */}

      <nav className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 shadow-[0_3px_20px_rgba(15,23,42,0.03)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1450px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          {/* LOGO */}

          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-purple-600 text-white shadow-lg shadow-rose-200/60">
              <Wrench size={21} strokeWidth={2.5} />
            </div>

            <div className="text-left">
              <h1 className="text-xl font-black tracking-tight text-slate-900">
                Fix<span className="text-rose-500">Near</span>
              </h1>

              <p className="text-[9px] font-bold tracking-[2px] text-slate-400">
                MECHANIC PORTAL
              </p>
            </div>
          </button>

          {/* DESKTOP NAVIGATION */}

          <div className="hidden items-center gap-1 rounded-2xl bg-slate-50 p-1.5 md:flex">
            <button
              type="button"
              onClick={() => navigate("/mechanic/dashboard")}
              className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-white hover:text-rose-600 hover:shadow-sm"
            >
              <LayoutDashboard size={17} />
              Dashboard
            </button>

            <button
              type="button"
              onClick={() => navigate("/mechanic/Booking")}
              className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-rose-600 shadow-sm"
            >
              <ClipboardList size={17} />
              Bookings
            </button>

            <button
              type="button"
              onClick={() => navigate("/mechanic/my-bookings")}
              className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-white hover:text-rose-600 hover:shadow-sm"
            >
              <CalendarCheck size={17} />
              My Bookings
            </button>
          </div>

          {/* RIGHT ACTIONS */}

          <div className="flex items-center gap-2">
            <div className="hidden h-8 w-px bg-slate-200 sm:block" />

            {/* PROFILE ICON */}

            <button
              type="button"
              onClick={() => setIsProfileMenuOpen(true)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-rose-100 bg-gradient-to-br from-rose-50 to-purple-50 text-rose-600 transition hover:border-rose-300"
              title="Open Menu"
            >
              {user?.profilePhoto ? (
                <img
                  src={user.profilePhoto}
                  alt={user?.name || "User"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound size={19} />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* PROFILE SIDEBAR OVERLAY */}

      <div
        onClick={() => setIsProfileMenuOpen(false)}
        className={`fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] transition-opacity duration-300 ${
          isProfileMenuOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      />

      {/* SIDEBAR */}

      <aside
        className={`fixed right-0 top-0 z-[60] flex h-full w-[320px] max-w-[85%] flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out ${
          isProfileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* SIDEBAR HEADER */}

        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-purple-600 text-white shadow-md">
              <Wrench size={20} />
            </div>

            <div>
              <h2 className="text-lg font-black text-slate-900">
                Fix<span className="text-rose-500">Near</span>
              </h2>

              <p className="mt-0.5 text-[10px] font-bold tracking-[1.5px] text-slate-400">
                MECHANIC PORTAL
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsProfileMenuOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <X size={19} />
          </button>
        </div>

        {/* SIDEBAR MENU */}

        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          <p className="mb-4 px-3 text-[10px] font-extrabold tracking-[1.5px] text-slate-400">
            NAVIGATION
          </p>

          <button
            type="button"
            onClick={() => handleMenuNavigate("/mechanic/dashboard")}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-purple-50 hover:text-purple-700"
          >
            <LayoutDashboard size={19} />
            Dashboard
            <ChevronRight size={16} className="ml-auto" />
          </button>

          <button
            type="button"
            onClick={() => handleMenuNavigate("/mechanic/Booking")}
            className="flex w-full items-center gap-3 rounded-xl bg-rose-50 px-4 py-3.5 text-sm font-bold text-rose-600"
          >
            <ClipboardList size={19} />
            Incoming Requests
            <ChevronRight size={16} className="ml-auto" />
          </button>

          <button
            type="button"
            onClick={() => handleMenuNavigate("/mechanic/my-bookings")}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-purple-50 hover:text-purple-700"
          >
            <CalendarCheck size={19} />
            My Bookings
            <ChevronRight size={16} className="ml-auto" />
          </button>

          <div className="my-5 border-t border-slate-100" />

          <p className="mb-4 px-3 text-[10px] font-extrabold tracking-[1.5px] text-slate-400">
            ACCOUNT
          </p>

          <button
            type="button"
            onClick={() => handleMenuNavigate("/profile")}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-purple-50 hover:text-purple-700"
          >
            <User size={19} />
            My Profile
            <ChevronRight size={16} className="ml-auto" />
          </button>
        </div>

        {/* SIDEBAR FOOTER */}

        <div className="border-t border-slate-100 p-5">
          <div className="rounded-2xl bg-gradient-to-br from-rose-50 to-purple-50 p-4">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-rose-500" />

              <p className="text-sm font-extrabold text-slate-800">
                FixNear Mechanic
              </p>
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Manage your repair business and customer bookings easily.
            </p>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="mx-auto max-w-[1450px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* BACK BUTTON */}

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-rose-600"
        >
          <ArrowLeft size={17} />
          Go Back
        </button>

        {/* HERO */}

        <section className="relative mb-7 overflow-hidden rounded-3xl bg-gradient-to-r from-[#4c1d95] via-[#7028c5] to-[#9333ea] shadow-lg shadow-purple-900/10">
          <div className="pointer-events-none absolute -right-12 -top-20 h-52 w-52 rounded-full border-[30px] border-white/[0.06]" />

          <div className="pointer-events-none absolute bottom-[-75px] right-[35%] h-40 w-40 rounded-full bg-pink-400/10 blur-2xl" />

          <div className="relative z-10 flex flex-col justify-between gap-5 px-5 py-6 sm:flex-row sm:items-center sm:px-7 sm:py-7">
            <div className="min-w-0">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5">
                <Sparkles size={12} className="text-pink-200" />
                <span className="text-[9px] font-bold tracking-[1.6px] text-white">
                  MECHANIC WORKSPACE
                </span>
              </div>

              <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
                Manage Your{" "}
                <span className="text-pink-200">Bookings & Requests</span>
              </h1>

              <p className="mt-2 max-w-lg text-xs leading-6 text-purple-100 sm:text-sm">
                Manage customer requests and keep your repair services running
                smoothly.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[11px] font-semibold text-white">
                    Workspace Active
                  </span>
                </div>

                <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
                  <ClipboardList size={12} className="text-pink-200" />
                  <span className="text-[11px] font-semibold text-white">
                    {incomingBookings.length} Total Requests
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-2 sm:items-end">
              <button
                type="button"
                onClick={() => navigate("/mechanic/my-bookings")}
                className="group flex h-12 w-full items-center justify-between gap-5 rounded-xl bg-white px-4 text-sm font-bold text-purple-700 shadow-md transition hover:-translate-y-0.5 hover:bg-purple-50 sm:w-auto"
              >
                <span className="flex items-center gap-2.5">
                  <CalendarCheck size={17} />
                  My Bookings
                </span>

                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>

              <p className="text-[10px] font-medium text-purple-200">
                Track your service requests
              </p>
            </div>
          </div>
        </section>

        {/* STATS */}

        <section className="mb-10">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                Booking Overview
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                A quick look at your incoming requests
              </p>
            </div>

            <div className="hidden items-center gap-1.5 rounded-full bg-white px-3 py-2 text-[11px] font-semibold text-slate-500 shadow-sm sm:flex">
              <TrendingUp size={13} className="text-emerald-500" />
              Live overview
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {/* TOTAL */}

            <div className="group relative overflow-hidden rounded-[22px] border border-slate-100 bg-white p-5 shadow-[0_5px_25px_rgba(15,23,42,0.035)] transition hover:-translate-y-1 hover:shadow-lg">
              <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-purple-50 transition group-hover:scale-125" />

              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Total Requests
                  </p>

                  <h3 className="mt-2 text-3xl font-black tracking-tight text-slate-900">
                    {incomingBookings.length}
                  </h3>

                  <p className="mt-2 text-[11px] font-medium text-slate-400">
                    All incoming bookings
                  </p>
                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-purple-700">
                  <ClipboardList size={25} />
                </div>
              </div>
            </div>

            {/* PENDING */}

            <div className="group relative overflow-hidden rounded-[22px] border border-amber-100 bg-white p-5 shadow-[0_5px_25px_rgba(15,23,42,0.035)] transition hover:-translate-y-1 hover:shadow-lg">
              <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-amber-50 transition group-hover:scale-125" />

              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Pending Requests
                  </p>

                  <h3 className="mt-2 text-3xl font-black tracking-tight text-slate-900">
                    {pendingCount}
                  </h3>

                  <p className="mt-2 text-[11px] font-medium text-amber-600">
                    Waiting for your response
                  </p>
                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                  <Clock size={25} />
                </div>
              </div>
            </div>

            {/* ACCEPTED */}

            <div className="group relative overflow-hidden rounded-[22px] border border-emerald-100 bg-white p-5 shadow-[0_5px_25px_rgba(15,23,42,0.035)] transition hover:-translate-y-1 hover:shadow-lg sm:col-span-2 xl:col-span-1">
              <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-50 transition group-hover:scale-125" />

              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Accepted Requests
                  </p>

                  <h3 className="mt-2 text-3xl font-black tracking-tight text-slate-900">
                    {acceptedCount}
                  </h3>

                  <p className="mt-2 text-[11px] font-medium text-emerald-600">
                    Successfully accepted
                  </p>
                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                  <CheckCircle2 size={25} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BOOKING LIST HEADER */}

        <section className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                <Inbox size={22} />
              </div>

              <div>
                <h2 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                  Incoming Requests
                </h2>

                <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                  Review customer bookings and take action.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh Requests
          </button>
        </section>

        {/* BOOKING CARDS */}

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {loading ? (
            <div className="col-span-full flex min-h-[320px] flex-col items-center justify-center rounded-[25px] border border-slate-100 bg-white shadow-sm">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50">
                <RefreshCw size={27} className="animate-spin text-rose-500" />
              </div>

              <h3 className="mt-5 text-base font-bold text-slate-800">
                Fetching your bookings
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Please wait while we load your requests...
              </p>
            </div>
          ) : incomingBookings.length > 0 ? (
            incomingBookings.map((booking) => (
              <BookingCard key={booking._id} booking={booking} />
            ))
          ) : (
            <div className="col-span-full relative overflow-hidden rounded-[28px] border border-dashed border-rose-200 bg-white px-5 py-16 text-center shadow-sm">
              <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-rose-50 blur-3xl" />

              <div className="relative z-10 mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-gradient-to-br from-rose-100 to-purple-100 text-rose-600 shadow-sm">
                <ClipboardList size={36} />
              </div>

              <h3 className="relative z-10 mt-6 text-xl font-black tracking-tight text-slate-900">
                No Incoming Requests
              </h3>

              <p className="relative z-10 mx-auto mt-2 max-w-md text-sm leading-7 text-slate-500">
                You are all caught up! When customers send new repair requests,
                they will appear here.
              </p>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                className="relative z-10 mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-purple-600 px-6 text-sm font-bold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-50"
              >
                <RefreshCw size={16} />
                Check Again
              </button>
            </div>
          )}
        </section>

        {/* FOOTER */}

        <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-200/70 py-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs font-medium text-slate-400">
            © {new Date().getFullYear()} FixNear. Mechanic Workspace.
          </p>

          <button
            type="button"
            onClick={() => navigate("/mechanic/dashboard")}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-rose-600"
          >
            Back to Dashboard
            <ChevronRight size={14} />
          </button>
        </footer>
      </main>

      {/* REJECT POPUP */}

      {isRejectBookingPopupOpen && <RejectPopup />}
    </div>
  );
};
