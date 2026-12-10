
import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Navigate, useNavigate } from "react-router-dom";

import { getMyBookingsThunk } from "../../../Store/Booking/UserBooking/UserBookingApi";
import { getMyChatsThunk } from "../../../Store/Chat/ChatApi";

import { applyChatUnreadUpdate } from "../../../Store/Chat/ChatSlice";
import socket from "../../../Socket/socket";

import { MyBookingCard } from "./MyBookingCard";

import {
  ArrowLeft,
  ClipboardList,
  CalendarCheck,
  Wrench,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

import { EditReviewPop } from "./EditReviewPop";
import { DeleteReviewPop } from "./DeleteReviewPop";
import { AddReviewPop } from "./AddReviewPop";

export const MyBooking = () => {
  const { isAuthorized } = useSelector(
    (state) => state.userReducer
  );

  const {
    isAddReviewPopupOpen,
    isEditReviewPopupOpen,
    isDeleteReviewPopupOpen,
  } = useSelector((state) => state.reviewReducer);

  const {
    bookings = [],
    loading,
    error,
  } = useSelector((state) => state.UserBookingReducer);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // FETCH BOOKINGS AND CHATS
  useEffect(() => {
    if (isAuthorized) {
      dispatch(getMyBookingsThunk());
      dispatch(getMyChatsThunk());
    }
  }, [dispatch, isAuthorized]);

  // REAL-TIME UNREAD MESSAGE UPDATE
  useEffect(() => {
    if (!isAuthorized) return;

    const handleUnreadUpdate = (data) => {
      if (!data?.chatId || !data?.message?._id) {
        return;
      }

      dispatch(applyChatUnreadUpdate(data));
    };

    // Listen for new unread messages
    socket.on(
      "chat-unread-update",
      handleUnreadUpdate
    );

    // Connect if socket is disconnected
    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.off(
        "chat-unread-update",
        handleUnreadUpdate
      );
    };
  }, [dispatch, isAuthorized]);

  if (!isAuthorized) {
    return <Navigate to="/" replace />;
  }

  // REFRESH BOOKINGS AND CHATS
  const handleRefresh = () => {
    dispatch(getMyBookingsThunk());
    dispatch(getMyChatsThunk());
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-purple-50 px-4 py-6 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl">

          {/* HEADER */}

          <div className="mb-8 flex items-center gap-3 rounded-2xl border border-violet-100 bg-white p-4 shadow-sm sm:p-5">
            <button
              onClick={() => navigate(-1)}
              className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-100 bg-violet-50 text-violet-700 transition-all duration-200 hover:bg-violet-600 hover:text-white"
              title="Go Back"
            >
              <ArrowLeft
                size={19}
                className="transition-transform group-hover:-translate-x-0.5"
              />
            </button>

            <div>
              <h1 className="text-lg font-extrabold text-slate-800 sm:text-2xl">
                My Bookings
              </h1>

              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Track and manage your repair service bookings.
              </p>
            </div>
          </div>

          {/* BOOKING SUMMARY */}

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">

            {/* TOTAL BOOKINGS */}

            <div className="flex items-center justify-between rounded-2xl border border-violet-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Bookings
                </p>

                <h2 className="mt-2 text-3xl font-extrabold text-slate-800">
                  {bookings.length}
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Your repair service requests
                </p>
              </div>

              <div className="rounded-2xl bg-violet-100 p-4 text-violet-700">
                <ClipboardList size={27} />
              </div>
            </div>

            {/* BOOKING ACTIVITY */}

            <div className="flex items-center justify-between rounded-2xl border border-purple-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Booking Activity
                </p>

                <h2 className="mt-2 text-xl font-extrabold text-slate-800">
                  {bookings.length > 0
                    ? "Active History"
                    : "Get Started"}
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  {bookings.length > 0
                    ? "View your booking details below"
                    : "Book a repair service whenever needed"}
                </p>
              </div>

              <div className="rounded-2xl bg-purple-100 p-4 text-purple-700">
                <CalendarCheck size={27} />
              </div>
            </div>
          </div>

          {/* SECTION HEADING */}

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-slate-800 sm:text-2xl">
                Your Service Requests
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage and track all your repair bookings.
              </p>
            </div>

            <div className="rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-sm font-bold text-violet-700">
              {bookings.length}{" "}
              {bookings.length === 1 ? "Booking" : "Bookings"}
            </div>
          </div>

          {/* LOADING */}

          {loading && (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-violet-100 bg-white shadow-sm">
              <div className="relative">
                <div className="h-14 w-14 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />

                <ClipboardList
                  size={22}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-violet-600"
                />
              </div>

              <h3 className="mt-5 font-bold text-slate-800">
                Loading Your Bookings
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Please wait while we fetch your bookings...
              </p>
            </div>
          )}

          {/* ERROR */}

          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col items-center text-center">
                <div className="rounded-2xl bg-red-50 p-4 text-red-600">
                  <AlertCircle size={30} />
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-800">
                  Unable to Load Bookings
                </h3>

                <p className="mt-2 text-sm text-red-500">
                  {error}
                </p>

                <button
                  onClick={handleRefresh}
                  disabled={loading}
                  className="mt-5 flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-red-700 disabled:opacity-60"
                >
                  <RotateCcw size={16} />
                  Try Again
                </button>
              </div>
            </div>
          )}

          {/* BOOKING CARDS */}

          {!loading && !error && bookings.length > 0 && (
            <div className="grid grid-cols-1 gap-5">
              {bookings.map((booking) => (
                <MyBookingCard
                  key={booking._id}
                  booking={booking}
                />
              ))}
            </div>
          )}

          {/* EMPTY STATE */}

          {!loading && !error && bookings.length === 0 && (
            <div className="overflow-hidden rounded-3xl border border-violet-100 bg-white px-5 py-14 text-center shadow-sm sm:py-20">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-purple-100 text-violet-600">
                <ClipboardList size={43} />
              </div>

              <h2 className="mt-6 text-2xl font-extrabold text-slate-800">
                No Bookings Found
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500 sm:text-base">
                You haven't booked any repair service yet.
                Find a trusted mechanic nearby and get your
                electronics repaired easily.
              </p>

              <button
                onClick={() => navigate("/")}
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <Wrench size={17} />
                Explore Services
              </button>
            </div>
          )}

          {/* FOOTER NOTE */}

          {!loading && !error && bookings.length > 0 && (
            <div className="mt-8 rounded-2xl border border-violet-100 bg-white p-4 text-center">
              <p className="text-xs text-slate-500 sm:text-sm">
                <span className="font-semibold text-violet-700">
                  Need help?
                </span>{" "}
                Keep checking your booking details for the latest updates.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* REVIEW POPUPS */}

      {isAddReviewPopupOpen && <AddReviewPop />}
      {isEditReviewPopupOpen && <EditReviewPop />}
      {isDeleteReviewPopupOpen && <DeleteReviewPop />}
    </>
  );
};
