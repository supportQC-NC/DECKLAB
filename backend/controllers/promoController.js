// controllers/promoController.js — Promo Studio (IDEA-056, DEC-081).
// Copilote IA marketing & communication des DJ-producteurs : outreach
// labels/médias (préparation + envoi via le SMTP PERSONNEL du DJ), plans de
// com réseaux, suivi des followers (historique + prédictions de tendance).
// Accès : DJ Pro + admin/superadmin uniquement.
import nodemailer from "nodemailer";
import asyncHandler from "../middleware/asyncHandler.js";
import PromoTarget, { PROMO_TARGET_TYPES } from "../models/PromoTargetModel.js";
import PromoCampaign, { PROMO_ITEM_STATUSES } from "../models/PromoCampaignModel.js";
import PromoPlan from "../models/PromoPlanModel.js";
import PromoTemplate from "../models/PromoTemplateModel.js";
import SocialAccount, { SOCIAL_PLATFORMS } from "../models/SocialAccountModel.js";
import SocialSnapshot from "../models/SocialSnapshotModel.js";
import User from "../models/UserModel.js";
import Setting from "../models/SettingModel.js";
import { generatePitch, generatePlan } from "../services/promoAiService.js";
import { runPromoSweep } from "../services/promoReminderService.js";
import { spendCredits, refundCredits } from "../services/creditService.js";
import { encryptSecret, decryptSecret } from "../utils/cryptoVault.js";
import { buildOneSheetPdf, oneSheetLabels } from "../utils/pdfOneSheet.js";
import logAdminAction from "../services/adminLogService.js";

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Accès Promo Studio (DEC-081) : DJ Pro actif, ou admin/superadmin.
export const requirePromo = (req, res, next) => {
  const user = req.user;
  const ok =
    ["admin", "superadmin"].includes(user.role) ||
    (user.subscription?.status === "active" && user.subscription?.plan === "dj_pro");
  if (ok) return next();
  res.status(403);
  throw new Error("Promo Studio est réservé à l'offre DJ Pro.");
};

const TARGET_FIELDS = "name type styles country website contactEmail submitUrl notes";

// ===== Annuaire des cibles (lecture abonnés) =====

// GET /api/promo/targets?type=&style=&q= — annuaire GLOBAL + cibles PRIVÉES
// de l'utilisateur (jamais celles des autres).
export const getTargets = asyncHandler(async (req, res) => {
  const filter = {
    isActive: true,
    $and: [{ $or: [{ owner: null }, { owner: req.user._id }] }],
  };
  if (PROMO_TARGET_TYPES.includes(req.query.type)) filter.type = req.query.type;
  if (req.query.style) filter.styles = new RegExp(escapeRegex(req.query.style), "i");
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 60)), "i");
    filter.$and.push({ $or: [{ name: rx }, { country: rx }] });
  }
  const targets = await PromoTarget.find(filter)
    .select(`${TARGET_FIELDS} owner`)
    .sort({ type: 1, name: 1 })
    .limit(400)
    .lean();
  res.json(
    targets.map(({ owner, ...rest }) => ({
      ...rest,
      isMine: String(owner || "") === String(req.user._id),
    }))
  );
});

// ===== Cibles personnelles (privées — visibles par le DJ et l'admin) =====

const applyUserTargetBody = (target, body) => {
  for (const field of ["name", "country", "website", "contactEmail", "submitUrl", "notes"]) {
    if (body[field] !== undefined) target[field] = String(body[field]).trim();
  }
  if (body.type !== undefined && PROMO_TARGET_TYPES.includes(body.type)) target.type = body.type;
  if (body.styles !== undefined) {
    target.styles = String(body.styles)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);
  }
};

// POST /api/promo/targets — créer une cible PRIVÉE.
export const createMyTarget = asyncHandler(async (req, res) => {
  const count = await PromoTarget.countDocuments({ owner: req.user._id });
  if (count >= 200) {
    res.status(400);
    throw new Error("Maximum 200 cibles personnelles");
  }
  const target = new PromoTarget({ owner: req.user._id, addedBy: req.user._id });
  applyUserTargetBody(target, req.body);
  await target.save();
  res.status(201).json({ ...target.toObject(), isMine: true });
});

// PUT /api/promo/targets/:id — modifier UNE DE SES cibles.
export const updateMyTarget = asyncHandler(async (req, res) => {
  const target = await PromoTarget.findOne({ _id: req.params.id, owner: req.user._id });
  if (!target) {
    res.status(404);
    throw new Error("Cible personnelle introuvable");
  }
  applyUserTargetBody(target, req.body);
  await target.save();
  res.json({ ...target.toObject(), isMine: true });
});

// DELETE /api/promo/targets/:id — supprimer UNE DE SES cibles.
export const deleteMyTarget = asyncHandler(async (req, res) => {
  const deleted = await PromoTarget.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!deleted) {
    res.status(404);
    throw new Error("Cible personnelle introuvable");
  }
  res.json({ message: "Cible supprimée" });
});

// POST /api/promo/targets/import — import en lot de cibles PRIVÉES
// (CSV collé côté client : nom;type;email;site;pays;notes). Max 50 par appel,
// dédoublonné par nom (dans MES cibles), plafond global 200 respecté.
export const importMyTargets = asyncHandler(async (req, res) => {
  const rows = (Array.isArray(req.body.rows) ? req.body.rows : []).slice(0, 50);
  if (!rows.length) {
    res.status(400);
    throw new Error("Aucune ligne valide");
  }
  const existing = await PromoTarget.find({ owner: req.user._id }).select("name").lean();
  const existingNames = new Set(existing.map((t) => t.name.toLowerCase()));
  let room = Math.max(0, 200 - existing.length);
  let created = 0;
  let skipped = 0;
  for (const row of rows) {
    const name = String(row.name || "").trim();
    if (!name || existingNames.has(name.toLowerCase()) || room <= 0) {
      skipped += 1;
      continue;
    }
    const target = new PromoTarget({ owner: req.user._id, addedBy: req.user._id });
    applyUserTargetBody(target, row);
    try {
      await target.save();
      existingNames.add(name.toLowerCase());
      room -= 1;
      created += 1;
    } catch {
      skipped += 1; // ligne invalide (URL malformée…) : on continue
    }
  }
  res.status(201).json({
    message: `${created} cible(s) importées${skipped ? `, ${skipped} ignorée(s) (doublon/invalide/plafond)` : ""}.`,
    created,
    skipped,
  });
});

// GET /api/promo/onesheet.pdf — plaquette de booking PDF (one-sheet).
export const downloadOneSheet = asyncHandler(async (req, res) => {
  const lang = req.query.lang === "en" ? "en" : "fr";
  const epkUrl = `${process.env.CLIENT_URL || "http://localhost:3000"}/epk/${req.user._id}`;
  const pdf = buildOneSheetPdf({ user: req.user, epkUrl, labels: oneSheetLabels(lang) });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="decklab-onesheet-${lang}.pdf"`
  );
  res.send(pdf);
});

// ===== Modèles de pitch réutilisables =====

// GET /api/promo/templates
export const getTemplates = asyncHandler(async (req, res) => {
  const templates = await PromoTemplate.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();
  res.json(templates);
});

// POST /api/promo/templates — sauver un pitch comme modèle.
export const createTemplate = asyncHandler(async (req, res) => {
  const count = await PromoTemplate.countDocuments({ user: req.user._id });
  if (count >= 20) {
    res.status(400);
    throw new Error("Maximum 20 modèles — supprimez-en un d'abord");
  }
  const template = await PromoTemplate.create({
    user: req.user._id,
    name: String(req.body.name || "").trim().slice(0, 80),
    subject: String(req.body.subject || "").slice(0, 200),
    body: String(req.body.body || "").slice(0, 6000),
    followUp: String(req.body.followUp || "").slice(0, 3000),
  });
  res.status(201).json(template);
});

// DELETE /api/promo/templates/:id
export const deleteTemplate = asyncHandler(async (req, res) => {
  await PromoTemplate.deleteOne({ _id: req.params.id, user: req.user._id });
  res.json({ message: "Modèle supprimé" });
});

// ===== Campagnes d'outreach (mini-CRM) =====

const findOwnCampaign = async (req) => {
  const campaign = await PromoCampaign.findOne({ _id: req.params.id, user: req.user._id });
  if (!campaign) {
    const err = new Error("Campagne introuvable");
    err.statusCode = 404;
    throw err;
  }
  return campaign;
};

// GET /api/promo/campaigns — + carte anti-doublon : dernier envoi par cible
// TOUTES campagnes confondues (éviter de re-solliciter trop tôt).
export const getCampaigns = asyncHandler(async (req, res) => {
  const [campaigns, sentItems] = await Promise.all([
    PromoCampaign.find({ user: req.user._id, isArchived: { $ne: true } })
      .populate("items.target", TARGET_FIELDS)
      .sort({ updatedAt: -1 })
      .limit(30)
      .lean(),
    PromoCampaign.aggregate([
      { $match: { user: req.user._id } },
      { $unwind: "$items" },
      { $match: { "items.sentAt": { $ne: null } } },
      { $group: { _id: "$items.target", lastSentAt: { $max: "$items.sentAt" } } },
    ]),
  ]);
  res.json({
    campaigns,
    lastContactByTarget: Object.fromEntries(
      sentItems.map((s) => [String(s._id), s.lastSentAt])
    ),
  });
});

// GET /api/promo/stats — chiffres RÉELS de l'outreach de l'utilisateur.
export const getPromoStats = asyncHandler(async (req, res) => {
  const rows = await PromoCampaign.aggregate([
    { $match: { user: req.user._id } },
    { $unwind: "$items" },
    {
      $group: {
        _id: { status: "$items.status", goal: "$goal" },
        n: { $sum: 1 },
      },
    },
  ]);
  const byStatus = {};
  const byGoal = {};
  rows.forEach(({ _id, n }) => {
    byStatus[_id.status] = (byStatus[_id.status] || 0) + n;
    byGoal[_id.goal || "release"] = (byGoal[_id.goal || "release"] || 0) + n;
  });
  const sent = (byStatus.sent || 0) + (byStatus.replied || 0) + (byStatus.rejected || 0) + (byStatus.signed || 0);
  const replies = (byStatus.replied || 0) + (byStatus.signed || 0) + (byStatus.rejected || 0);

  // Taux de réponse PAR TYPE de cible : où votre pitch marche le mieux.
  const typeRows = await PromoCampaign.aggregate([
    { $match: { user: req.user._id } },
    { $unwind: "$items" },
    { $match: { "items.status": { $ne: "todo" } } },
    { $lookup: { from: "promotargets", localField: "items.target", foreignField: "_id", as: "target" } },
    { $unwind: "$target" },
    { $group: { _id: { type: "$target.type", status: "$items.status" }, n: { $sum: 1 } } },
  ]);
  const byType = {};
  typeRows.forEach(({ _id, n }) => {
    const bucket = (byType[_id.type] = byType[_id.type] || { sent: 0, replies: 0 });
    bucket.sent += n;
    if (["replied", "signed", "rejected"].includes(_id.status)) bucket.replies += n;
  });
  Object.values(byType).forEach((bucket) => {
    bucket.rate = bucket.sent > 0 ? Math.round((bucket.replies / bucket.sent) * 100) : null;
  });

  res.json({
    byStatus,
    byGoal,
    byType,
    sent,
    replies,
    signed: byStatus.signed || 0,
    responseRate: sent > 0 ? Math.round((replies / sent) * 100) : null,
  });
});

// POST /api/promo/campaigns
export const createCampaign = asyncHandler(async (req, res) => {
  const { name, release, goal } = req.body;
  const campaign = await PromoCampaign.create({
    user: req.user._id,
    name: String(name || "").trim(),
    goal: ["release", "booking", "press", "playlist"].includes(goal) ? goal : "release",
    release: {
      title: String(release?.title || "").trim(),
      type: ["single", "ep", "album", "mix", "remix", "autre"].includes(release?.type)
        ? release.type
        : "single",
      date: release?.date ? new Date(release.date) : undefined,
      links: String(release?.links || "").trim(),
      description: String(release?.description || "").trim(),
    },
  });
  res.status(201).json(campaign);
});

// PUT /api/promo/campaigns/:id — nom, sortie, archivage.
export const updateCampaign = asyncHandler(async (req, res) => {
  const campaign = await findOwnCampaign(req);
  if (req.body.name !== undefined) campaign.name = String(req.body.name).trim();
  if (req.body.isArchived !== undefined) campaign.isArchived = Boolean(req.body.isArchived);
  if (req.body.release) {
    const r = req.body.release;
    if (r.title !== undefined) campaign.release.title = String(r.title).trim();
    if (r.type !== undefined && ["single", "ep", "album", "mix", "remix", "autre"].includes(r.type))
      campaign.release.type = r.type;
    if (r.date !== undefined) campaign.release.date = r.date ? new Date(r.date) : undefined;
    if (r.links !== undefined) campaign.release.links = String(r.links).trim();
    if (r.description !== undefined) campaign.release.description = String(r.description).trim();
  }
  await campaign.save();
  res.json(campaign);
});

// POST /api/promo/campaigns/:id/items — ajouter des cibles.
export const addCampaignItems = asyncHandler(async (req, res) => {
  const campaign = await findOwnCampaign(req);
  const ids = Array.isArray(req.body.targetIds) ? req.body.targetIds.slice(0, 50) : [];
  const targets = await PromoTarget.find({ _id: { $in: ids }, isActive: true })
    .select("_id")
    .lean();
  const existing = new Set(campaign.items.map((item) => String(item.target)));
  targets.forEach((target) => {
    if (!existing.has(String(target._id))) campaign.items.push({ target: target._id });
  });
  await campaign.save();
  await campaign.populate("items.target", TARGET_FIELDS);
  res.json(campaign);
});

// PUT /api/promo/campaigns/:id/items/:itemId — statut / note.
export const updateCampaignItem = asyncHandler(async (req, res) => {
  const campaign = await findOwnCampaign(req);
  const item = campaign.items.id(req.params.itemId);
  if (!item) {
    res.status(404);
    throw new Error("Cible introuvable dans la campagne");
  }
  const STATUS_LABELS = { todo: "À contacter", sent: "Envoyé", replied: "Répondu", rejected: "Refusé", signed: "Signé" };
  if (req.body.status !== undefined && PROMO_ITEM_STATUSES.includes(req.body.status)) {
    if (item.status !== req.body.status) {
      item.log.push({ text: `Statut : ${STATUS_LABELS[item.status]} → ${STATUS_LABELS[req.body.status]}` });
    }
    item.status = req.body.status;
  }
  if (req.body.note !== undefined) item.note = String(req.body.note).trim().slice(0, 500);
  // Note horodatée ajoutée à l'historique de la relation (cap 50 entrées).
  if (req.body.addLog && String(req.body.addLog).trim()) {
    item.log.push({ text: String(req.body.addLog).trim().slice(0, 300) });
    if (item.log.length > 50) item.log = item.log.slice(-50);
  }
  // Édition du pitch avant envoi : l'IA prépare, le DJ garde la main.
  // Accepte aussi un pitch SANS génération préalable (modèle appliqué).
  if (req.body.pitch) {
    if (!item.pitch) item.pitch = { language: "fr", generatedAt: new Date() };
    if (req.body.pitch.subject !== undefined)
      item.pitch.subject = String(req.body.pitch.subject).slice(0, 200);
    if (req.body.pitch.body !== undefined)
      item.pitch.body = String(req.body.pitch.body).slice(0, 6000);
    if (req.body.pitch.followUp !== undefined)
      item.pitch.followUp = String(req.body.pitch.followUp).slice(0, 3000);
  }
  if (req.body.remove === true) item.deleteOne();
  await campaign.save();
  await campaign.populate("items.target", TARGET_FIELDS);
  res.json(campaign);
});

// POST /api/promo/campaigns/:id/items/:itemId/generate — pitch IA (crédits).
export const generateItemPitch = asyncHandler(async (req, res) => {
  const campaign = await findOwnCampaign(req);
  const item = campaign.items.id(req.params.itemId);
  if (!item) {
    res.status(404);
    throw new Error("Cible introuvable dans la campagne");
  }
  const target = await PromoTarget.findById(item.target).lean();
  if (!target) {
    res.status(404);
    throw new Error("Cette cible n'existe plus dans l'annuaire");
  }
  // Langue : explicite (fr/en) ou AUTO — français si la cible est dans un
  // pays francophone, anglais sinon (DEC-081, itération 3).
  const FRANCophone = /france|belgi|suisse|switzerland|qu[ée]bec|canada|luxembourg|monaco|cal[ée]donie|polyn[ée]sie|maroc|alg[ée]rie|tunisie|s[ée]n[ée]gal|ivoire/i;
  const language = ["fr", "en"].includes(req.body.language)
    ? req.body.language
    : FRANCophone.test(target.country || "")
      ? "fr"
      : "en";

  // Plaquette booking : le pitch embarque le lien du press kit public (EPK).
  const epkUrl = `${process.env.CLIENT_URL || "http://localhost:3000"}/epk/${req.user._id}`;

  const { cost } = await spendCredits(req.user._id, "promo_pitch");
  try {
    const pitch = await generatePitch({ user: req.user, campaign, target, language, epkUrl });
    item.pitch = {
      subject: String(pitch.subject || "").slice(0, 200),
      subjectAlts: (Array.isArray(pitch.subjectAlternatives) ? pitch.subjectAlternatives : [])
        .slice(0, 2)
        .map((alt) => String(alt).slice(0, 200)),
      body: String(pitch.body || "").slice(0, 6000),
      followUp: String(pitch.followUp || "").slice(0, 3000),
      language,
      generatedAt: new Date(),
    };
    await campaign.save();
    await campaign.populate("items.target", TARGET_FIELDS);
    res.json(campaign);
  } catch (error) {
    await refundCredits(req.user._id, "promo_pitch", cost);
    throw error;
  }
});

// Prépare l'envoi via le SMTP PERSONNEL du DJ : vérifie pitch/cible/SMTP,
// applique le plafond quotidien (envois + relances), retourne le transport.
const prepareSend = async (req, campaign) => {
  const item = campaign.items.id(req.params.itemId);
  if (!item) {
    const err = new Error("Cible introuvable dans la campagne");
    err.statusCode = 404;
    throw err;
  }
  if (!item.pitch?.body) {
    const err = new Error("Générez d'abord le pitch de cette cible");
    err.statusCode = 400;
    throw err;
  }
  const target = await PromoTarget.findById(item.target).lean();
  if (!target?.contactEmail) {
    const err = new Error("Cette cible n'a pas d'e-mail — utilisez sa page d'envoi de démos");
    err.statusCode = 400;
    throw err;
  }

  const owner = await User.findById(req.user._id).select("+promoSmtp name profile");
  const smtp = owner?.promoSmtp;
  if (!smtp?.host || !smtp?.username || !smtp?.passEncrypted) {
    const err = new Error("Configurez d'abord votre e-mail d'envoi (onglet Réglages)");
    err.statusCode = 400;
    throw err;
  }

  // Plafond quotidien anti-abus — envois ET relances comptent.
  const capSetting = await Setting.findOne({ key: "promo.sendDailyCap" }).lean();
  const cap = Number(capSetting?.value) > 0 ? Number(capSetting.value) : 20;
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const [counts] = await PromoCampaign.aggregate([
    { $match: { user: req.user._id } },
    { $unwind: "$items" },
    {
      $group: {
        _id: null,
        sends: { $sum: { $cond: [{ $gte: ["$items.sentAt", startOfDay] }, 1, 0] } },
        followUps: { $sum: { $cond: [{ $gte: ["$items.followUpSentAt", startOfDay] }, 1, 0] } },
      },
    },
  ]);
  if ((counts?.sends || 0) + (counts?.followUps || 0) >= cap) {
    const err = new Error(`Plafond quotidien atteint (${cap} envois/jour) — reprenez demain.`);
    err.statusCode = 429;
    throw err;
  }

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port || 587,
    secure: Boolean(smtp.secure),
    auth: { user: smtp.username, pass: decryptSecret(smtp.passEncrypted) },
  });
  const fromEmail = smtp.fromEmail || smtp.username;
  const fromName = smtp.fromName || owner.profile?.artistName || owner.name;
  return { item, target, transporter, fromEmail, fromName };
};

// POST /api/promo/campaigns/:id/items/:itemId/send — envoi du pitch.
export const sendItemPitch = asyncHandler(async (req, res) => {
  const campaign = await findOwnCampaign(req);
  const { item, target, transporter, fromEmail, fromName } = await prepareSend(req, campaign);

  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: target.contactEmail,
    subject: item.pitch.subject,
    text: item.pitch.body,
    replyTo: fromEmail,
  });

  item.status = "sent";
  item.sentAt = new Date();
  item.log.push({ text: "Pitch envoyé depuis votre boîte (SMTP personnel)" });
  await campaign.save();
  await campaign.populate("items.target", TARGET_FIELDS);
  res.json(campaign);
});

// POST /api/promo/campaigns/:id/items/:itemId/send-followup — relance en
// UN CLIC : envoie le message de relance préparé (J+10), même plafond.
export const sendItemFollowUp = asyncHandler(async (req, res) => {
  const campaign = await findOwnCampaign(req);
  const { item, target, transporter, fromEmail, fromName } = await prepareSend(req, campaign);
  if (!item.sentAt) {
    res.status(400);
    throw new Error("Envoyez d'abord le pitch initial");
  }
  if (!item.pitch?.followUp) {
    res.status(400);
    throw new Error("Pas de message de relance dans ce pitch");
  }

  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: target.contactEmail,
    subject: `Re: ${item.pitch.subject}`,
    text: item.pitch.followUp,
    replyTo: fromEmail,
  });

  item.followUpSentAt = new Date();
  item.log.push({ text: "Relance envoyée depuis votre boîte (SMTP personnel)" });
  await campaign.save();
  await campaign.populate("items.target", TARGET_FIELDS);
  res.json(campaign);
});

// POST /api/promo/campaigns/:id/duplicate — repartir de la même liste de
// cibles pour une nouvelle sortie (statuts remis à zéro, pitchs vidés).
export const duplicateCampaign = asyncHandler(async (req, res) => {
  const source = await findOwnCampaign(req);
  const copy = await PromoCampaign.create({
    user: req.user._id,
    name: `${source.name} (copie)`.slice(0, 120),
    goal: source.goal,
    release: source.release,
    items: source.items.map((item) => ({ target: item.target })),
  });
  await copy.populate("items.target", TARGET_FIELDS);
  res.status(201).json(copy);
});

// POST /api/promo/campaigns/:id/smartlink — crée (une fois) le lien public
// /r/<slug> de la sortie. Idempotent : renvoie le slug existant sinon.
export const createSmartlink = asyncHandler(async (req, res) => {
  const campaign = await findOwnCampaign(req);
  if (!campaign.smartlink?.slug) {
    const base = (campaign.release?.title || campaign.name)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 40);
    // Suffixe aléatoire court : pas de collision, pas d'énumération facile.
    const suffix = Math.random().toString(36).slice(2, 6);
    campaign.smartlink = { slug: `${base || "sortie"}-${suffix}`, clicks: 0 };
    await campaign.save();
  }
  res.json({
    slug: campaign.smartlink.slug,
    url: `${process.env.CLIENT_URL || "http://localhost:3000"}/r/${campaign.smartlink.slug}`,
    clicks: campaign.smartlink.clicks,
  });
});

// GET /api/promo/public/release/:slug — page smartlink PUBLIQUE (sans
// compte) : la sortie, ses liens d'écoute et l'artiste. Compte les visites.
export const getPublicRelease = asyncHandler(async (req, res) => {
  const campaign = await PromoCampaign.findOneAndUpdate(
    { "smartlink.slug": String(req.params.slug).toLowerCase() },
    { $inc: { "smartlink.clicks": 1 } },
    { new: true }
  )
    .populate("user", "name profile avatar")
    .lean();
  if (!campaign) {
    res.status(404);
    throw new Error("Sortie introuvable");
  }
  const owner = campaign.user || {};
  const links = String(campaign.release?.links || "")
    .split(/[\s,;]+/)
    .filter((part) => /^https?:\/\//.test(part))
    .slice(0, 8);
  res.json({
    title: campaign.release?.title || campaign.name,
    type: campaign.release?.type || "single",
    date: campaign.release?.date || null,
    description: campaign.release?.description || "",
    links,
    artist: {
      name: owner.profile?.artistName || owner.name || "DJ",
      avatar: owner.avatar || null,
      epkUrl: `/epk/${owner._id}`,
      socials: owner.profile?.socials || {},
    },
  });
});

// GET /api/promo/campaigns/:id/export.csv — pipeline exporté (CSV ;).
export const exportCampaignCsv = asyncHandler(async (req, res) => {
  const campaign = await findOwnCampaign(req);
  await campaign.populate("items.target", TARGET_FIELDS);
  // Anti-injection de formules tableur : préfixe ' sur =, +, -, @.
  const cell = (value) => {
    let s = String(value ?? "").replace(/"/g, "'");
    if (/^[=+\-@]/.test(s)) s = `'${s}`;
    return `"${s}"`;
  };
  const fmtDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");
  const lines = ["cible;type;email;pays;statut;envoye_le;relance_le;note"];
  campaign.items.forEach((item) => {
    lines.push(
      [
        cell(item.target?.name),
        cell(item.target?.type),
        cell(item.target?.contactEmail),
        cell(item.target?.country),
        cell(item.status),
        cell(fmtDate(item.sentAt)),
        cell(fmtDate(item.followUpSentAt)),
        cell(item.note),
      ].join(";")
    );
  });
  res.setHeader("Content-Type", "text/csv;charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="decklab-campagne.csv"`);
  res.send("﻿" + lines.join("\n"));
});

// ===== Plans de communication =====

// GET /api/promo/plans
export const getPlans = asyncHandler(async (req, res) => {
  const plans = await PromoPlan.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();
  res.json(plans);
});

// POST /api/promo/plans/generate — plan IA (crédits).
export const generateComPlan = asyncHandler(async (req, res) => {
  const networks = (Array.isArray(req.body.networks) ? req.body.networks : [])
    .map((n) => String(n).toLowerCase().trim())
    .filter((n) => SOCIAL_PLATFORMS.includes(n))
    .slice(0, 5);
  if (!networks.length) {
    res.status(400);
    throw new Error("Choisissez au moins un réseau");
  }
  const weeks = Math.min(12, Math.max(1, Number(req.body.weeks) || 4));
  const context = String(req.body.context || "").trim().slice(0, 1000);
  const language = req.body.language === "en" ? "en" : "fr";

  const { cost } = await spendCredits(req.user._id, "promo_plan");
  try {
    const content = await generatePlan({ user: req.user, networks, weeks, context, language });
    const plan = await PromoPlan.create({
      user: req.user._id,
      title: String(req.body.title || "").trim().slice(0, 160) || `Plan ${networks.join("+")}`,
      networks,
      weeks,
      context,
      content,
    });
    res.status(201).json(plan);
  } catch (error) {
    await refundCredits(req.user._id, "promo_plan", cost);
    throw error;
  }
});

// DELETE /api/promo/plans/:id
export const deletePlan = asyncHandler(async (req, res) => {
  await PromoPlan.deleteOne({ _id: req.params.id, user: req.user._id });
  res.json({ message: "Plan supprimé" });
});

// ===== Followers : comptes, relevés, historique, prédictions =====

// Régression linéaire simple sur les relevés → tendance/semaine + projection.
const buildPrediction = (snapshots) => {
  if (snapshots.length < 3) return null;
  const t0 = new Date(snapshots[0].at).getTime();
  const points = snapshots.map((s) => ({
    x: (new Date(s.at).getTime() - t0) / (7 * 24 * 60 * 60 * 1000), // semaines
    y: s.followers,
  }));
  const n = points.length;
  const sumX = points.reduce((a, p) => a + p.x, 0);
  const sumY = points.reduce((a, p) => a + p.y, 0);
  const sumXY = points.reduce((a, p) => a + p.x * p.y, 0);
  const sumX2 = points.reduce((a, p) => a + p.x * p.x, 0);
  const denom = n * sumX2 - sumX * sumX;
  if (!denom) return null;
  const slope = (n * sumXY - sumX * sumY) / denom; // followers / semaine
  const last = points[n - 1];
  return {
    perWeek: Math.round(slope),
    in4w: Math.max(0, Math.round(last.y + slope * 4)),
    in8w: Math.max(0, Math.round(last.y + slope * 8)),
    confidence: n >= 6 ? "medium" : "low", // honnêteté : jamais « high » sans volume
  };
};

// GET /api/promo/social — comptes + dernier relevé + série + prédiction.
export const getSocialOverview = asyncHandler(async (req, res) => {
  const [accounts, snapshots] = await Promise.all([
    SocialAccount.find({ user: req.user._id }).sort({ platform: 1 }).lean(),
    SocialSnapshot.find({ user: req.user._id }).sort({ at: 1 }).limit(1000).lean(),
  ]);
  const byAccount = {};
  snapshots.forEach((snap) => {
    const key = String(snap.account);
    (byAccount[key] = byAccount[key] || []).push(snap);
  });
  res.json(
    accounts.map((account) => {
      const series = (byAccount[String(account._id)] || []).slice(-24);
      const prediction = buildPrediction(series);
      const latest = series[series.length - 1] || null;

      // Verdict d'objectif : la tendance actuelle atteint-elle la cible à temps ?
      let goalVerdict = null;
      if (account.goal?.followers && account.goal?.byDate && latest) {
        const weeksLeft = Math.max(
          0,
          (new Date(account.goal.byDate).getTime() - new Date(latest.at).getTime()) /
            (7 * 24 * 60 * 60 * 1000)
        );
        const projected = prediction
          ? Math.round(latest.followers + prediction.perWeek * weeksLeft)
          : latest.followers;
        goalVerdict = {
          projected,
          onTrack: projected >= account.goal.followers,
          gap: account.goal.followers - projected,
          weeksLeft: Math.round(weeksLeft),
        };
      }

      return {
        ...account,
        latest,
        series: series.map((s) => ({ at: s.at, followers: s.followers })),
        prediction,
        goalVerdict,
      };
    })
  );
});

// PUT /api/promo/social/accounts/:id/goal — objectif chiffré (ou retrait).
export const setSocialGoal = asyncHandler(async (req, res) => {
  const account = await SocialAccount.findOne({ _id: req.params.id, user: req.user._id });
  if (!account) {
    res.status(404);
    throw new Error("Compte introuvable");
  }
  const followers = Number(req.body.followers);
  if (!followers || !req.body.byDate) {
    account.goal = undefined; // retrait de l'objectif
  } else {
    account.goal = { followers: Math.round(followers), byDate: new Date(req.body.byDate) };
  }
  await account.save();
  res.json(account);
});

// POST /api/promo/social/accounts
export const addSocialAccount = asyncHandler(async (req, res) => {
  const platform = String(req.body.platform || "").toLowerCase();
  if (!SOCIAL_PLATFORMS.includes(platform)) {
    res.status(400);
    throw new Error("Plateforme invalide");
  }
  const count = await SocialAccount.countDocuments({ user: req.user._id });
  if (count >= 12) {
    res.status(400);
    throw new Error("Maximum 12 comptes suivis");
  }
  const account = await SocialAccount.create({
    user: req.user._id,
    platform,
    handle: String(req.body.handle || "").trim(),
    youtubeChannelId:
      platform === "youtube" ? String(req.body.youtubeChannelId || "").trim() : undefined,
  });
  res.status(201).json(account);
});

// DELETE /api/promo/social/accounts/:id — supprime aussi son historique.
export const deleteSocialAccount = asyncHandler(async (req, res) => {
  const account = await SocialAccount.findOne({ _id: req.params.id, user: req.user._id });
  if (!account) {
    res.status(404);
    throw new Error("Compte introuvable");
  }
  await SocialSnapshot.deleteMany({ account: account._id });
  await account.deleteOne();
  res.json({ message: "Compte retiré" });
});

// POST /api/promo/social/snapshots — relevés manuels (plusieurs d'un coup).
export const addSnapshots = asyncHandler(async (req, res) => {
  const entries = (Array.isArray(req.body.entries) ? req.body.entries : []).slice(0, 12);
  const accounts = await SocialAccount.find({ user: req.user._id }).select("_id").lean();
  const mine = new Set(accounts.map((a) => String(a._id)));
  const docs = entries
    .filter((e) => mine.has(String(e.accountId)) && Number(e.followers) >= 0)
    .map((e) => ({
      account: e.accountId,
      user: req.user._id,
      followers: Math.round(Number(e.followers)),
      source: "manual",
    }));
  if (!docs.length) {
    res.status(400);
    throw new Error("Aucun relevé valide");
  }
  await SocialSnapshot.insertMany(docs);
  res.status(201).json({ message: `${docs.length} relevé(s) enregistrés` });
});

// POST /api/promo/social/refresh-youtube — relevé automatique officiel
// (API YouTube Data v3, clé serveur YOUTUBE_API_KEY — phase 1, DEC-081).
export const refreshYoutube = asyncHandler(async (req, res) => {
  if (!process.env.YOUTUBE_API_KEY) {
    res.status(400);
    throw new Error("YOUTUBE_API_KEY non configurée sur le serveur");
  }
  const accounts = await SocialAccount.find({
    user: req.user._id,
    platform: "youtube",
    youtubeChannelId: { $regex: /^UC/ },
  }).lean();
  if (!accounts.length) {
    res.status(400);
    throw new Error("Ajoutez un compte YouTube avec son id de chaîne (UC…)");
  }
  const ids = accounts.map((a) => a.youtubeChannelId).join(",");
  const url = `https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${encodeURIComponent(ids)}&key=${process.env.YOUTUBE_API_KEY}`;
  const response = await fetch(url);
  if (!response.ok) {
    res.status(502);
    throw new Error("L'API YouTube n'a pas répondu — réessayez plus tard");
  }
  const data = await response.json();
  const byChannel = Object.fromEntries(
    (data.items || []).map((item) => [item.id, Number(item.statistics?.subscriberCount)])
  );
  const docs = accounts
    .filter((a) => Number.isFinite(byChannel[a.youtubeChannelId]))
    .map((a) => ({
      account: a._id,
      user: req.user._id,
      followers: byChannel[a.youtubeChannelId],
      source: "youtube",
    }));
  if (docs.length) await SocialSnapshot.insertMany(docs);
  res.json({ message: `${docs.length} chaîne(s) relevée(s)` });
});

// ===== SMTP personnel (DEC-081) =====

// PUT /api/promo/report-pref — activer/couper le rapport hebdo par e-mail.
export const setReportPref = asyncHandler(async (req, res) => {
  await User.updateOne(
    { _id: req.user._id },
    { $set: { "emailPrefs.promoWeekly": Boolean(req.body.enabled) } }
  );
  res.json({ enabled: Boolean(req.body.enabled) });
});

// GET /api/promo/smtp — configuration MASQUÉE (jamais le mot de passe).
export const getSmtpSettings = asyncHandler(async (req, res) => {
  const owner = await User.findById(req.user._id).select("+promoSmtp emailPrefs");
  const smtp = owner?.promoSmtp;
  res.json({
    weeklyReport: owner?.emailPrefs?.promoWeekly !== false,
    smtp: smtp?.host
      ? {
          host: smtp.host,
          port: smtp.port,
          secure: smtp.secure,
          username: smtp.username,
          fromEmail: smtp.fromEmail,
          fromName: smtp.fromName,
          hasPassword: Boolean(smtp.passEncrypted),
          verifiedAt: smtp.verifiedAt || null,
        }
      : null,
  });
});

// PUT /api/promo/smtp — enregistre (mot de passe chiffré au repos).
export const saveSmtpSettings = asyncHandler(async (req, res) => {
  const { host, port, secure, username, password, fromEmail, fromName } = req.body;
  if (!host || !username) {
    res.status(400);
    throw new Error("Hôte SMTP et identifiant requis");
  }
  const owner = await User.findById(req.user._id).select("+promoSmtp");
  const current = owner.promoSmtp || {};
  owner.promoSmtp = {
    host: String(host).trim(),
    port: Math.min(65535, Math.max(1, Number(port) || 587)),
    secure: Boolean(secure),
    username: String(username).trim(),
    // Mot de passe : fourni → chiffré ; absent → on conserve l'existant.
    passEncrypted: password ? encryptSecret(String(password)) : current.passEncrypted,
    fromEmail: String(fromEmail || "").trim().toLowerCase(),
    fromName: String(fromName || "").trim(),
    verifiedAt: undefined, // toute modification invalide le dernier test
  };
  await owner.save();
  res.json({ message: "Réglages enregistrés — pensez à tester la connexion." });
});

// POST /api/promo/smtp/test — vérifie la connexion au serveur du DJ.
export const testSmtpSettings = asyncHandler(async (req, res) => {
  const owner = await User.findById(req.user._id).select("+promoSmtp");
  const smtp = owner?.promoSmtp;
  if (!smtp?.host || !smtp?.passEncrypted) {
    res.status(400);
    throw new Error("Enregistrez d'abord vos réglages SMTP complets");
  }
  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port || 587,
    secure: Boolean(smtp.secure),
    auth: { user: smtp.username, pass: decryptSecret(smtp.passEncrypted) },
    connectionTimeout: 10000,
  });
  try {
    await transporter.verify();
  } catch (error) {
    res.status(400);
    throw new Error(`Connexion refusée par le serveur : ${error.message}`);
  }
  owner.promoSmtp.verifiedAt = new Date();
  await owner.save();
  res.json({ message: "Connexion réussie — vos envois partiront de votre boîte.", verifiedAt: owner.promoSmtp.verifiedAt });
});

// DELETE /api/promo/smtp
export const deleteSmtpSettings = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $unset: { promoSmtp: 1 } });
  res.json({ message: "Réglages SMTP supprimés" });
});

// POST /api/promo/admin/run-sweep — balayage immédiat (relances dues,
// rappels de relevé, rapports hebdo) : tester sans attendre le planificateur.
export const triggerPromoSweep = asyncHandler(async (req, res) => {
  await logAdminAction(req.user, "promo_sweep", {});
  runPromoSweep(); // asynchrone — résultats dans les logs serveur + notifs
  res.json({ message: "Balayage lancé — relances, rappels et rapports en cours." });
});

// ===== Admin — annuaire des cibles =====

// GET /api/promo/admin/targets — tout : annuaire global + cibles privées
// des utilisateurs (l'admin voit tout, les autres users jamais).
export const getAdminTargets = asyncHandler(async (req, res) => {
  const targets = await PromoTarget.find()
    .populate("owner", "name email")
    .sort({ owner: 1, type: 1, name: 1 })
    .limit(800)
    .lean();
  res.json(targets);
});

const applyTargetBody = (target, body) => {
  for (const field of ["name", "country", "website", "contactEmail", "submitUrl", "notes"]) {
    if (body[field] !== undefined) target[field] = String(body[field]).trim();
  }
  if (body.type !== undefined && PROMO_TARGET_TYPES.includes(body.type)) target.type = body.type;
  if (body.styles !== undefined) {
    target.styles = String(body.styles)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);
  }
  if (body.isActive !== undefined) target.isActive = Boolean(body.isActive);
};

// POST /api/promo/admin/targets
export const createTarget = asyncHandler(async (req, res) => {
  const target = new PromoTarget({ addedBy: req.user._id });
  applyTargetBody(target, req.body);
  await target.save();
  await logAdminAction(req.user, "promo_target_create", {
    targetType: "PromoTarget",
    targetId: target._id,
    details: target.name,
  });
  res.status(201).json(target);
});

// PUT /api/promo/admin/targets/:id
export const updateTarget = asyncHandler(async (req, res) => {
  const target = await PromoTarget.findById(req.params.id);
  if (!target) {
    res.status(404);
    throw new Error("Cible introuvable");
  }
  applyTargetBody(target, req.body);
  await target.save();
  await logAdminAction(req.user, "promo_target_update", {
    targetType: "PromoTarget",
    targetId: target._id,
    details: target.name,
  });
  res.json(target);
});

// DELETE /api/promo/admin/targets/:id
export const deleteTarget = asyncHandler(async (req, res) => {
  const target = await PromoTarget.findById(req.params.id);
  if (!target) {
    res.status(404);
    throw new Error("Cible introuvable");
  }
  await target.deleteOne();
  await logAdminAction(req.user, "promo_target_delete", {
    targetType: "PromoTarget",
    targetId: req.params.id,
    details: target.name,
  });
  res.json({ message: "Cible supprimée" });
});
