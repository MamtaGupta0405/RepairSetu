import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const EMAIL_USER = process.env.EMAIL_USER?.trim();
const EMAIL_PASS = process.env.EMAIL_PASS?.replace(/\s/g, "");

if (!EMAIL_USER || !EMAIL_PASS) {
  console.error("EMAIL_USER or EMAIL_PASS is missing.");
}

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,

  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS,
  },

  connectionTimeout: 20000,
  greetingTimeout: 20000,
  socketTimeout: 30000,
});

// Check SMTP connection
transporter
  .verify()
  .then(() => {
    console.log("Gmail SMTP connection successful.");
  })
  .catch((error) => {
    console.error("Gmail SMTP connection failed:", {
      message: error.message,
      code: error.code,
      command: error.command,
    });
  });

const sendEmail = async ({ to, subject, html }) => {
  try {
    if (!EMAIL_USER || !EMAIL_PASS) {
      throw new Error("Email credentials are missing.");
    }

    const info = await transporter.sendMail({
      from: {
        name: "FixNear",
        address: EMAIL_USER,
      },
      to,
      subject,
      html,
    });

    if (!info.accepted || info.accepted.length === 0) {
      throw new Error("Email was not accepted.");
    }

    console.log("Email sent successfully:", info.messageId);

    return info;
  } catch (error) {
    console.error("Email sending failed:", {
      message: error.message,
      code: error.code,
      command: error.command,
      response: error.response,
    });

    throw error;
  }
};

export default sendEmail;
