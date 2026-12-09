import dotenv from "dotenv";

dotenv.config();

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";

const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.BREVO_API_KEY || !process.env.EMAIL_FROM) {
    throw new Error("BREVO_API_KEY or EMAIL_FROM is missing");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(BREVO_URL, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": process.env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: { name: "FixNear", email: process.env.EMAIL_FROM },
        to: [{ email: to }],
        subject,
        htmlContent: html,
      }),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || `Brevo API error (status ${response.status})`,
      );
    }

    console.log("Email sent:", data.messageId);
    return { id: data.messageId, messageId: data.messageId };
  } catch (error) {
    console.error("Send Email Error:", error.message);
    throw error;
  } finally {
    clearTimeout(timeout);
  }
};

export default sendEmail;
