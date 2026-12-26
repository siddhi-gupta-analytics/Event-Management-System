// Email bhejne ka helper.
// Agar .env me SMTP_USER + SMTP_PASS (Gmail App Password) aur nodemailer installed hai -> real email jayegi.
// Nahi to "demo mode": email ka content terminal (console) me print hoga, server crash nahi hoga.

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return null;

  try {
    const nodemailer = require("nodemailer");
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });
    return transporter;
  } catch (error) {
    console.log("nodemailer not installed -> demo mode (run: npm install nodemailer)");
    return null;
  }
};

const sendMail = async ({ to, subject, text }) => {
  const mailer = getTransporter();

  if (!mailer) {
    console.log("\n========== EMAIL (DEMO MODE) ==========");
    console.log("To:", to);
    console.log("Subject:", subject);
    console.log(text);
    console.log("=======================================\n");
    return { sent: false, demo: true };
  }

  try {
    await mailer.sendMail({
      from: `"Eventoria" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text
    });
    return { sent: true, demo: false };
  } catch (error) {
    console.log("Email send failed:", error.message);
    console.log("OTP/Message (fallback):", text);
    return { sent: false, demo: false };
  }
};

module.exports = sendMail;
