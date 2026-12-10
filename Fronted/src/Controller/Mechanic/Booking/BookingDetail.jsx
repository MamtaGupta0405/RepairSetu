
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
} from "lucide-react";

import { RejectPopup } from "./RejectPopup";

export const BookingDetail = () => {
  const { BookingId } = useParams();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    booking,
    loading,
    actionLoading,
    isRejectBookingPopupOpen,
  } = useSelector((state) => state.mechanicBookingReducer);

  const [price, setPrice] = useState("");
  const [messageLoading, setMessageLoading] = useState(false);
  const [offerLoading, setOfferLoading] = useState(false);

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
  const isPending = booking?.status === "pending";
  const isAccepted = booking?.status === "accepted";
  const isInProgress = booking?.status === "in-progress";
  const isCompleted = booking?.status === "completed";

  const isPriceAccepted =
    booking?.finalPrice !== null &&
    booking?.finalPrice !== undefined;

  // ======================================
  // DIRECTLY ACCEPT CUSTOMER'S OFFER
  // ======================================

  const handleAcceptUserOffer = async () => {
    try {
      setOfferLoading(true);

      const response = await dispatch(
        acceptUserOfferThunk(BookingId)
      ).unwrap();

      toast.success(
        response?.message ||
          "Customer's offer accepted successfully!"
      );

      await dispatch(getBookingDetailsThunk(BookingId));
    } catch (error) {
      toast.error(
        error?.message ||
          (typeof error === "string"
            ? error
            : "Unable to accept customer's offer")
      );
    } finally {
      setOfferLoading(false);
    }
  };

  // ======================================
  // SEND MECHANIC'S COUNTER OFFER
  // ======================================

  const handleAccept = async () => {
    if (
      !price ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      toast.error("Please enter a valid service price");
      return;
    }

    try {
      const response = await dispatch(
        acceptBookingThunk({
          bookingId: BookingId,
          price: Number(price),
        })
      ).unwrap();

      toast.success(
        response?.message || "Counter offer sent successfully!"
      );

      await dispatch(getBookingDetailsThunk(BookingId));
    } catch (error) {
      toast.error(
        error?.message ||
          (typeof error === "string"
            ? error
            : "Unable to send counter offer")
      );
    }
  };

  // ======================================
  // UPDATE BOOKING STATUS
  // ======================================

  const handleStatusUpdate = async (status) => {
    try {
      const response = await dispatch(
        updateBookingStatusThunk({
          bookingId: BookingId,
          status,
        })
      ).unwrap();

      toast.success(
        response?.message ||
          "Booking status updated successfully!"
      );

      await dispatch(getBookingDetailsThunk(BookingId));
    } catch (error) {
      toast.error(
        error?.message ||
          (typeof error === "string"
            ? error
            : "Unable to update booking status")
      );
    }
  };

  // ======================================
  // OPEN CUSTOMER CHAT
  // ======================================

  const handleMessage = async () => {
    try {
      setMessageLoading(true);

      const result = await dispatch(
        getChatByBookingThunk(BookingId)
      ).unwrap();

      const chatId = result?.chat?._id;

      if (!chatId) {
        toast.error("Chat not found for this booking");
        return;
      }

      navigate(`/chat/${chatId}`);
    } catch (error) {
      toast.error(
        error?.message ||
          (typeof error === "string"
            ? error
            : "Unable to open chat")
      );
    } finally {
      setMessageLoading(false);
    }
  };

  // DATE FORMAT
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

  // STATUS CLASS
  const statusClass = (status) => {
    const value = status?.toLowerCase();

    if (value === "completed") return "completed";
    if (value === "accepted") return "accepted";
    if (value === "in-progress") return "accepted";
    if (value === "rejected") return "rejected";
    if (value === "cancelled") return "cancelled";

    return "pending";
  };

  // ADDRESS CARD
  const AddressCard = ({ title, address }) => (
    <div className="bd-address-card">
      <div className="bd-address-heading">
        <div className="bd-icon-box">
          <MapPin size={19} />
        </div>

        <h3>{title}</h3>
      </div>

      {address ? (
        <>
          <p className="bd-address-line">
            {address.addressLine || "Address not available"}
          </p>

          {address.landmark && (
            <p className="bd-muted">
              Landmark: {address.landmark}
            </p>
          )}

          <p className="bd-muted">
            {[address.city, address.state, address.pincode]
              .filter(Boolean)
              .join(", ")}
          </p>
        </>
      ) : (
        <p className="bd-muted">Address not available</p>
      )}
    </div>
  );

  // LOADING
  if (loading && !booking) {
    return (
      <div className="bd-center">
        <LoaderCircle className="bd-spinner" size={38} />
        <p>Loading booking details...</p>
      </div>
    );
  }

  // BOOKING NOT FOUND
  if (!booking) {
    return (
      <div className="bd-center">
        <ClipboardList size={45} />
        <h2>Booking not found</h2>

        <button
          onClick={() => navigate(-1)}
          className="bd-back-btn"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="bd-page">
      <style>{`
        .bd-page {
          min-height: 100vh;
          background: #f7f7fc;
          padding: 28px;
          color: #25233a;
        }

        .bd-container {
          max-width: 1200px;
          margin: auto;
        }

        .bd-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 25px;
        }

        .bd-back-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #e5e2f0;
          background: white;
          color: #5140a0;
          border-radius: 11px;
          padding: 11px 16px;
          font-weight: 600;
          cursor: pointer;
        }

        .bd-id {
          font-size: 13px;
          color: #77748b;
          word-break: break-all;
        }

        .bd-hero {
          background: linear-gradient(120deg, #5141a5, #8b5cf6);
          border-radius: 20px;
          padding: 28px;
          color: white;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 23px;
          box-shadow: 0 12px 30px #6552b326;
        }

        .bd-hero h1 {
          font-size: 27px;
          font-weight: 800;
          margin: 8px 0;
        }

        .bd-hero p {
          color: #e9e4ff;
          font-size: 14px;
        }

        .bd-status {
          display: inline-flex;
          padding: 8px 14px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 800;
          text-transform: capitalize;
        }

        .bd-status.pending {
          background: #fff3d7;
          color: #a66a00;
        }

        .bd-status.accepted {
          background: #dff8e9;
          color: #168348;
        }

        .bd-status.completed {
          background: #dceaff;
          color: #2459a6;
        }

        .bd-status.rejected,
        .bd-status.cancelled {
          background: #ffe2e5;
          color: #c33248;
        }

        .bd-layout {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: 22px;
          align-items: start;
        }

        .bd-main,
        .bd-side {
          display: grid;
          gap: 20px;
        }

        .bd-card {
          background: white;
          border: 1px solid #eeecf5;
          border-radius: 17px;
          padding: 22px;
          box-shadow: 0 5px 20px #25233a08;
        }

        .bd-card-title {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 17px;
          font-weight: 800;
          margin-bottom: 20px;
        }

        .bd-card-title svg {
          color: #7659d8;
        }

        .bd-customer {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .bd-avatar {
          width: 58px;
          height: 58px;
          border-radius: 16px;
          object-fit: cover;
          background: #eee9ff;
        }

        .bd-avatar-fallback {
          display: grid;
          place-items: center;
          font-size: 23px;
          font-weight: 800;
          color: #684cc4;
        }

        .bd-customer h3 {
          font-size: 17px;
          font-weight: 800;
          margin-bottom: 4px;
        }

        .bd-customer p,
        .bd-muted {
          color: #858296;
          font-size: 13px;
          margin-top: 5px;
          word-break: break-word;
        }

        .bd-info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
          margin-top: 23px;
        }

        .bd-info-item span {
          display: block;
          font-size: 12px;
          color: #9290a2;
          margin-bottom: 6px;
        }

        .bd-info-item strong {
          font-size: 14px;
          font-weight: 700;
          word-break: break-word;
        }

        .bd-address-card {
          padding: 17px;
          border: 1px solid #eeecf5;
          border-radius: 13px;
          background: #fcfbff;
        }

        .bd-address-heading {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 13px;
        }

        .bd-address-heading h3 {
          font-size: 14px;
          font-weight: 800;
        }

        .bd-icon-box {
          width: 35px;
          height: 35px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          color: #7659d8;
          background: #f0ebff;
        }

        .bd-address-line {
          font-size: 14px;
          font-weight: 700;
          line-height: 1.6;
        }

        .bd-description {
          color: #77748b;
          font-size: 14px;
          line-height: 1.7;
          background: #faf9ff;
          padding: 14px;
          border-radius: 11px;
        }

        .bd-offer {
          background: #f5f1ff;
          padding: 17px;
          border-radius: 13px;
          margin-bottom: 18px;
        }

        .bd-offer span {
          color: #77718d;
          font-size: 12px;
        }

        .bd-offer strong {
          display: block;
          color: #6548bd;
          font-size: 26px;
          margin-top: 5px;
        }

        .bd-price-input {
          width: 100%;
          border: 1px solid #e5e1f0;
          outline: none;
          border-radius: 11px;
          padding: 13px;
          margin: 9px 0 15px;
          font-size: 15px;
          box-sizing: border-box;
        }

        .bd-price-input:focus {
          border-color: #8064dd;
          box-shadow: 0 0 0 3px #8064dd18;
        }

        .bd-actions {
          display: grid;
          gap: 10px;
        }

        .bd-action-btn {
          width: 100%;
          border: none;
          border-radius: 11px;
          padding: 13px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
        }

        .bd-action-btn:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        .bd-accept {
          background: #654bc1;
          color: white;
        }

        .bd-accept:hover:not(:disabled) {
          background: #5038a5;
        }

        .bd-direct-accept {
          background: #dcfce7;
          color: #15803d;
        }

        .bd-direct-accept:hover:not(:disabled) {
          background: #bbf7d0;
        }

        .bd-reject {
          background: #fff0f1;
          color: #d14355;
        }

        .bd-status-btn {
          background: #f0ebff;
          color: #654bc1;
        }

        .bd-message {
          background: #eaf2ff;
          color: #2563eb;
        }

        .bd-message:hover:not(:disabled) {
          background: #dbeafe;
        }

        .bd-center {
          min-height: 65vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 13px;
          color: #77748b;
        }

        .bd-spinner {
          animation: bd-spin 1s linear infinite;
        }

        @keyframes bd-spin {
          to { transform: rotate(360deg); }
        }

        @media(max-width: 800px) {
          .bd-layout {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width: 550px) {
          .bd-page {
            padding: 15px;
          }

          .bd-hero {
            padding: 21px;
            align-items: flex-start;
            flex-direction: column;
          }

          .bd-hero h1 {
            font-size: 23px;
          }

          .bd-card {
            padding: 17px;
          }

          .bd-info-grid {
            gap: 15px 10px;
          }

          .bd-topbar {
            align-items: flex-start;
          }

          .bd-id {
            font-size: 11px;
          }
        }
      `}</style>

      <div className="bd-container">
        {/* TOP BAR */}

        <div className="bd-topbar">
          <button
            className="bd-back-btn"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={17} />
            Back
          </button>

          <span className="bd-id">
            Booking ID: #{booking._id}
          </span>
        </div>

        {/* HERO */}

        <div className="bd-hero">
          <div>
            <p>MECHANIC DASHBOARD / BOOKING DETAILS</p>

            <h1>Booking Overview</h1>

            <p>
              View customer information and manage this service request.
            </p>
          </div>

          <span className={`bd-status ${statusClass(booking.status)}`}>
            {booking.status}
          </span>
        </div>

        <div className="bd-layout">
          {/* LEFT SIDE */}

          <div className="bd-main">
            {/* CUSTOMER DETAILS */}

            <div className="bd-card">
              <div className="bd-card-title">
                <UserRound size={20} />
                Customer Information
              </div>

              <div className="bd-customer">
                {booking.user?.profilePhoto ? (
                  <img
                    src={booking.user.profilePhoto}
                    alt="Customer"
                    className="bd-avatar"
                  />
                ) : (
                  <div className="bd-avatar bd-avatar-fallback">
                    {booking.user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                )}

                <div>
                  <h3>{booking.user?.name || "Customer"}</h3>
                  <p>Customer</p>
                </div>
              </div>

              <div className="bd-info-grid">
                <div className="bd-info-item">
                  <span>
                    <Mail size={13} /> Email
                  </span>

                  <strong>
                    {booking.user?.email || "N/A"}
                  </strong>
                </div>

                <div className="bd-info-item">
                  <span>
                    <Phone size={13} /> Phone
                  </span>

                  <strong>
                    {booking.user?.phone || "N/A"}
                  </strong>
                </div>
              </div>
            </div>

            {/* SERVICE DETAILS */}

            <div className="bd-card">
              <div className="bd-card-title">
                <Wrench size={20} />
                Service Information
              </div>

              <div className="bd-info-grid">
                <div className="bd-info-item">
                  <span>Service Category</span>
                  <strong>{booking.service || "N/A"}</strong>
                </div>

                <div className="bd-info-item">
                  <span>Booking Status</span>

                  <strong style={{ textTransform: "capitalize" }}>
                    {booking.status || "N/A"}
                  </strong>
                </div>

                <div className="bd-info-item">
                  <span>
                    <CalendarDays size={13} /> Booking Date
                  </span>

                  <strong>{formatDate(booking.createdAt)}</strong>
                </div>

                <div className="bd-info-item">
                  <span>
                    <Clock size={13} /> Booking Time
                  </span>

                  <strong>{formatTime(booking.createdAt)}</strong>
                </div>
              </div>

              <div style={{ marginTop: 22 }}>
                <div className="bd-info-item">
                  <span>
                    <FileText size={13} /> Problem Description
                  </span>
                </div>

                <p className="bd-description">
                  {booking.description || "No description provided."}
                </p>
              </div>
            </div>

            {/* ADDRESSES */}

            <div className="bd-card">
              <div className="bd-card-title">
                <MapPin size={20} />
                Location Information
              </div>

              <div style={{ display: "grid", gap: 14 }}>
                <AddressCard
                  title="Customer Service Location"
                  address={booking.userAddress}
                />

                <AddressCard
                  title="Mechanic / Shop Address"
                  address={booking.mechanicAddress}
                />
              </div>
            </div>
          </div>

          {/* RIGHT SIDE */}

          <div className="bd-side">
            {/* PRICE */}

            <div className="bd-card">
              <div className="bd-card-title">
                <IndianRupee size={20} />
                Booking Price
              </div>

              <div className="bd-offer">
                <span>Customer Offered Price</span>

                <strong>₹{booking.userOffer ?? 0}</strong>
              </div>

              {/* PENDING BOOKING */}

              {isPending && (
                <>
                  <div
                    style={{
                      background: "#ecfdf5",
                      border: "1px solid #bbf7d0",
                      borderRadius: 11,
                      padding: 14,
                      marginBottom: 18,
                    }}
                  >
                    <p
                      style={{
                        color: "#166534",
                        fontSize: 13,
                        lineHeight: 1.6,
                      }}
                    >
                      If you agree with the customer's offered price,
                      accept it directly. No further price approval
                      will be required from the customer.
                    </p>
                  </div>

                  {/* DIRECT ACCEPT CUSTOMER OFFER */}

                  <button
                    className="bd-action-btn bd-direct-accept"
                    onClick={handleAcceptUserOffer}
                    disabled={actionLoading || offerLoading}
                  >
                    {offerLoading ? (
                      <LoaderCircle
                        className="bd-spinner"
                        size={18}
                      />
                    ) : (
                      <CheckCircle2 size={18} />
                    )}

                    {offerLoading
                      ? "Accepting Offer..."
                      : `Accept Customer Offer ₹${booking.userOffer ?? 0}`}
                  </button>

                  {/* COUNTER OFFER OPTION */}

                  <div
                    style={{
                      textAlign: "center",
                      margin: "20px 0",
                      color: "#9290a2",
                      fontSize: 12,
                    }}
                  >
                    OR SEND YOUR OWN PRICE
                  </div>

                  <div className="bd-info-item">
                    <span>Your Counter Offer (₹)</span>
                  </div>

                  <input
                    type="number"
                    min="1"
                    placeholder="Enter your service price"
                    className="bd-price-input"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    disabled={actionLoading || offerLoading}
                  />

                  <div className="bd-actions">
                    <button
                      className="bd-action-btn bd-accept"
                      onClick={handleAccept}
                      disabled={actionLoading || offerLoading}
                    >
                      {actionLoading ? (
                        <LoaderCircle
                          className="bd-spinner"
                          size={18}
                        />
                      ) : (
                        <IndianRupee size={18} />
                      )}

                      Send Counter Offer
                    </button>

                    <button
                      className="bd-action-btn bd-reject"
                      onClick={() =>
                        dispatch(openRejectBookingPopup(BookingId))
                      }
                      disabled={actionLoading || offerLoading}
                    >
                      <XCircle size={18} />
                      Reject Booking
                    </button>
                  </div>
                </>
              )}

              {/* ACCEPTED BOOKING */}

              {isAccepted && (
                <div className="bd-info-item">
                  <span>Confirmed Service Price</span>

                  <strong>
                    ₹{booking.finalPrice ?? booking.mechanicPrice ?? 0}
                  </strong>

                  {isPriceAccepted && (
                    <p
                      style={{
                        color: "#15803d",
                        fontSize: 12,
                        marginTop: 8,
                      }}
                    >
                      <CheckCircle2
                        size={14}
                        style={{
                          display: "inline",
                          verticalAlign: "middle",
                          marginRight: 5,
                        }}
                      />
                      Final price confirmed
                    </p>
                  )}

                  {!isPriceAccepted && (
                    <p
                      style={{
                        color: "#b45309",
                        fontSize: 12,
                        marginTop: 8,
                      }}
                    >
                      Waiting for customer to accept your counter offer.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* MESSAGE CUSTOMER */}

            <div className="bd-card">
              <div className="bd-card-title">
                <MessageCircle size={20} />
                Customer Communication
              </div>

              <p
                className="bd-muted"
                style={{ marginBottom: 15 }}
              >
                Discuss the service issue and share updates with your customer.
              </p>

              <button
                className="bd-action-btn bd-message"
                onClick={handleMessage}
                disabled={messageLoading}
              >
                {messageLoading ? (
                  <LoaderCircle
                    className="bd-spinner"
                    size={18}
                  />
                ) : (
                  <MessageCircle size={18} />
                )}

                {messageLoading
                  ? "Opening Chat..."
                  : "Message Customer"}
              </button>
            </div>

            {/* STATUS MANAGEMENT */}

            {(isAccepted || isInProgress) && (
              <div className="bd-card">
                <div className="bd-card-title">
                  <RefreshCw size={20} />
                  Update Booking Status
                </div>

                <p
                  className="bd-muted"
                  style={{ marginBottom: 15 }}
                >
                  Update the progress of this service request.
                </p>

                <div className="bd-actions">
                  {/* START SERVICE */}

                  {isAccepted && (
                    <>
                      {!isPriceAccepted && (
                        <div
                          style={{
                            background: "#fffbeb",
                            border: "1px solid #fde68a",
                            borderRadius: 11,
                            padding: 13,
                            marginBottom: 5,
                          }}
                        >
                          <p
                            style={{
                              fontSize: 12,
                              color: "#92400e",
                              lineHeight: 1.6,
                            }}
                          >
                            Customer must accept your counter offer
                            before you can start the service.
                          </p>
                        </div>
                      )}

                      <button
                        className="bd-action-btn bd-status-btn"
                        onClick={() =>
                          handleStatusUpdate("in-progress")
                        }
                        disabled={actionLoading || !isPriceAccepted}
                      >
                        {actionLoading ? (
                          <LoaderCircle
                            className="bd-spinner"
                            size={18}
                          />
                        ) : (
                          <Wrench size={17} />
                        )}

                        Mark In Progress
                      </button>
                    </>
                  )}

                  {/* COMPLETE SERVICE */}

                  {isInProgress && (
                    <button
                      className="bd-action-btn bd-accept"
                      onClick={() =>
                        handleStatusUpdate("completed")
                      }
                      disabled={actionLoading}
                    >
                      {actionLoading ? (
                        <LoaderCircle
                          className="bd-spinner"
                          size={18}
                        />
                      ) : (
                        <CheckCircle2 size={17} />
                      )}

                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* COMPLETED MESSAGE */}

            {isCompleted && (
              <div className="bd-card">
                <div className="bd-card-title">
                  <CheckCircle2 size={20} />
                  Service Completed
                </div>

                <p className="bd-muted">
                  This booking has been marked as completed successfully.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* REJECT POPUP */}

      {isRejectBookingPopupOpen && <RejectPopup />}
    </div>
  );
};
