import mongoose from "mongoose";

import BookingModel from "../Model/BookingModel.js";
import UserModel from "../../User/Model/user.js";
import UserAddressModel from "../../User/Model/UserAddressModel.js";
import MechanicModel from "../../Mechanic/Model/MechanicModel.js";
import AddressModel from "../../Mechanic/Model/AddressModel.js";
import ReviewModel from "../../Mechanic/Model/ReviewModel.js";

import sendEmail from "../../configs/nodemailer.js";
import ChatModel from "../../Chat/Model/ChatModel.js";

// ======================================
// HELPER: VALIDATE MONGODB ID
// ======================================

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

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
// HELPER: FORMAT DATE
// ======================================

const formatDate = (date) => {
  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
};

// ======================================
// HELPER: ADDRESS SNAPSHOT
// ======================================

const createAddressSnapshot = (address) => ({
  addressLine: address.addressLine,
  landmark: address.landmark || "",
  city: address.city,
  state: address.state,
  pincode: address.pincode,
  location: {
    type: "Point",
    coordinates: [...address.location.coordinates],
  },
});

// ======================================
// HELPER: POPULATE BOOKING
// ======================================

const populateBooking = (query) => {
  return query
    .populate({
      path: "mechanic",
      select: "shopName services experience rating user",
      populate: {
        path: "user",
        select: "name email phone profilePhoto",
      },
    })
    .populate({
      path: "user",
      select: "name email phone profilePhoto",
    });
};

// ======================================
// HELPER: ATTACH REVIEWS TO BOOKINGS
// ======================================

const attachBookingReviews = async (bookings) => {
  if (!bookings.length) {
    return [];
  }

  const bookingIds = bookings.map((booking) => booking._id);

  const reviews = await ReviewModel.find({
    booking: { $in: bookingIds },
  })
    .populate("user", "name profilePhoto")
    .sort({ createdAt: -1 })
    .lean();

  const reviewMap = new Map(
    reviews.map((review) => [review.booking.toString(), review]),
  );

  return bookings.map((booking) => {
    const bookingObject = booking.toObject ? booking.toObject() : booking;

    return {
      ...bookingObject,
      review: reviewMap.get(booking._id.toString()) || null,
    };
  });
};

// ======================================
// EMAIL DESIGN HELPERS
// ======================================

const emailTemplate = ({
  preheader = "",
  icon,
  badge,
  accent,
  accentSoft,
  title,
  subtitle,
  content,
}) => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>FixNear</title>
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
};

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
  <span style="display:inline-block;padding:4px 12px;background-color:${background};color:${color};border-radius:999px;font-size:12px;font-weight:800;">
    ${text}
  </span>
`;

// ======================================
// HELPER: ADDRESS HTML
// ======================================

const addressHTML = (address) => {
  if (!address) return "Address not available";

  return `
    ${escapeHTML(address.addressLine)}
    ${address.landmark ? `<br/>Near ${escapeHTML(address.landmark)}` : ""}
    <br/>
    ${escapeHTML(address.city)}, ${escapeHTML(address.state)}
    <br/>
    PIN: ${escapeHTML(address.pincode)}
  `;
};

const addressBox = (address) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
    style="background-color:#faf8ff;border:1px solid #eee9f6;border-radius:14px;">
    <tr>
      <td style="padding:16px 18px;color:#374151;font-size:13px;line-height:1.8;">
        📍 ${addressHTML(address)}
      </td>
    </tr>
  </table>
`;

// ======================================
// HELPER: SEND USER BOOKING EMAIL
// ======================================

const sendUserBookingEmail = async (booking) => {
  const user = booking.user;
  const mechanic = booking.mechanic;
  const mechanicUser = mechanic?.user;

  if (!user?.email) {
    throw new Error("User email address not found");
  }

  const content = `
    <!-- SUCCESS BANNER -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
      style="background-color:#ecfdf5;border:1px solid #a7f3d0;border-radius:14px;">
      <tr>
        <td style="padding:16px 18px;">
          <p style="margin:0 0 6px;color:#047857;font-size:15px;font-weight:800;">
            ✓ Booking request submitted successfully!
          </p>
          <p style="margin:0;color:#065f46;font-size:13px;line-height:1.7;">
            Your booking request has been sent to the mechanic.
            You will receive an update when the mechanic responds.
          </p>
        </td>
      </tr>
    </table>

    ${sectionTitle("BOOKING DETAILS")}

    ${detailsTable(`
      ${emailRow("Booking ID", escapeHTML(booking._id))}
      ${emailRow("Service", escapeHTML(booking.service))}
      ${emailRow("Problem", escapeHTML(booking.description))}
      ${emailRow("Your Price Offer", formatPrice(booking.userOffer))}
      ${emailRow("Status", statusPill("Pending", "#b45309", "#fffbeb"))}
      ${emailRow("Booking Date", formatDate(booking.createdAt))}
    `)}

    ${sectionTitle("MECHANIC DETAILS")}

    ${detailsTable(`
      ${emailRow("Shop Name", escapeHTML(mechanic?.shopName || "N/A"))}
      ${emailRow("Mechanic Name", escapeHTML(mechanicUser?.name || "N/A"))}
      ${emailRow("Contact", escapeHTML(mechanicUser?.phone || "N/A"))}
      ${emailRow("Email", escapeHTML(mechanicUser?.email || "N/A"))}
    `)}

    ${callout({
      bg: "#f5f0ff",
      border: "#e0d4fa",
      color: "#7045c5",
      title: "What happens next?",
      text: "The mechanic will review your request and may accept or reject it. If accepted, the mechanic will send a price quote. You can then review and accept the quoted price.",
    })}

    <p style="margin:26px 0 22px;text-align:center;color:#8a8296;font-size:13px;line-height:1.7;">
      Thank you for choosing FixNear!
    </p>
  `;

  await sendEmail({
    to: user.email,
    subject: "FixNear - Your Booking Request is Confirmed",
    html: emailTemplate({
      preheader: `Your booking request for ${booking.service} has been sent to the mechanic.`,
      icon: "📋",
      badge: "BOOKING CONFIRMED",
      accent: "#7045c5",
      accentSoft: "#f5f0ff",
      title: `Hello ${escapeHTML(user.name || "Customer")}!`,
      subtitle:
        "Thank you for choosing FixNear. Here is your booking confirmation.",
      content,
    }),
  });
};

// ======================================
// HELPER: SEND MECHANIC BOOKING EMAIL
// ======================================

const sendMechanicBookingEmail = async (booking) => {
  const user = booking.user;
  const mechanicUser = booking.mechanic?.user;

  if (!mechanicUser?.email) {
    throw new Error("Mechanic email address not found");
  }

  const content = `
    <!-- NEW BOOKING BANNER -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
      style="background-color:#fff7ed;border:1px solid #fed7aa;border-radius:14px;">
      <tr>
        <td style="padding:16px 18px;">
          <p style="margin:0 0 6px;color:#c2410c;font-size:15px;font-weight:800;">
            New service booking received!
          </p>
          <p style="margin:0;color:#9a3412;font-size:13px;line-height:1.7;">
            A customer has requested your repair service.
            Please review the details in your FixNear dashboard.
          </p>
        </td>
      </tr>
    </table>

    ${sectionTitle("BOOKING DETAILS")}

    ${detailsTable(`
      ${emailRow("Booking ID", escapeHTML(booking._id))}
      ${emailRow("Service", escapeHTML(booking.service))}
      ${emailRow("Problem", escapeHTML(booking.description))}
      ${emailRow(
        "Customer Offer",
        `<span style="color:#059669;">${formatPrice(booking.userOffer)}</span>`,
      )}
      ${emailRow("Status", statusPill("Pending", "#b45309", "#fffbeb"))}
      ${emailRow("Booking Date", formatDate(booking.createdAt))}
    `)}

    ${sectionTitle("CUSTOMER DETAILS")}

    ${detailsTable(`
      ${emailRow("Customer Name", escapeHTML(user?.name || "N/A"))}
      ${emailRow("Phone", escapeHTML(user?.phone || "N/A"))}
      ${emailRow("Email", escapeHTML(user?.email || "N/A"))}
    `)}

    ${sectionTitle("SERVICE LOCATION")}

    ${addressBox(booking.userAddress)}

    ${callout({
      bg: "#fffbeb",
      border: "#fde68a",
      color: "#b45309",
      title: "⚡ Action required",
      text: "Review the customer's problem and offered price. You can accept the booking with your price quote or reject the request from your FixNear dashboard.",
    })}

    <p style="margin:26px 0 22px;text-align:center;color:#8a8296;font-size:13px;line-height:1.7;">
      Respond quickly to win more customers on FixNear.
    </p>
  `;

  await sendEmail({
    to: mechanicUser.email,
    subject: "FixNear - New Service Booking Received",
    html: emailTemplate({
      preheader: `New booking for ${booking.service}. Customer offer: ${formatPrice(
        booking.userOffer,
      )}.`,
      icon: "🔔",
      badge: "NEW BOOKING",
      accent: "#ea580c",
      accentSoft: "#fff7ed",
      title: `Hello ${escapeHTML(mechanicUser.name || "Mechanic")}!`,
      subtitle: "You have received a new service request on FixNear.",
      content,
    }),
  });
};

// ======================================
// 1. CREATE BOOKING
// ======================================

export const createBooking = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const userId = req.id;

    const { mechanicId, service, description, userOffer, userAddress } =
      req.body;

    // VALIDATION

    if (
      !mechanicId ||
      !service?.trim() ||
      !description?.trim() ||
      userOffer === undefined ||
      userOffer === null ||
      userOffer === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required booking details",
      });
    }

    if (!isValidId(mechanicId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid mechanic ID",
      });
    }

    const offer = Number(userOffer);

    if (!Number.isFinite(offer) || offer < 1) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid price offer",
      });
    }

    if (description.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Description cannot exceed 1000 characters",
      });
    }

    // ADDRESS VALIDATION

    if (
      !userAddress ||
      !userAddress.addressLine?.trim() ||
      !userAddress.city?.trim() ||
      !userAddress.state?.trim() ||
      !userAddress.pincode?.trim() ||
      !Array.isArray(userAddress.location?.coordinates)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide complete address details",
      });
    }

    const coordinates = userAddress.location.coordinates;
    const [longitude, latitude] = coordinates;

    if (
      coordinates.length !== 2 ||
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude) ||
      longitude < -180 ||
      longitude > 180 ||
      latitude < -90 ||
      latitude > 90
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid location coordinates",
      });
    }

    if (
      !["Home", "Office", "Other"].includes(userAddress.addressType || "Home")
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid address type",
      });
    }

    let createdBookingId;
    let createdChatId;

    // DATABASE TRANSACTION

    await session.withTransaction(async () => {
      const user = await UserModel.findById(userId).session(session);

      if (!user) {
        throw new Error("USER_NOT_FOUND");
      }

      const mechanic =
        await MechanicModel.findById(mechanicId).session(session);

      if (!mechanic) {
        throw new Error("MECHANIC_NOT_FOUND");
      }

      if (!mechanic.isApproved) {
        throw new Error("MECHANIC_NOT_APPROVED");
      }

      if (!mechanic.user) {
        throw new Error("MECHANIC_USER_NOT_FOUND");
      }

      const mechanicAddress = await AddressModel.findOne({
        mechanic: mechanic._id,
      }).session(session);

      if (!mechanicAddress) {
        throw new Error("MECHANIC_ADDRESS_NOT_FOUND");
      }

      const [selectedUserAddress] = await UserAddressModel.create(
        [
          {
            user: userId,
            addressType: userAddress.addressType || "Home",
            addressLine: userAddress.addressLine.trim(),
            landmark: userAddress.landmark?.trim() || "",
            city: userAddress.city.trim(),
            state: userAddress.state.trim(),
            pincode: userAddress.pincode.trim(),
            location: {
              type: "Point",
              coordinates: [longitude, latitude],
            },
            isDefault: false,
          },
        ],
        { session },
      );

      const [booking] = await BookingModel.create(
        [
          {
            user: userId,
            mechanic: mechanic._id,
            userAddressId: selectedUserAddress._id,
            userAddress: createAddressSnapshot(selectedUserAddress),
            mechanicAddress: createAddressSnapshot(mechanicAddress),
            service: service.trim(),
            description: description.trim(),
            userOffer: offer,
            status: "pending",
          },
        ],
        { session },
      );

      createdBookingId = booking._id;

      const [chat] = await ChatModel.create(
        [
          {
            booking: booking._id,
            participants: [userId, mechanic.user],
          },
        ],
        { session },
      );

      createdChatId = chat._id;
    });

    // FETCH POPULATED BOOKING

    const populatedBooking = await populateBooking(
      BookingModel.findById(createdBookingId),
    );

    if (!populatedBooking) {
      return res.status(500).json({
        success: false,
        message: "Booking created but details could not be fetched",
      });
    }

    // SEND SUCCESS RESPONSE FIRST

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking: populatedBooking,
      chatId: createdChatId,
      emailStatus: {
        userEmailSent: null,
        mechanicEmailSent: null,
      },
    });

    // EMAIL PROCESSING (NON-BLOCKING)

    Promise.allSettled([
      sendUserBookingEmail(populatedBooking),
      sendMechanicBookingEmail(populatedBooking),
    ])
      .then((emailResults) => {
        emailResults.forEach((result, index) => {
          if (result.status === "rejected") {
            console.error(
              index === 0
                ? "User Booking Email Error:"
                : "Mechanic Booking Email Error:",
              result.reason,
            );
          }
        });
      })
      .catch((error) => {
        console.error("Booking Email Processing Error:", error);
      });
  } catch (error) {
    console.error("Create Booking Error:", error);

    const errors = {
      USER_NOT_FOUND: [404, "User not found"],
      MECHANIC_NOT_FOUND: [404, "Mechanic not found"],
      MECHANIC_NOT_APPROVED: [400, "This mechanic is not approved yet"],
      MECHANIC_ADDRESS_NOT_FOUND: [404, "Mechanic address not found"],
      MECHANIC_USER_NOT_FOUND: [400, "Mechanic user account not found"],
    };

    if (errors[error.message]) {
      const [status, message] = errors[error.message];

      return res.status(status).json({
        success: false,
        message,
      });
    }

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Failed to create booking",
      });
    }
  } finally {
    await session.endSession();
  }
};

// ======================================
// 2. GET USER BOOKING HISTORY WITH REVIEWS
// ======================================

export const getMyBookings = async (req, res) => {
  try {
    const userId = req.id;

    const bookings = await populateBooking(
      BookingModel.find({
        user: userId,
      }).sort({
        createdAt: -1,
      }),
    );

    const bookingsWithReviews = await attachBookingReviews(bookings);

    return res.status(200).json({
      success: true,
      totalBookings: bookingsWithReviews.length,
      bookings: bookingsWithReviews,
    });
  } catch (error) {
    console.error("Get My Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch booking history",
    });
  }
};

// ======================================
// 3. GET PARTICULAR BOOKING DETAILS WITH REVIEW
// ======================================

export const getBookingDetails = async (req, res) => {
  try {
    const userId = req.id;
    const { bookingId } = req.params;

    if (!isValidId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await populateBooking(
      BookingModel.findOne({
        _id: bookingId,
        user: userId,
      }),
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    const bookingsWithReviews = await attachBookingReviews([booking]);

    return res.status(200).json({
      success: true,
      booking: bookingsWithReviews[0],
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
// 4. CANCEL BOOKING
// ======================================

export const cancelBooking = async (req, res) => {
  try {
    const userId = req.id;
    const { bookingId } = req.params;

    if (!isValidId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await BookingModel.findOne({
      _id: bookingId,
      user: userId,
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
        message: "Only pending bookings can be cancelled",
      });
    }

    booking.status = "cancelled";

    // Automatically delete after 24 hours
    booking.deleteAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    console.error("Cancel Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel booking",
    });
  }
};

// ======================================
// 5. ACCEPT MECHANIC'S PRICE
// ======================================

export const acceptMechanicPrice = async (req, res) => {
  try {
    const userId = req.id;
    const { bookingId } = req.params;

    if (!isValidId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await BookingModel.findOne({
      _id: bookingId,
      user: userId,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.status !== "accepted") {
      return res.status(400).json({
        success: false,
        message: "Mechanic must accept the booking first",
      });
    }

    if (booking.mechanicPrice === null || booking.mechanicPrice === undefined) {
      return res.status(400).json({
        success: false,
        message: "Mechanic has not provided a price yet",
      });
    }

    if (booking.finalPrice !== null) {
      return res.status(400).json({
        success: false,
        message: "Final price has already been confirmed",
      });
    }

    booking.finalPrice = booking.mechanicPrice;

    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Mechanic's price accepted successfully",
      booking,
    });
  } catch (error) {
    console.error("Accept Mechanic Price Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to accept mechanic's price",
    });
  }
};
