import UserModel from "../Model/user.js";
import sendEmail from "../../configs/nodemailer.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomInt } from "crypto";
import cloudinary from "../../configs/cloudinary.js";
import { Readable } from "stream";

// ========================================
// OTP CONFIGURATION
// ========================================

const generateOTP = () => {
  return randomInt(100000, 1000000).toString();
};

const OTP_EXPIRY = 5 * 60 * 1000;

// ========================================
// EMAIL TEMPLATE
// ========================================

const otpEmailTemplate = (otp, purpose = "verification") => {
  const isReset = purpose === "reset";

  const config = isReset
    ? {
        badge: "PASSWORD RESET",
        icon: "🔐",
        heading: "Reset your password",
        description:
          "We received a request to reset your FixNear account password. Use the code below to set a new one.",
        preheader: `Your FixNear password reset code is ${otp}. Valid for 5 minutes.`,
        accent: "#ea580c",
        accentSoft: "#fff7ed",
      }
    : {
        badge: "EMAIL VERIFICATION",
        icon: "✉️",
        heading: "Verify your email",
        description:
          "Welcome to FixNear! Use the code below to complete your registration and start finding trusted mechanics near you.",
        preheader: `Your FixNear verification code is ${otp}. Valid for 5 minutes.`,
        accent: "#7045c5",
        accentSoft: "#f5f0ff",
      };

  // Each digit gets its own box
  const otpBoxes = String(otp)
    .split("")
    .map(
      (digit) => `
        <td align="center" style="padding:0 4px;">
          <div style="
            width:44px;
            height:56px;
            line-height:56px;
            background-color:#ffffff;
            border:2px solid #d9c9f7;
            border-radius:12px;
            color:#2a1560;
            font-size:28px;
            font-weight:800;
            font-family:'Courier New',Courier,monospace;
            text-align:center;
          ">${digit}</div>
        </td>`,
    )
    .join("");

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>FixNear - ${config.heading}</title>
</head>

<body style="margin:0;padding:0;background-color:#efeaf9;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">

  <!-- Hidden preheader (inbox preview text) -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#efeaf9;font-size:1px;line-height:1px;">
    ${config.preheader}
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
    style="background-color:#efeaf9;padding:32px 12px;">
    <tr>
      <td align="center">

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
          style="max-width:560px;background-color:#ffffff;border-radius:24px;overflow:hidden;box-shadow:0 20px 50px rgba(33,19,68,0.14);">

          <!-- HEADER -->
          <tr>
            <td align="center" bgcolor="#211344"
              style="padding:40px 24px 70px;background-color:#211344;background-image:linear-gradient(135deg,#211344 0%,#4a2a9a 55%,#7045c5 100%);">

              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="
                    width:56px;height:56px;
                    background-color:rgba(255,255,255,0.14);
                    border:1px solid rgba(255,255,255,0.28);
                    border-radius:16px;
                    font-size:26px;line-height:56px;text-align:center;">
                    🔧
                  </td>
                </tr>
              </table>

              <h1 style="margin:16px 0 0;font-size:32px;font-weight:800;letter-spacing:1px;color:#ffffff;">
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
                  <td align="center" style="
                    width:72px;height:72px;
                    background-color:#ffffff;
                    border:4px solid #ffffff;
                    border-radius:50%;
                    box-shadow:0 10px 26px rgba(33,19,68,0.22);
                    font-size:32px;line-height:72px;text-align:center;">
                    ${config.icon}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- BODY -->
          <tr>
            <td style="padding:22px 32px 8px;">

              <div style="text-align:center;">
                <span style="
                  display:inline-block;
                  padding:6px 14px;
                  background-color:${config.accentSoft};
                  color:${config.accent};
                  border-radius:999px;
                  font-size:11px;
                  font-weight:800;
                  letter-spacing:1.5px;">
                  ${config.badge}
                </span>
              </div>

              <h2 style="margin:18px 0 10px;text-align:center;color:#1b1233;font-size:26px;font-weight:800;line-height:1.25;">
                ${config.heading}
              </h2>

              <p style="margin:0 0 28px;text-align:center;color:#625b70;font-size:15px;line-height:1.7;">
                ${config.description}
              </p>

              <!-- OTP CARD -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
                style="background-color:#f5f0ff;background-image:linear-gradient(180deg,#f8f4ff 0%,#efe6ff 100%);border:1px dashed #b69ae8;border-radius:18px;">
                <tr>
                  <td align="center" style="padding:26px 10px 22px;">

                    <p style="margin:0 0 14px;color:#6b5a8e;font-size:11px;font-weight:800;letter-spacing:2px;">
                      YOUR ONE-TIME CODE
                    </p>

                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>${otpBoxes}</tr>
                    </table>

                    <p style="margin:16px 0 0;color:#71618c;font-size:12.5px;">
                      ⏱️ Expires in <strong style="color:#4a2a9a;">5 minutes</strong>
                    </p>

                  </td>
                </tr>
              </table>

              <p style="margin:24px 0 0;text-align:center;color:#625b70;font-size:13.5px;line-height:1.7;">
                Enter this code on the FixNear page to continue.
              </p>

              <!-- SECURITY NOTICE -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
                style="margin-top:24px;background-color:#fff7ed;border:1px solid #fed7aa;border-left:4px solid #f97316;border-radius:12px;">
                <tr>
                  <td style="padding:14px 16px;">
                    <p style="margin:0;color:#9a3412;font-size:12.5px;line-height:1.7;">
                      <strong>🛡️ Security notice:</strong>
                      Never share this OTP with anyone. The FixNear team will never ask you for it, not even over a call or chat.
                    </p>
                  </td>
                </tr>
              </table>

              <!-- DIVIDER -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 0;">
                <tr>
                  <td style="border-top:1px solid #eee9f6;font-size:0;line-height:0;">&nbsp;</td>
                </tr>
              </table>

              <p style="margin:16px 0 0;text-align:center;color:#8a8296;font-size:12.5px;line-height:1.7;">
                Didn't request this? You can safely ignore this email.<br />
                Your account stays secure.
              </p>

              <p style="margin:22px 0 22px;text-align:center;color:#241a39;font-size:14px;line-height:1.6;">
                Regards,<br />
                <strong style="color:#7045c5;font-size:15px;">Team FixNear</strong>
              </p>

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

// ========================================
// REGISTER
// ========================================

export const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid name",
      });
    }

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    if (!/^\d{10}$/.test(String(phone))) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10 digit phone number",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    let user = await UserModel.findOne({
      email: normalizedEmail,
    });

    if (user && user.isVerified) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    if (user && user.role !== "user") {
      return res.status(409).json({
        success: false,
        message: "This email is already registered",
      });
    }

    const otp = generateOTP();

    const hashedPassword = await bcrypt.hash(password, 12);

    if (user) {
      user.name = name.trim();
      user.phone = String(phone);
      user.password = hashedPassword;
      user.isVerified = false;
      user.otp = otp;
      user.otpExpires = new Date(Date.now() + OTP_EXPIRY);
    } else {
      user = new UserModel({
        name: name.trim(),
        email: normalizedEmail,
        phone: String(phone),
        password: hashedPassword,
        role: "user",
        isVerified: false,
        otp,
        otpExpires: new Date(Date.now() + OTP_EXPIRY),
      });
    }

    await user.save();

    try {
      const emailResult = await sendEmail({
        to: normalizedEmail,
        subject: "FixNear - Email Verification OTP",
        html: otpEmailTemplate(otp, "verification"),
      });

      console.log("Registration OTP sent successfully:", emailResult.id);

      return res.status(201).json({
        success: true,
        message: "Account created successfully. OTP sent to your email.",
        email: normalizedEmail,
      });
    } catch (emailError) {
      console.error("Registration OTP email failed:", emailError.message);

      user.otp = null;
      user.otpExpires = null;

      await user.save();

      return res.status(502).json({
        success: false,
        message:
          "Account created, but OTP could not be sent. Please try Resend OTP.",
      });
    }
  } catch (error) {
    console.error("Register Error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  }
};

// ========================================
// VERIFY REGISTRATION OTP
// ========================================

export const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const user = await UserModel.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Account is already verified",
      });
    }

    if (
      !user.otp ||
      !user.otpExpires ||
      new Date(user.otpExpires).getTime() <= Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP is invalid or expired. Please resend OTP.",
      });
    }

    if (String(otp).trim() !== String(user.otp).trim()) {
      return res.status(400).json({
        success: false,
        message: "Incorrect OTP",
      });
    }

    user.isVerified = true;
    user.otp = null;
    user.otpExpires = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully. You can now log in.",
    });
  } catch (error) {
    console.error("OTP verification error:", error);

    return res.status(500).json({
      success: false,
      message: "OTP verification failed",
    });
  }
};

// ========================================
// RESEND REGISTRATION OTP
// ========================================

export const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid email is required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await UserModel.findOne({
      email: normalizedEmail,
      isVerified: false,
      role: "user",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Unverified account not found",
      });
    }

    const otp = generateOTP();

    user.otp = otp;
    user.otpExpires = new Date(Date.now() + OTP_EXPIRY);

    await user.save();

    try {
      const emailResult = await sendEmail({
        to: normalizedEmail,
        subject: "FixNear - New Email Verification OTP",
        html: otpEmailTemplate(otp, "verification"),
      });

      console.log("Resend OTP email sent:", emailResult.id);

      return res.status(200).json({
        success: true,
        message: "New OTP sent successfully. Please check your email.",
      });
    } catch (emailError) {
      console.error("Resend OTP email failed:", emailError.message);

      user.otp = null;
      user.otpExpires = null;

      await user.save();

      return res.status(502).json({
        success: false,
        message: "Unable to send OTP. Please try again.",
      });
    }
  } catch (error) {
    console.error("Resend OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to resend OTP. Please try again.",
    });
  }
};

// ========================================
// LOGIN
// ========================================

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await UserModel.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing");

      return res.status(500).json({
        success: false,
        message: "Server configuration error",
      });
    }

    const token = jwt.sign(
      {
        userId: user._id.toString(),
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      },
    );

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("token", token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        profilePhoto: user.profilePhoto,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again later.",
    });
  }
};

// ========================================
// FORGOT PASSWORD - SEND OTP
// ========================================

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await UserModel.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "This email is not registered.",
      });
    }

    const otp = generateOTP();

    user.otp = otp;
    user.otpExpires = new Date(Date.now() + OTP_EXPIRY);

    await user.save();

    try {
      const emailResult = await sendEmail({
        to: normalizedEmail,
        subject: "FixNear - Password Reset OTP",
        html: otpEmailTemplate(otp, "reset"),
      });

      console.log("Password reset OTP sent:", emailResult.id);

      return res.status(200).json({
        success: true,
        message: "Password reset OTP sent successfully.",
      });
    } catch (emailError) {
      console.error("Forgot password email failed:", emailError.message);

      user.otp = null;
      user.otpExpires = null;

      await user.save();

      return res.status(502).json({
        success: false,
        message: "Unable to send OTP. Please try again.",
      });
    }
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not process password reset request.",
    });
  }
};

// ========================================
// RESET PASSWORD
// ========================================

export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email, OTP and new password are required",
      });
    }

    if (
      typeof email !== "string" ||
      typeof newPassword !== "string" ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email and password of at least 8 characters.",
      });
    }

    const user = await UserModel.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Email is not registered.",
      });
    }

    if (
      !user.otp ||
      !user.otpExpires ||
      new Date(user.otpExpires).getTime() <= Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP is invalid or expired. Request a new OTP.",
      });
    }

    if (String(otp).trim() !== String(user.otp).trim()) {
      return res.status(400).json({
        success: false,
        message: "Incorrect OTP",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);

    // Successful OTP verification also verifies email
    user.isVerified = true;

    user.otp = null;
    user.otpExpires = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Email verified. Please log in.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      success: false,
      message: "Password reset failed",
    });
  }
};

// ========================================
// LOGOUT
// ========================================

export const logout = (req, res) => {
  const isProduction = process.env.NODE_ENV === "production";

  res.clearCookie("token", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  });

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

// ========================================
// UPLOAD OR UPDATE PROFILE PHOTO
// ========================================

export const updateProfilePhoto = async (req, res) => {
  let newPublicId = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a profile photo",
      });
    }

    const user = await UserModel.findById(req.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "FixNear/profile-photos",
          resource_type: "image",
        },
        (error, uploadResult) => {
          if (error) {
            return reject(error);
          }

          if (!uploadResult) {
            return reject(
              new Error("Cloudinary did not return an upload result"),
            );
          }

          resolve(uploadResult);
        },
      );

      uploadStream.on("error", reject);

      Readable.from(req.file.buffer).pipe(uploadStream);
    });

    newPublicId = result.public_id;

    const oldPublicId = user.profilePhotoPublicId;

    user.profilePhoto = result.secure_url;
    user.profilePhotoPublicId = result.public_id;

    await user.save();

    if (oldPublicId && oldPublicId !== newPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId);
      } catch (deleteError) {
        console.error("Old profile photo deletion failed:", {
          message: deleteError.message,
          http_code: deleteError.http_code,
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Profile photo updated successfully",
      profilePhoto: user.profilePhoto,
    });
  } catch (error) {
    console.error("Profile photo upload error details:", {
      message: error.message,
      http_code: error.http_code,
      name: error.name,
      error: error.error,
      stack: error.stack,
    });

    if (newPublicId) {
      try {
        await cloudinary.uploader.destroy(newPublicId);
      } catch (cleanupError) {
        console.error("New image cleanup failed:", {
          message: cleanupError.message,
          http_code: cleanupError.http_code,
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update profile photo",
    });
  }
};

// ========================================
// DELETE PROFILE PHOTO
// ========================================

export const deleteProfilePhoto = async (req, res) => {
  try {
    const user = await UserModel.findById(req.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.profilePhoto && !user.profilePhotoPublicId) {
      return res.status(400).json({
        success: false,
        message: "No profile photo to delete",
      });
    }

    if (user.profilePhotoPublicId) {
      const result = await cloudinary.uploader.destroy(
        user.profilePhotoPublicId,
        {
          resource_type: "image",
        },
      );

      if (result.result !== "ok" && result.result !== "not found") {
        return res.status(502).json({
          success: false,
          message: "Could not delete profile photo from Cloudinary",
        });
      }
    }

    user.profilePhoto = "";
    user.profilePhotoPublicId = "";

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile photo deleted successfully",
      profilePhoto: "",
    });
  } catch (error) {
    console.error("Profile photo deletion error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete profile photo",
    });
  }
};

// ========================================
// UPDATE PROFILE DETAILS
// ========================================

export const updateProfile = async (req, res) => {
  try {
    const { name, phone, currentPassword, newPassword } = req.body;

    const user = await UserModel.findById(req.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update Name
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty",
        });
      }

      user.name = name.trim();
    }

    // Update Phone
    if (phone !== undefined) {
      if (typeof phone !== "string" || !phone.trim()) {
        return res.status(400).json({
          success: false,
          message: "Phone number cannot be empty",
        });
      }

      user.phone = phone.trim();
    }

    // Update Password
    if (currentPassword || newPassword) {
      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          message: "Current password and new password are required",
        });
      }

      if (typeof newPassword !== "string" || newPassword.length < 8) {
        return res.status(400).json({
          success: false,
          message: "New password must be at least 8 characters",
        });
      }

      const isPasswordValid = await bcrypt.compare(
        currentPassword,
        user.password,
      );

      if (!isPasswordValid) {
        return res.status(400).json({
          success: false,
          message: "Current password is incorrect",
        });
      }

      user.password = await bcrypt.hash(newPassword, 12);
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        profilePhoto: user.profilePhoto || "",
      },
    });
  } catch (error) {
    console.error("Update profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
};
