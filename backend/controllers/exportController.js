// controllers/exportController.js — exports CSV admin (IDEA-046) :
// utilisateurs, abonnés newsletter, paiements. BOM UTF-8 (Excel), champs
// échappés, séparateur point-virgule (conventions FR).
// DEC-082 : exports STREAMÉS via curseur Mongoose — la mémoire reste plate
// quelle que soit la taille des collections (plus de .find() intégral en RAM).
import asyncHandler from "../middleware/asyncHandler.js";
import User from "../models/UserModel.js";
import NewsletterSubscriber from "../models/NewsletterSubscriberModel.js";
import Payment from "../models/PaymentModel.js";

// Audit 2026-12-30 (faille #15) : neutralise l'injection de formules tableur
// — un pseudo « =HYPERLINK(...) » s'exécutait dans l'Excel de l'admin.
const csvCell = (value) => {
  let s = String(value ?? "").replace(/"/g, '""');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s}"`;
};

const csvLine = (row) => row.map(csvCell).join(";") + "\r\n";

// Streame un CSV ligne à ligne depuis un curseur Mongoose.
const streamCsv = async (res, filename, headers, cursor, toRow) => {
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.write("﻿" + csvLine(headers));
  for await (const doc of cursor) {
    res.write(csvLine(toRow(doc)));
  }
  res.end();
};

// @desc    Export CSV des utilisateurs
// @route   GET /api/admin/export/users.csv
// @access  Admin
const exportUsers = asyncHandler(async (req, res) => {
  const cursor = User.find()
    .select("name email role isActive isEmailVerified subscription createdAt gamify.xp")
    .sort({ createdAt: 1 })
    .lean()
    .cursor();
  await streamCsv(
    res,
    `decklab-utilisateurs-${new Date().toISOString().slice(0, 10)}.csv`,
    ["Nom", "E-mail", "Rôle", "Actif", "E-mail vérifié", "Offre", "Statut abo", "Fin abo", "XP", "Inscrit le"],
    cursor,
    (u) => [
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
    ]
  );
});

// @desc    Export CSV des abonnés newsletter
// @route   GET /api/admin/export/subscribers.csv
// @access  Admin
const exportSubscribers = asyncHandler(async (req, res) => {
  const cursor = NewsletterSubscriber.find()
    .select("email locale source createdAt")
    .sort({ createdAt: 1 })
    .lean()
    .cursor();
  await streamCsv(
    res,
    `decklab-abonnes-newsletter-${new Date().toISOString().slice(0, 10)}.csv`,
    ["E-mail", "Langue", "Source", "Inscrit le"],
    cursor,
    (s) => [
      s.email,
      s.locale,
      s.source || "",
      new Date(s.createdAt).toISOString().slice(0, 10),
    ]
  );
});

// @desc    Export CSV des paiements
// @route   GET /api/admin/export/payments.csv
// @access  Admin
const exportPayments = asyncHandler(async (req, res) => {
  const cursor = Payment.find()
    .populate("user", "email")
    .sort({ createdAt: 1 })
    .lean()
    .cursor();
  await streamCsv(
    res,
    `decklab-paiements-${new Date().toISOString().slice(0, 10)}.csv`,
    ["Référence", "Facture", "Client", "Type", "Offre", "Prix EUR", "Montant XPF", "Promo", "Statut", "Sandbox", "Date"],
    cursor,
    (p) => [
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
    ]
  );
});

export { exportUsers, exportSubscribers, exportPayments };
