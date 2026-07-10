const nodemailer = require("nodemailer");
require("dotenv").config();

const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const fromEmail = process.env.SMTP_FROM || process.env.SMTP_USER;

const isConfigured = Boolean(smtpHost && smtpUser && smtpPass && fromEmail);

const transporter = isConfigured
  ? nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    })
  : null;

async function sendMail({ to, subject, text, html }) {
  if (!transporter) {
    throw new Error(
      "SMTP is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and SMTP_FROM in .env.",
    );
  }

  const info = await transporter.sendMail({
    from: fromEmail,
    to,
    subject,
    text,
    html,
  });

  return info;
}

module.exports = {
  sendMail,
  isConfigured,
};
