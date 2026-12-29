import nodemailer from "nodemailer";

// Envoi SMTP (DEC-015 : SMTP réel dès la PHASE 2).
// Configuration via .env : SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER,
// SMTP_PASSWORD, SMTP_FROM_NAME.
const sendEmail = async ({ to, subject, html, attachments }) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: String(process.env.SMTP_SECURE).toLowerCase() === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: `"${process.env.SMTP_FROM_NAME || "DeckLab"}" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
    // Pièces jointes nodemailer : [{ filename, content (Buffer), contentType }]
    attachments,
  });
};

export default sendEmail;
