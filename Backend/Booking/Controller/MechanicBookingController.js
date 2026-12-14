import mongoose from "mongoose";
import ChatModel from "../../Chat/Model/ChatModel.js";
import BookingModel from "../Model/BookingModel.js";
import MechanicModel from "../../Mechanic/Model/MechanicModel.js";
import sendEmail from "../../configs/nodemailer.js";

// ======================================
// HELPER: GET LOGGED-IN MECHANIC
// ======================================

const getLoggedInMechanic = async (userId) => {
  return await MechanicModel.findOne({ user: userId });
};

// ======================================
// HELPER: VALIDATE MONGODB ID
// ======================================

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// ======================================
// HELPER: POPULATE BOOKING
// ======================================

const populateBooking = (query) => {
  return query
    .populate({
      path: "user",
      select: "name email phone profilePhoto",
    })
    .populate({
      path: "mechanic",
      select: "shopName services experience rating user",
      populate: {
        path: "user",
        select: "name email phone profilePhoto",
      },
    });
};

// ======================================
// HELPER: ESCAPE HTML
// ======================================

const escapeHTML = (value = "") => {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
};

// ======================================
// HELPER: FORMAT PRICE
// ======================================

const formatPrice = (price) => {
  return `₹${Number(price || 0).toLocaleString("en-IN")}`;
};

// ======================================
// EMAIL DESIGN HELPERS
// ======================================

const emailShell = ({
  preheader = "",
  icon,
  badge,
  accent,
  accentSoft,
  title,
  subtitle,
  content,
}) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>FixNear - ${title}</title>
</head>

<body style="margin:0;padding:0;background-color:#efeaf9;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">

  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#efeaf9;font-size:1px;line-height:1px;">
    ${preheader}
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
    style="background-color:#efeaf9;padding:32px 12px;">
    <tr>
      <td align="center">

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
          style="max-width:600px;background-color:#ffffff;border-radius:24px;overflow:hidden;box-shadow:0 20px 50px rgba(33,19,68,0.14);">

          <!-- HEADER -->
          <tr>
            <td align="center" bgcolor="#211344"
              style="padding:38px 24px 68px;background-color:#211344;background-image:linear-gradient(135deg,#211344 0%,#4a2a9a 55%,#7045c5 100%);">

              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="width:52px;height:52px;background-color:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.28);border-radius:15px;font-size:24px;line-height:52px;text-align:center;">
                    🔧
                  </td>
                </tr>
              </table>

              <h1 style="margin:14px 0 0;font-size:30px;font-weight:800;letter-spacing:1px;color:#ffffff;">
                FixNear
              </h1>

              <p style="margin:8px 0 0;font-size:11px;font-weight:700;letter-spacing:3px;color:#d8c8ff;">
                REPAIR. CONNECT. RELAX.
              </p>
            </td>
          </tr>

          <!-- FLOATING ICON -->
          <tr>
            <td align="center" style="padding:0;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:-36px;">
                <tr>
                  <td align="center" style="width:72px;height:72px;background-color:#ffffff;border:4px solid #ffffff;border-radius:50%;box-shadow:0 10px 26px rgba(33,19,68,0.22);font-size:32px;line-height:72px;text-align:center;">
                    ${icon}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- BODY -->
          <tr>
            <td style="padding:22px 30px 10px;">

              <div style="text-align:center;">
                <span style="display:inline-block;padding:6px 14px;background-color:${accentSoft};color:${accent};border-radius:999px;font-size:11px;font-weight:800;letter-spacing:1.5px;">
                  ${badge}
                </span>
              </div>

              <h2 style="margin:18px 0 8px;text-align:center;color:#1b1233;font-size:25px;font-weight:800;line-height:1.25;">
                ${title}
              </h2>

              <p style="margin:0 0 26px;text-align:center;color:#625b70;font-size:14.5px;line-height:1.7;">
                ${subtitle}
              </p>

              ${content}

            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td align="center" style="padding:22px 20px;background-color:#f6f3fb;border-top:1px solid #eee9f6;">
              <p style="margin:0 0 6px;color:#6b5a8e;font-size:12px;font-weight:700;">
                Trusted mechanics. Right near you.
              </p>
              <p style="margin:0;color:#9a92a8;font-size:11px;line-height:1.6;">
                &copy; ${new Date().getFullYear()} FixNear. All rights reserved.<br />
                This is an automated email, please do not reply.
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;

const sectionTitle = (text) => `
  <p style="margin:24px 0 10px;color:#6b5a8e;font-size:11px;font-weight:800;letter-spacing:2px;">
    ${text}
  </p>
`;

const emailRow = (label, value) => `
  <tr>
    <td style="padding:12px 14px;border-bottom:1px solid #eee9f6;color:#7d7590;font-size:13px;width:40%;vertical-align:top;">
      ${label}
    </td>
    <td style="padding:12px 14px;border-bottom:1px solid #eee9f6;color:#1b1233;font-size:13px;font-weight:700;vertical-align:top;">
      ${value}
    </td>
  </tr>
`;

const detailsTable = (rows) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
    style="background-color:#faf8ff;border:1px solid #eee9f6;border-radius:14px;border-collapse:separate;overflow:hidden;">
    ${rows}
  </table>
`;

const callout = ({ bg, border, color, title, text }) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
    style="margin-top:22px;background-color:${bg};border:1px solid ${border};border-left:4px solid ${color};border-radius:12px;">
    <tr>
      <td style="padding:14px 16px;">
        <p style="margin:0 0 4px;color:${color};font-size:13px;font-weight:800;">
          ${title}
        </p>
        <p style="margin:0;color:#374151;font-size:13px;line-height:1.7;">
          ${text}
        </p>
      </td>
    </tr>
  </table>
`;

const statusPill = (text, color, background) => `
  <span style="display:inline-block;padding:4px 12px;background-color:${background};color:${color};border-radius:999px;font-size:12px;font-weight:800;text-transform:capitalize;">
    ${text}
  </span>
`;

// ======================================
// HELPER: STATUS DETAILS
// ======================================

const getStatusDetails = (status) => {
  const statusDetails = {
    accepted: {
      title: "Booking Accepted!",
      badge: "BOOKING ACCEPTED",
      icon: "✅",
      message:
        "Great news! The mechanic has accepted your booking request and responded to your price offer.",
      color: "#2563eb",
      background: "#eff6ff",
    },

    rejected: {
      title: "Booking Update",
      badge: "BOOKING DECLINED",
      icon: "😕",
      message:
        "The mechanic is unable to accept your booking request at this time.",
      color: "#dc2626",
      background: "#fef2f2",
    },

    "in-progress": {
      title: "Your Service Has Started!",
      badge: "SERVICE IN PROGRESS",
      icon: "🛠️",
      message: "The mechanic has started working on your repair service.",
      color: "#d97706",
      background: "#fffbeb",
    },

    completed: {
      title: "Service Completed!",
      badge: "SERVICE COMPLETED",
      icon: "🎉",
      message:
        "Your mechanic has marked your repair service as completed. Thank you for choosing FixNear!",
      color: "#059669",
      background: "#ecfdf5",
    },
  };

  return statusDetails[status];
};

// ======================================
// HELPER: SEND USER STATUS EMAIL
// ======================================

const sendBookingStatusEmail = async (booking) => {
  try {
    const user = booking.user;
    const mechanic = booking.mechanic;
    const mechanicUser = mechanic?.user;

    if (!user?.email) {
      throw new Error("User email not found");
    }

    const statusInfo = getStatusDetails(booking.status);

    if (!statusInfo) {
      throw new Error("Invalid booking status for email");
    }

    const hasFinalPrice =
      booking.finalPrice !== null && booking.finalPrice !== undefined;

    let priceRows = "";

    // Accepted booking
    if (booking.status === "accepted") {
      priceRows += emailRow("Your Offer", formatPrice(booking.userOffer));

      if (hasFinalPrice) {
        priceRows += emailRow(
          "Accepted Final Price",
          `<span style="color:#059669;">${formatPrice(booking.finalPrice)}</span>`,
        );
      } else {
        priceRows += emailRow(
          "Mechanic's Counter Offer",
          `<span style="color:#2563eb;">${formatPrice(booking.mechanicPrice)}</span>`,
        );
      }
    }

    // Final price for other statuses
    if (hasFinalPrice && booking.status !== "accepted") {
      priceRows += emailRow(
        "Final Price",
        `<span style="color:#059669;">${formatPrice(booking.finalPrice)}</span>`,
      );
    }

    let acceptedMessage = "";

    if (booking.status === "accepted") {
      acceptedMessage = hasFinalPrice
        ? callout({
            bg: "#ecfdf5",
            border: "#a7f3d0",
            color: "#047857",
            title: "Offer accepted",
            text: `The mechanic has accepted your offer. Your final price is <strong>${formatPrice(
              booking.finalPrice,
            )}</strong>.`,
          })
        : callout({
            bg: "#eff6ff",
            border: "#bfdbfe",
            color: "#1d4ed8",
            title: "Counter offer received",
            text: `The mechanic has sent you a counter offer of <strong>${formatPrice(
              booking.mechanicPrice,
            )}</strong>. Please log in to FixNear to review and accept the price.`,
          });
    }

    const content = `
      <!-- STATUS BANNER -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
        style="background-color:${statusInfo.background};border-radius:14px;">
        <tr>
          <td style="padding:16px 18px;">
            <p style="margin:0 0 6px;color:${statusInfo.color};font-size:16px;font-weight:800;">
              ${statusInfo.title}
            </p>
            <p style="margin:0;color:#374151;font-size:13px;line-height:1.7;">
              ${statusInfo.message}
            </p>
          </td>
        </tr>
      </table>

      ${sectionTitle("BOOKING INFORMATION")}

      ${detailsTable(`
        ${emailRow("Booking ID", escapeHTML(booking._id))}
        ${emailRow("Service", escapeHTML(booking.service))}
        ${emailRow("Mechanic", escapeHTML(mechanicUser?.name || "N/A"))}
        ${emailRow("Shop Name", escapeHTML(mechanic?.shopName || "N/A"))}
        ${emailRow(
          "Status",
          statusPill(
            escapeHTML(booking.status),
            statusInfo.color,
            statusInfo.background,
          ),
        )}
        ${priceRows}
      `)}

      ${acceptedMessage}

      <p style="margin:26px 0 22px;text-align:center;color:#8a8296;font-size:13px;line-height:1.7;">
        Thank you for using FixNear. We appreciate your trust!
      </p>
    `;

    const html = emailShell({
      preheader: `${statusInfo.title} Booking ${booking._id} - ${booking.service}`,
      icon: statusInfo.icon,
      badge: statusInfo.badge,
      accent: statusInfo.color,
      accentSoft: statusInfo.background,
      title: `Hello ${escapeHTML(user.name || "Customer")}!`,
      subtitle: "Here is the latest update on your booking.",
      content,
    });

    await sendEmail({
      to: user.email,
      subject: `FixNear - ${statusInfo.title}`,
      html,
    });

    return true;
  } catch (error) {
    console.error("Booking Status Email Error:", error);
    return false;
  }
};

// ======================================
// HELPER: SEND EMAIL AFTER STATUS CHANGE
// ======================================

const notifyUser = async (bookingId) => {
  const booking = await populateBooking(BookingModel.findById(bookingId));

  if (!booking) {
    console.error("Booking not found while sending status email");
    return false;
  }

  return await sendBookingStatusEmail(booking);
};

// ======================================
// HELPER: CREATE OR UPDATE BOOKING CHAT
// ======================================

const ensureBookingChat = async (booking, mechanic) => {
  const userId = booking.user;
  const mechanicUserId = mechanic.user;

  if (!userId || !mechanicUserId) {
    throw new Error("Booking participants not found");
  }

  const chat = await ChatModel.findOneAndUpdate(
    {
      booking: booking._id,
    },
    {
      $setOnInsert: {
        booking: booking._id,
      },
      $addToSet: {
        participants: {
          $each: [userId, mechanicUserId],
        },
      },
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
      runValidators: true,
    },
  );

  if (!chat) {
    throw new Error("Unable to create booking chat");
  }

  return chat;
};

// ======================================
// 1. GET INCOMING BOOKINGS
// ======================================

export const getIncomingBookings = async (req, res) => {
  try {
    const mechanic = await getLoggedInMechanic(req.id);

    if (!mechanic) {
      return res.status(404).json({
        success: false,
        message: "Mechanic profile not found",
      });
    }

    const bookings = await populateBooking(
      BookingModel.find({
        mechanic: mechanic._id,
        status: "pending",
      }).sort({ createdAt: -1 }),
    );

    return res.status(200).json({
      success: true,
      totalBookings: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get Incoming Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch incoming bookings",
    });
  }
};

// ======================================
// 2. GET ALL MECHANIC BOOKINGS
// ======================================

export const getMyBookings = async (req, res) => {
  try {
    const mechanic = await getLoggedInMechanic(req.id);

    if (!mechanic) {
      return res.status(404).json({
        success: false,
        message: "Mechanic profile not found",
      });
    }

    const bookings = await populateBooking(
      BookingModel.find({
        mechanic: mechanic._id,
      }).sort({ createdAt: -1 }),
    );

    return res.status(200).json({
      success: true,
      totalBookings: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get Mechanic Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch bookings",
    });
  }
};

// ======================================
// 3. GET SINGLE BOOKING DETAILS
// ======================================

export const getBookingDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;

    if (!isValidId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const mechanic = await getLoggedInMechanic(req.id);

    if (!mechanic) {
      return res.status(404).json({
        success: false,
        message: "Mechanic profile not found",
      });
    }

    const booking = await populateBooking(
      BookingModel.findOne({
        _id: bookingId,
        mechanic: mechanic._id,
      }),
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    return res.status(200).json({
      success: true,
      booking,
    });
  } catch (error) {
    console.error("Get Booking Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch booking details",
    });
  }
};

// ======================================
// 4. ACCEPT BOOKING + SEND COUNTER OFFER
// ======================================

export const acceptBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { mechanicPrice } = req.body;

    if (!isValidId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const price = Number(mechanicPrice);

    if (
      mechanicPrice === undefined ||
      mechanicPrice === null ||
      mechanicPrice === "" ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid mechanic price",
      });
    }

    const mechanic = await getLoggedInMechanic(req.id);

    if (!mechanic) {
      return res.status(404).json({
        success: false,
        message: "Mechanic profile not found",
      });
    }

    const booking = await BookingModel.findOneAndUpdate(
      {
        _id: bookingId,
        mechanic: mechanic._id,
        status: "pending",
      },
      {
        $set: {
          status: "accepted",
          mechanicPrice: price,
          finalPrice: null,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!booking) {
      return res.status(400).json({
        success: false,
        message: "Booking not found or already processed",
      });
    }

    const chat = await ensureBookingChat(booking, mechanic);

    const emailSent = await notifyUser(booking._id);

    const updatedBooking = await populateBooking(
      BookingModel.findById(booking._id),
    );

    return res.status(200).json({
      success: true,
      message: "Counter offer sent successfully",
      emailSent,
      chatId: chat._id,
      booking: updatedBooking,
    });
  } catch (error) {
    console.error("Accept Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send counter offer",
      error: error.message,
    });
  }
};

// ======================================
// 5. ACCEPT USER'S INITIAL OFFER
// ======================================

export const acceptUserOffer = async (req, res) => {
  try {
    const { bookingId } = req.params;

    if (!isValidId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const mechanic = await getLoggedInMechanic(req.id);

    if (!mechanic) {
      return res.status(404).json({
        success: false,
        message: "Mechanic profile not found",
      });
    }

    // Only pending booking belonging to logged-in mechanic
    const existingBooking = await BookingModel.findOne({
      _id: bookingId,
      mechanic: mechanic._id,
      status: "pending",
    });

    if (!existingBooking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or already processed",
      });
    }

    const userOffer = Number(existingBooking.userOffer);

    if (!Number.isFinite(userOffer) || userOffer <= 0) {
      return res.status(400).json({
        success: false,
        message: "User offer is invalid",
      });
    }

    // Directly accept customer's offer
    const booking = await BookingModel.findOneAndUpdate(
      {
        _id: bookingId,
        mechanic: mechanic._id,
        status: "pending",
      },
      {
        $set: {
          status: "accepted",
          mechanicPrice: userOffer,
          finalPrice: userOffer,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!booking) {
      return res.status(400).json({
        success: false,
        message: "Booking has already been processed",
      });
    }

    const chat = await ensureBookingChat(booking, mechanic);

    const emailSent = await notifyUser(booking._id);

    const updatedBooking = await populateBooking(
      BookingModel.findById(booking._id),
    );

    return res.status(200).json({
      success: true,
      message: "User's offer accepted successfully",
      emailSent,
      chatId: chat._id,
      booking: updatedBooking,
    });
  } catch (error) {
    console.error("Accept User Offer Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to accept user's offer",
      error: error.message,
    });
  }
};

// ======================================
// 6. REJECT BOOKING
// ======================================

export const rejectBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    if (!isValidId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const mechanic = await getLoggedInMechanic(req.id);

    if (!mechanic) {
      return res.status(404).json({
        success: false,
        message: "Mechanic profile not found",
      });
    }

    const booking = await BookingModel.findOne({
      _id: bookingId,
      mechanic: mechanic._id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending bookings can be rejected",
      });
    }

    booking.status = "rejected";

    // Automatically delete after 3 days
    booking.deleteAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking rejected successfully",
      booking,
    });
  } catch (error) {
    console.error("Reject Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to reject booking",
    });
  }
};

// ======================================
// 7. UPDATE BOOKING STATUS
// Accepted -> In Progress -> Completed
// ======================================

export const updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;

    if (!isValidId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const allowedStatuses = ["in-progress", "completed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status",
      });
    }

    const mechanic = await getLoggedInMechanic(req.id);

    if (!mechanic) {
      return res.status(404).json({
        success: false,
        message: "Mechanic profile not found",
      });
    }

    const booking = await BookingModel.findOne({
      _id: bookingId,
      mechanic: mechanic._id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // START SERVICE
    if (status === "in-progress") {
      if (booking.status !== "accepted") {
        return res.status(400).json({
          success: false,
          message: "Only accepted bookings can be started",
        });
      }

      if (booking.finalPrice == null) {
        return res.status(400).json({
          success: false,
          message:
            "Customer must accept your counter offer before starting the service",
        });
      }

      if (booking.mechanicPrice !== booking.finalPrice) {
        return res.status(400).json({
          success: false,
          message: "Final price does not match the mechanic's quoted price",
        });
      }
    }

    // COMPLETE SERVICE
    if (status === "completed") {
      if (booking.status !== "in-progress") {
        return res.status(400).json({
          success: false,
          message: "Only in-progress bookings can be completed",
        });
      }

      if (booking.finalPrice == null) {
        return res.status(400).json({
          success: false,
          message: "Final price is not confirmed",
        });
      }
    }

    booking.status = status;

    // COMPLETED BOOKING DELETE AFTER 30 DAYS
    if (status === "completed") {
      const completedDate = new Date();

      booking.completedAt = completedDate;

      booking.deleteAt = new Date(
        completedDate.getTime() + 30 * 24 * 60 * 60 * 1000,
      );
    }

    await booking.save();

    // SEND EMAIL
    let emailSent = false;

    try {
      emailSent = await notifyUser(booking._id);
    } catch (emailError) {
      console.error("Booking Status Email Error:", emailError);
    }

    // FETCH UPDATED BOOKING
    const updatedBooking = await populateBooking(
      BookingModel.findById(booking._id),
    );

    return res.status(200).json({
      success: true,
      message:
        status === "completed"
          ? "Service completed successfully!"
          : "Service started successfully!",
      emailSent,
      booking: updatedBooking,
    });
  } catch (error) {
    console.error("Update Booking Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update booking status",
    });
  }
};
