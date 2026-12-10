import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { getMyBookingsThunk } from "../../../Store/Booking/MechanicBooking/MechanicBookingApi";

import {
  getChatByBookingThunk,
  getMyChatsThunk,
} from "../../../Store/Chat/ChatApi";

import { applyChatUnreadUpdate } from "../../../Store/Chat/ChatSlice";
import socket from "../../../Socket/socket";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  LoaderCircle,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Wrench,
  IndianRupee,
  MessageCircle,
  LayoutDashboard,
  UserRound,
  ChevronRight,
  Sparkles,
  X,
} from "lucide-react";

export const MyBookings = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { myBookings = [], loading } = useSelector(
    (state) => state.mechanicBookingReducer,
  );

  const { user } = useSelector((state) => state.userReducer);

  // CHAT REDUX STATE
  const { chats = [] } = useSelector((state) => state.chatReducer);

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [messageLoadingId, setMessageLoadingId] = useState(null);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // FETCH BOOKINGS AND CHATS
  useEffect(() => {
    dispatch(getMyBookingsThunk());
    dispatch(getMyChatsThunk());
  }, [dispatch]);

  // REAL-TIME UNREAD MESSAGE UPDATE
  useEffect(() => {
    const handleUnreadUpdate = (data) => {
      if (!data?.chatId || !data?.message?._id) {
        return;
      }

      dispatch(applyChatUnreadUpdate(data));
    };

    // Listen for unread messages
    socket.on("chat-unread-update", handleUnreadUpdate);

    // Connect if disconnected
    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.off("chat-unread-update", handleUnreadUpdate);
    };
  }, [dispatch]);

  // REFRESH BOOKINGS AND CHATS
  const handleRefresh = () => {
    dispatch(getMyBookingsThunk());
    dispatch(getMyChatsThunk());
  };

  // SIDEBAR NAVIGATION
  const handleMenuNavigate = (path) => {
    setIsProfileMenuOpen(false);
    navigate(path);
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // STATUS BADGE
  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";

      case "in-progress":
      case "in_progress":
        return "bg-amber-50 text-amber-700 border-amber-100";

      case "completed":
        return "bg-blue-50 text-blue-700 border-blue-100";

      case "cancelled":
      case "rejected":
        return "bg-rose-50 text-rose-700 border-rose-100";

      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  // GET UNREAD MESSAGE COUNT FOR BOOKING
  const getUnreadCount = (bookingId) => {
    const currentChat = chats.find(
      (chat) => String(chat.booking?._id || chat.booking) === String(bookingId),
    );

    return currentChat?.unreadCount || 0;
  };

  // OPEN CUSTOMER CHAT
  const handleMessage = async (bookingId) => {
    try {
      setMessageLoadingId(bookingId);

      const result = await dispatch(getChatByBookingThunk(bookingId)).unwrap();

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
      setMessageLoadingId(null);
    }
  };

  // FILTER BOOKINGS
  const filteredBookings = useMemo(() => {
    return myBookings.filter((booking) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        booking.user?.name?.toLowerCase().includes(searchText) ||
        booking.service?.toLowerCase().includes(searchText) ||
        booking._id?.toLowerCase().includes(searchText);

      const status = booking.status?.toLowerCase();

      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "accepted" && status === "accepted") ||
        (activeFilter === "in-progress" &&
          ["in-progress", "in_progress"].includes(status)) ||
        (activeFilter === "completed" && status === "completed");

      return matchesSearch && matchesFilter;
    });
  }, [myBookings, search, activeFilter]);

  const filters = [
    { label: "All Bookings", value: "all" },
    { label: "Accepted", value: "accepted" },
    { label: "In Progress", value: "in-progress" },
    { label: "Completed", value: "completed" },
  ];

  // STATISTICS
  const acceptedCount = myBookings.filter(
    (booking) => booking.status?.toLowerCase() === "accepted",
  ).length;

  const inProgressCount = myBookings.filter((booking) =>
    ["in-progress", "in_progress"].includes(booking.status?.toLowerCase()),
  ).length;

  const completedCount = myBookings.filter(
    (booking) => booking.status?.toLowerCase() === "completed",
  ).length;

  return (
    <div className="min-h-screen bg-[#f8f7fb] text-slate-800">
      {/* NAVBAR */}

      <nav className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1450px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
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

          <div className="hidden items-center gap-1 rounded-2xl bg-slate-50 p-1.5 md:flex">
            <button
              onClick={() => navigate("/mechanic/dashboard")}
              className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-white hover:text-rose-600 hover:shadow-sm"
            >
              <LayoutDashboard size={17} />
              Dashboard
            </button>

            <button
              onClick={() => navigate("/mechanic/bookings")}
              className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-white hover:text-rose-600 hover:shadow-sm"
            >
              <ClipboardList size={17} />
              Bookings
            </button>

            <button
              onClick={() => navigate("/mechanic/my-bookings")}
              className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-rose-600 shadow-sm"
            >
              <CalendarDays size={17} />
              My Bookings
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsProfileMenuOpen(true)}
            className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-rose-100 bg-gradient-to-br from-rose-50 to-purple-50 text-rose-600 transition hover:border-rose-300"
            title="Open Menu"
          >
            {user?.profilePhoto ? (
              <img
                src={user.profilePhoto}
                alt="Mechanic Profile"
                className="h-full w-full cursor-pointer object-cover"
              />
            ) : (
              <UserRound size={19} />
            )}
          </button>
        </div>
      </nav>

      {/* PROFILE SIDEBAR */}

      <div
        onClick={() => setIsProfileMenuOpen(false)}
        className={`fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] transition-opacity duration-300 ${
          isProfileMenuOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      />

      <aside
        className={`fixed right-0 top-0 z-[60] flex h-full w-[320px] max-w-[85%] flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out ${
          isProfileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Fix<span className="text-rose-500">Near</span>
            </h2>

            <p className="mt-1 text-xs text-slate-400">Mechanic Menu</p>
          </div>

          <button
            onClick={() => setIsProfileMenuOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600"
          >
            <X size={19} />
          </button>
        </div>

        <div className="flex-1 space-y-2 p-4">
          <p className="mb-3 px-3 text-[10px] font-extrabold tracking-[1.5px] text-slate-400">
            NAVIGATION
          </p>

          <button
            onClick={() => handleMenuNavigate("/mechanic/dashboard")}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-purple-50 hover:text-purple-700"
          >
            <LayoutDashboard size={19} />
            Dashboard
            <ChevronRight size={16} className="ml-auto" />
          </button>

          <button
            onClick={() => handleMenuNavigate("/mechanic/my-bookings")}
            className="flex w-full items-center gap-3 rounded-xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600"
          >
            <CalendarDays size={19} />
            My Bookings
            <ChevronRight size={16} className="ml-auto" />
          </button>
        </div>

        <div className="border-t border-slate-100 p-5">
          <div className="rounded-2xl bg-gradient-to-br from-rose-50 to-purple-50 p-4">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-rose-500" />

              <p className="text-sm font-extrabold text-slate-800">
                FixNear Mechanic
              </p>
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Manage your repair business easily.
            </p>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="mx-auto max-w-[1450px] px-4 py-7 sm:px-6 lg:px-8">
        {/* BACK + REFRESH */}

        <div className="mb-7 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-rose-600"
          >
            <ArrowLeft size={17} />
            Go Back
          </button>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* HERO */}

        <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-[#4c1d95] via-[#7028c5] to-[#9333ea] shadow-lg shadow-purple-900/10">
          <div className="pointer-events-none absolute -right-12 -top-20 h-52 w-52 rounded-full border-[30px] border-white/[0.06]" />

          <div className="pointer-events-none absolute bottom-[-65px] right-[30%] h-40 w-40 rounded-full bg-pink-400/10 blur-2xl" />

          <div className="relative z-10 flex flex-col justify-between gap-5 px-5 py-6 sm:flex-row sm:items-center sm:px-7 sm:py-7">
            <div className="min-w-0">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5">
                <Sparkles size={12} className="text-pink-200" />

                <span className="text-[9px] font-bold tracking-[1.6px] text-white">
                  MY BOOKINGS WORKSPACE
                </span>
              </div>

              <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
                Manage Your{" "}
                <span className="text-pink-200">Service Bookings</span>
              </h1>

              <p className="mt-2 max-w-lg text-xs leading-6 text-purple-100 sm:text-sm">
                Track accepted requests, monitor ongoing repairs and stay
                connected with your customers.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                  <span className="text-[11px] font-semibold text-white">
                    Workspace Active
                  </span>
                </div>

                <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
                  <CalendarDays size={12} className="text-pink-200" />

                  <span className="text-[11px] font-semibold text-white">
                    {myBookings.length} Total Bookings
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-2 sm:items-end">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                className="group flex h-12 w-full items-center justify-between gap-5 rounded-xl bg-white px-4 text-sm font-bold text-purple-700 shadow-md transition hover:-translate-y-0.5 hover:bg-purple-50 disabled:opacity-60 sm:w-auto"
              >
                <span className="flex items-center gap-2.5">
                  <RefreshCw
                    size={16}
                    className={loading ? "animate-spin" : ""}
                  />
                  Refresh Bookings
                </span>

                <ChevronRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>

              <p className="text-[10px] font-medium text-purple-200">
                Keep your bookings up to date
              </p>
            </div>
          </div>
        </section>

        {/* STATISTICS */}

        <section className="mb-9">
          <div className="mb-5">
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
              Booking Overview
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Monitor your service booking activity
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {/* TOTAL */}

            <div className="group rounded-[22px] border border-slate-100 bg-white p-5 shadow-[0_5px_25px_rgba(15,23,42,0.035)] transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Total Bookings
                  </p>

                  <h3 className="mt-2 text-3xl font-black text-slate-900">
                    {myBookings.length}
                  </h3>

                  <p className="mt-2 text-[11px] text-slate-400">
                    All service bookings
                  </p>
                </div>

                <div className="rounded-2xl bg-purple-100 p-4 text-purple-700">
                  <ClipboardList size={24} />
                </div>
              </div>
            </div>

            {/* ACCEPTED */}

            <div className="group rounded-[22px] border border-emerald-100 bg-white p-5 shadow-[0_5px_25px_rgba(15,23,42,0.035)] transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Accepted
                  </p>

                  <h3 className="mt-2 text-3xl font-black text-slate-900">
                    {acceptedCount}
                  </h3>

                  <p className="mt-2 text-[11px] text-emerald-600">
                    Ready to start
                  </p>
                </div>

                <div className="rounded-2xl bg-emerald-100 p-4 text-emerald-700">
                  <CheckCircle2 size={24} />
                </div>
              </div>
            </div>

            {/* IN PROGRESS */}

            <div className="group rounded-[22px] border border-amber-100 bg-white p-5 shadow-[0_5px_25px_rgba(15,23,42,0.035)] transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    In Progress
                  </p>

                  <h3 className="mt-2 text-3xl font-black text-slate-900">
                    {inProgressCount}
                  </h3>

                  <p className="mt-2 text-[11px] text-amber-600">
                    Currently ongoing
                  </p>
                </div>

                <div className="rounded-2xl bg-amber-100 p-4 text-amber-700">
                  <Clock size={24} />
                </div>
              </div>
            </div>

            {/* COMPLETED */}

            <div className="group rounded-[22px] border border-blue-100 bg-white p-5 shadow-[0_5px_25px_rgba(15,23,42,0.035)] transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Completed
                  </p>

                  <h3 className="mt-2 text-3xl font-black text-slate-900">
                    {completedCount}
                  </h3>

                  <p className="mt-2 text-[11px] text-blue-600">
                    Successfully finished
                  </p>
                </div>

                <div className="rounded-2xl bg-blue-100 p-4 text-blue-700">
                  <CheckCircle2 size={24} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BOOKINGS HEADER */}

        <section className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                <CalendarDays size={22} />
              </div>

              <div>
                <h2 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                  Your Service Bookings
                </h2>

                <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                  View and manage all your accepted bookings.
                </p>
              </div>
            </div>
          </div>

          <p className="rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-500 shadow-sm">
            {filteredBookings.length} Bookings Found
          </p>
        </section>

        {/* SEARCH */}

        <section className="mb-5 rounded-[20px] border border-slate-100 bg-white p-4 shadow-sm">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search customer, service or booking ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-11 text-sm font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-rose-300 focus:bg-white focus:ring-4 focus:ring-rose-50"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-600"
              >
                <X size={17} />
              </button>
            )}
          </div>
        </section>

        {/* FILTERS */}

        <section className="mb-7 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setActiveFilter(filter.value)}
              className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                activeFilter === filter.value
                  ? "bg-gradient-to-r from-rose-500 to-purple-600 text-white shadow-md shadow-rose-200"
                  : "border border-slate-200 bg-white text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </section>

        {/* BOOKINGS LIST */}

        {loading ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-[25px] border border-slate-100 bg-white shadow-sm">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50">
              <LoaderCircle className="animate-spin text-rose-500" size={30} />
            </div>

            <h3 className="mt-5 text-base font-bold text-slate-800">
              Loading Your Bookings
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Please wait while we fetch your service requests...
            </p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="relative overflow-hidden rounded-[28px] border border-dashed border-rose-200 bg-white px-5 py-16 text-center shadow-sm">
            <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-rose-50 blur-3xl" />

            <div className="relative z-10 mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-gradient-to-br from-rose-100 to-purple-100 text-rose-600">
              <ClipboardList size={36} />
            </div>

            <h3 className="relative z-10 mt-6 text-xl font-black text-slate-900">
              No Bookings Found
            </h3>

            <p className="relative z-10 mx-auto mt-2 max-w-md text-sm leading-7 text-slate-500">
              {myBookings.length === 0
                ? "Bookings accepted by you will appear here."
                : "Try changing your search or selected filter."}
            </p>

            {myBookings.length > 0 && (
              <button
                onClick={() => {
                  setSearch("");
                  setActiveFilter("all");
                }}
                className="relative z-10 mt-6 rounded-xl bg-gradient-to-r from-rose-500 to-purple-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {filteredBookings.map((booking) => {
              const unreadCount = getUnreadCount(booking._id);

              return (
                <div
                  key={booking._id}
                  className="group overflow-hidden rounded-[24px] border border-slate-100 bg-white shadow-[0_5px_25px_rgba(15,23,42,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* CARD TOP */}

                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {booking.user?.profilePhoto ? (
                          <img
                            src={booking.user.profilePhoto}
                            alt="Customer"
                            className="h-12 w-12 rounded-2xl border border-slate-100 object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-100 to-purple-100 text-lg font-black text-rose-600">
                            {booking.user?.name?.charAt(0)?.toUpperCase() ||
                              "U"}
                          </div>
                        )}

                        <div className="min-w-0">
                          <h3 className="truncate text-base font-extrabold text-slate-900">
                            {booking.user?.name || "Customer"}
                          </h3>

                          <p className="mt-1 text-xs text-slate-400">
                            Customer
                          </p>
                        </div>
                      </div>

                      <span
                        className={`rounded-full border px-3 py-1.5 text-[10px] font-extrabold capitalize ${getStatusStyle(booking.status)}`}
                      >
                        {booking.status || "Pending"}
                      </span>
                    </div>

                    <div className="my-5 border-t border-dashed border-slate-200" />

                    {/* SERVICE */}

                    <div className="mb-5 flex items-center gap-3 rounded-2xl bg-purple-50/70 p-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-purple-700 shadow-sm">
                        <Wrench size={21} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Requested Service
                        </p>

                        <p className="mt-1 truncate text-sm font-extrabold text-slate-800">
                          {booking.service || "N/A"}
                        </p>
                      </div>
                    </div>

                    {/* DETAILS GRID */}

                    <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
                      <div className="flex items-start gap-3">
                        <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                          <CalendarDays size={18} />
                        </div>

                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Booking Date
                          </p>

                          <p className="mt-1 text-sm font-bold text-slate-700">
                            {formatDate(booking.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
                          <MapPin size={18} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Customer Location
                          </p>

                          <p className="mt-1 break-words text-sm font-bold text-slate-700">
                            {[
                              booking.userAddress?.city,
                              booking.userAddress?.state,
                            ]
                              .filter(Boolean)
                              .join(", ") || "N/A"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="rounded-xl bg-orange-50 p-2.5 text-orange-600">
                          <Phone size={18} />
                        </div>

                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Customer Phone
                          </p>

                          <p className="mt-1 text-sm font-bold text-slate-700">
                            {booking.user?.phone || "N/A"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="rounded-xl bg-rose-50 p-2.5 text-rose-600">
                          <IndianRupee size={18} />
                        </div>

                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Service Price
                          </p>

                          <p className="mt-1 text-base font-black text-slate-900">
                            {booking.finalPrice ??
                              booking.mechanicPrice ??
                              "N/A"}

                            {booking.finalPrice != null ||
                            booking.mechanicPrice != null
                              ? " ₹"
                              : ""}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CARD FOOTER */}

                  <div className="border-t border-slate-100 bg-slate-50/70 p-4 sm:px-6">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <p className="truncate text-[10px] font-medium text-slate-400">
                        Booking ID: {booking._id}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {/* VIEW DETAILS */}

                      <button
                        onClick={() =>
                          navigate(`/mechanic/Booking/${booking._id}`)
                        }
                        className="flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-purple-600 text-xs font-extrabold text-white shadow-md shadow-rose-100 transition hover:-translate-y-0.5 hover:shadow-lg"
                      >
                        <Eye size={16} />
                        View Details
                      </button>

                      {/* MESSAGE CUSTOMER */}

                      <button
                        onClick={() => handleMessage(booking._id)}
                        disabled={messageLoadingId === booking._id}
                        className="relative flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-extrabold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {messageLoadingId === booking._id ? (
                          <LoaderCircle size={16} className="animate-spin" />
                        ) : (
                          <MessageCircle size={16} />
                        )}

                        {messageLoadingId === booking._id
                          ? "Opening Chat..."
                          : "Message Customer"}

                        {unreadCount > 0 && (
                          <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[9px] font-black text-white">
                            {unreadCount > 99 ? "99+" : unreadCount}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* FOOTER */}

        <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-200/70 py-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs font-medium text-slate-400">
            © {new Date().getFullYear()} FixNear. Mechanic Workspace.
          </p>

          <button
            onClick={() => navigate("/mechanic/dashboard")}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-rose-600"
          >
            Back to Dashboard
            <ChevronRight size={14} />
          </button>
        </footer>
      </main>
    </div>
  );
};
