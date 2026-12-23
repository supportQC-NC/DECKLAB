// controllers/exportController.js — exports CSV admin (IDEA-046) :
// utilisateurs, abonnés newsletter, paiements. BOM UTF-8 (Excel), champs
// échappés, séparateur point-virgule (conventions FR).
import asyncHandler from "../middleware/asyncHandler.js";
import User from "../models/UserModel.js";
import NewsletterSubscriber from "../models/NewsletterSubscriberModel.js";
import Payment from "../models/PaymentModel.js";

const csvCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

const sendCsv = (res, filename, headers, rows) => {
  const body =
    "﻿" +
    [headers, ...rows].map((row) => row.map(csvCell).join(";")).join("\r\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send(body);
};

// @desc    Export CSV des utilisateurs
// @route   GET /api/admin/export/users.csv
// @access  Admin
const exportUsers = asyncHandler(async (req, res) => {
  const users = await User.find()
    .select("name email role isActive isEmailVerified subscription createdAt gamify.xp")
    .sort({ createdAt: 1 })
    .lean();
  sendCsv(
    res,
    `decklab-utilisateurs-${new Date().toISOString().slice(0, 10)}.csv`,
    ["Nom", "E-mail", "Rôle", "Actif", "E-mail vérifié", "Offre", "Statut abo", "Fin abo", "XP", "Inscrit le"],
    users.map((u) => [
      u.name,
      u.email,
      u.role,
      u.isActive === false ? "non" : "oui",
      u.isEmailVerified ? "oui" : "non",
      u.subscription?.plan || "",
      u.subscription?.status || "none",
      u.subscription?.until ? new Date(u.subscription.until).toISOString().slice(0, 10) : "",
      u.gamify?.xp ?? 0,
      new Date(u.createdAt).toISOString().slice(0, 10),
    ])
  );
});

// @desc    Export CSV des abonnés newsletter
// @route   GET /api/admin/export/subscribers.csv
// @access  Admin
const exportSubscribers = asyncHandler(async (req, res) => {
  const subscribers = await NewsletterSubscriber.find()
    .select("email locale source createdAt")
    .sort({ createdAt: 1 })
    .lean();
  sendCsv(
    res,
    `decklab-abonnes-newsletter-${new Date().toISOString().slice(0, 10)}.csv`,
    ["E-mail", "Langue", "Source", "Inscrit le"],
    subscribers.map((s) => [
      s.email,
      s.locale,
      s.source || "",
      new Date(s.createdAt).toISOString().slice(0, 10),
    ])
  );
});

// @desc    Export CSV des paiements
// @route   GET /api/admin/export/payments.csv
// @access  Admin
const exportPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find()
    .populate("user", "email")
    .sort({ createdAt: 1 })
    .lean();
  sendCsv(
    res,
    `decklab-paiements-${new Date().toISOString().slice(0, 10)}.csv`,
    ["Référence", "Facture", "Client", "Type", "Offre", "Prix EUR", "Montant XPF", "Promo", "Statut", "Sandbox", "Date"],
    payments.map((p) => [
      p.reference,
      p.invoiceNumber || "",
      p.user?.email || "(compte supprimé)",
      p.type,
      p.plan,
      p.priceEur,
      p.amountXpf,
      p.promoCode || "",
      p.status,
      p.sandbox ? "oui" : "non",
      new Date(p.createdAt).toISOString().slice(0, 10),
    ])
  );
});

export { exportUsers, exportSubscribers, exportPayments };
