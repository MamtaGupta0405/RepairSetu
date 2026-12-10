import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  MapPin,
  CalendarDays,
  Wrench,
  IndianRupee,
  Eye,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  MessageCircle,
  Send,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  acceptBookingThunk,
  acceptUserOfferThunk,
} from "../../../Store/Booking/MechanicBooking/MechanicBookingApi";

import { getChatByBookingThunk } from "../../../Store/Chat/ChatApi";

import { openRejectBookingPopup } from "../../../Store/Booking/MechanicBooking/MechanicBookingSlice";

export const BookingCard = ({ booking }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { actionLoading } = useSelector(
    (state) => state.mechanicBookingReducer,
  );

  // GET CHATS FROM REDUX
  const { chats = [] } = useSelector((state) => state.chatReducer);

  const [price, setPrice] = useState("");
  const [messageLoading, setMessageLoading] = useState(false);

  if (!booking) return null;

  const customer = booking.user || {};
  const address = booking.userAddress || {};

  const location = [address.city, address.state].filter(Boolean).join(", ");

  const formattedDate = booking.createdAt
    ? new Date(booking.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "N/A";

  // ======================================
  // GET UNREAD MESSAGE COUNT
  // ======================================

  const currentChat = chats.find(
    (item) => String(item.booking?._id || item.booking) === String(booking._id),
  );

  const unreadCount = currentChat?.unreadCount || 0;

  // ======================================
  // ACCEPT CUSTOMER'S OFFER
  // ======================================

  const handleAcceptUserOffer = async () => {
    try {
      await dispatch(acceptUserOfferThunk(booking._id)).unwrap();

      toast.success("Customer's offer accepted successfully");
    } catch (error) {
      toast.error(error?.message || "Failed to accept customer's offer");
    }
  };

  // ======================================
  // SEND COUNTER OFFER
  // ======================================

  const handleCounterOffer = async () => {
    const mechanicPrice = Number(price);

    if (!price || !Number.isFinite(mechanicPrice) || mechanicPrice <= 0) {
      toast.error("Please enter a valid service price");
      return;
    }

    try {
      await dispatch(
        acceptBookingThunk({
          bookingId: booking._id,
          price: mechanicPrice,
        }),
      ).unwrap();

      toast.success("Counter offer sent successfully");
      setPrice("");
    } catch (error) {
      toast.error(error?.message || "Failed to send counter offer");
    }
  };

  // ======================================
  // REJECT BOOKING
  // ======================================

  const handleRejectBooking = () => {
    dispatch(openRejectBookingPopup(booking._id));
  };

  // ======================================
  // VIEW BOOKING DETAILS
  // ======================================

  const handleViewDetails = () => {
    navigate(`/mechanic/Booking/${booking._id}`);
  };

  // ======================================
  // OPEN CHAT
  // ======================================

  const handleMessage = async () => {
    try {
      setMessageLoading(true);

      const result = await dispatch(
        getChatByBookingThunk(booking._id),
      ).unwrap();

      const chatId = result?.chat?._id;

      if (!chatId) {
        toast.error("Chat not found for this booking");
        return;
      }

      navigate(`/chat/${chatId}`);
    } catch (error) {
      toast.error(error?.message || "Unable to open chat");
    } finally {
      setMessageLoading(false);
    }
  };

  return (
    <>
      <style>{`
        .fn-small-card {
          background: #ffffff;
          border: 1px solid #eee8f6;
          border-radius: 16px;
          padding: 19px;
          box-shadow: 0 4px 15px rgba(48, 25, 75, 0.04);
          transition: 0.2s ease;
          min-width: 0;
        }

        .fn-small-card:hover {
          border-color: #d9c7f8;
          box-shadow: 0 8px 22px rgba(90, 45, 140, 0.08);
          transform: translateY(-2px);
        }

        .fn-small-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 17px;
        }

        .fn-small-label {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #7c3aed;
          font-size: 12px;
          font-weight: 700;
        }

        .fn-small-status {
          background: #fff5df;
          color: #b77913;
          padding: 6px 11px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 700;
          text-transform: capitalize;
        }

        .fn-small-customer {
          display: flex;
          align-items: center;
          gap: 11px;
          margin-bottom: 17px;
        }

        .fn-small-avatar {
          height: 43px;
          width: 43px;
          border-radius: 12px;
          background: #eee5ff;
          color: #7c3aed;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 17px;
          font-weight: 700;
          overflow: hidden;
          flex-shrink: 0;
        }

        .fn-small-avatar img {
          height: 100%;
          width: 100%;
          object-fit: cover;
        }

        .fn-small-customer h3 {
          margin: 0 0 4px;
          color: #302044;
          font-size: 14px;
          font-weight: 700;
        }

        .fn-small-customer p {
          margin: 0;
          color: #93899f;
          font-size: 11px;
          overflow-wrap: anywhere;
        }

        .fn-small-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px 10px;
          padding: 15px 0;
          border-top: 1px solid #f0edf4;
          border-bottom: 1px solid #f0edf4;
        }

        .fn-small-detail {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }

        .fn-small-detail svg {
          color: #9465db;
          flex-shrink: 0;
        }

        .fn-small-detail small {
          display: block;
          color: #9a93a5;
          font-size: 10px;
          margin-bottom: 3px;
        }

        .fn-small-detail strong {
          display: block;
          color: #40334e;
          font-size: 11px;
          font-weight: 650;
          overflow-wrap: anywhere;
        }

        .fn-small-price-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin: 15px 0;
        }

        .fn-small-price-row span {
          color: #82798f;
          font-size: 12px;
        }

        .fn-small-price-row strong {
          color: #7c3aed;
          font-size: 19px;
          font-weight: 750;
        }

        .fn-small-price-input {
          display: flex;
          align-items: center;
          gap: 8px;
          height: 42px;
          padding: 0 11px;
          border: 1px solid #e9e1f3;
          border-radius: 9px;
          color: #7c3aed;
          margin-bottom: 12px;
        }

        .fn-small-price-input:focus-within {
          border-color: #9862e0;
          box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.07);
        }

        .fn-small-price-input input {
          width: 100%;
          border: none;
          outline: none;
          background: transparent;
          font-size: 13px;
          color: #302044;
        }

        .fn-small-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 9px;
        }

        .fn-small-btn {
          border: none;
          border-radius: 9px;
          min-height: 39px;
          padding: 9px 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }

        .fn-small-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .fn-small-view {
          grid-column: 1 / -1;
          background: #f1eaff;
          color: #7c3aed;
        }

        .fn-small-view:hover {
          background: #e8dcff;
        }

        .fn-small-message {
          grid-column: 1 / -1;
          background: #eaf4ff;
          color: #2563eb;
        }

        .fn-small-message:hover {
          background: #dbeafe;
        }

        .fn-small-accept {
          background: #7c3aed;
          color: white;
        }

        .fn-small-accept:hover {
          background: #682bc7;
        }

        .fn-small-counter {
          background: #e9f7ef;
          color: #16834b;
        }

        .fn-small-counter:hover {
          background: #d7f1e1;
        }

        .fn-small-reject {
          background: #fff0f0;
          color: #dc4545;
        }

        .fn-small-reject:hover {
          background: #ffe2e2;
        }

        @media(max-width: 400px) {
          .fn-small-card {
            padding: 15px;
          }

          .fn-small-details {
            gap: 13px 7px;
          }

          .fn-small-detail {
            gap: 6px;
          }
        }
      `}</style>

      <div className="fn-small-card">
        {/* HEADER */}

        <div className="fn-small-header">
          <div className="fn-small-label">
            <Wrench size={15} />
            Booking Request
          </div>

          <span className="fn-small-status">{booking.status}</span>
        </div>

        {/* CUSTOMER */}

        <div className="fn-small-customer">
          <div className="fn-small-avatar">
            {customer.profilePhoto ? (
              <img src={customer.profilePhoto} alt="Customer" />
            ) : (
              customer.name?.charAt(0)?.toUpperCase() || "U"
            )}
          </div>

          <div>
            <h3>{customer.name || "Customer"}</h3>
            <p>{customer.email || "Email not available"}</p>
          </div>
        </div>

        {/* MAIN DETAILS */}

        <div className="fn-small-details">
          <div className="fn-small-detail">
            <Wrench size={15} />
            <div>
              <small>Service</small>
              <strong>{booking.service || "N/A"}</strong>
            </div>
          </div>

          <div className="fn-small-detail">
            <CalendarDays size={15} />
            <div>
              <small>Booking Date</small>
              <strong>{formattedDate}</strong>
            </div>
          </div>

          <div className="fn-small-detail">
            <MapPin size={15} />
            <div>
              <small>Location</small>
              <strong>{location || "N/A"}</strong>
            </div>
          </div>

          <div className="fn-small-detail">
            <IndianRupee size={15} />
            <div>
              <small>Customer Offer</small>
              <strong>₹{booking.userOffer ?? 0}</strong>
            </div>
          </div>
        </div>

        {/* CUSTOMER OFFER */}

        <div className="fn-small-price-row">
          <span>Customer's Offered Price</span>
          <strong>₹{booking.userOffer ?? 0}</strong>
        </div>

        {/* COUNTER OFFER INPUT */}

        <div className="fn-small-price-input">
          <IndianRupee size={16} />

          <input
            type="number"
            min="1"
            placeholder="Enter your counter offer"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            disabled={actionLoading}
          />
        </div>

        {/* ACTIONS */}

        <div className="fn-small-actions">
          {/* VIEW DETAILS */}

          <button
            className="fn-small-btn fn-small-view"
            onClick={handleViewDetails}
          >
            <Eye size={15} />
            View Details
          </button>

          {/* MESSAGE WITH UNREAD COUNT */}

          <button
            className="fn-small-btn fn-small-message relative"
            onClick={handleMessage}
            disabled={messageLoading || actionLoading}
          >
            {messageLoading ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <MessageCircle size={15} />
            )}

            {messageLoading ? "Opening Chat..." : "Message"}

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[9px] font-black text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {/* ACCEPT USER OFFER */}

          <button
            className="fn-small-btn fn-small-accept"
            onClick={handleAcceptUserOffer}
            disabled={actionLoading || messageLoading}
          >
            {actionLoading ? (
              <LoaderCircle size={15} />
            ) : (
              <CheckCircle2 size={15} />
            )}
            Accept Offer
          </button>

          {/* SEND COUNTER OFFER */}

          <button
            className="fn-small-btn fn-small-counter"
            onClick={handleCounterOffer}
            disabled={actionLoading || messageLoading}
          >
            {actionLoading ? <LoaderCircle size={15} /> : <Send size={15} />}
            Send Counter
          </button>

          {/* REJECT */}

          <button
            className="fn-small-btn fn-small-reject"
            onClick={handleRejectBooking}
            disabled={actionLoading || messageLoading}
          >
            <XCircle size={15} />
            Reject
          </button>
        </div>
      </div>
    </>
  );
};
