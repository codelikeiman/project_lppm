import nodemailer from "nodemailer";
import { logger } from "./logger";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendPasswordResetEmail = async (
  to: string,
  name: string,
  token: string,
) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

  try {
    await transporter.sendMail({
      from: `"${process.env.APP_NAME || "PRPM App"}" <${process.env.SMTP_USER}>`,
      to,
      subject: "Reset Password",
      html: `
        <h2>Halo, ${name}</h2>
        <p>Klik link berikut untuk reset password Anda (berlaku 1 jam):</p>
        <a href="${resetUrl}" style="
          display:inline-block;padding:12px 24px;
          background:#4F46E5;color:#fff;
          text-decoration:none;border-radius:6px;
        ">Reset Password</a>
        <p>Jika Anda tidak meminta reset password, abaikan email ini.</p>
        <p style="color:#888;font-size:12px;">Link kadaluarsa dalam 1 jam.</p>
      `,
    });
    logger.info(`Password reset email sent to ${to}`);
  } catch (err) {
    logger.error("Failed to send email", err);
    throw new Error("Failed to send reset email");
  }
};
