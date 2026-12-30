import crypto from "crypto";
import asyncHandler from "../middleware/asyncHandler.js";
import Payment from "../models/PaymentModel.js";
import Plan from "../models/PlanModel.js";
import User from "../models/UserModel.js";
import {
  createPaymentLink,
  getPayment,
  eurToXpf,
  isSandbox,
  verifyWebhookSignature,
} from "../services/mobupayService.js";
import { notify } from "../services/notificationService.js";
import {
  getCreditPacks,
  addPurchasedCredits,
  resetMonthlyToPlan,
} from "../services/creditService.js";

const clientUrl = () => process.env.CLIENT_URL || "http://localhost:3000";
const serverUrl = () => process.env.PUBLIC_SERVER_URL || "http://localhost:5000";

// @desc    Lancer le paiement d'un abonnement (sandbox MobuPay — DEC-027)
// @route   POST /api/payments/checkout
// @access  Privé
const checkout = asyncHandler(async (req, res) => {
  // Deux achats possibles : un abonnement (plan) OU un pack de crédits (DEC-037).
  let type = "subscription";
  let planKey;
  let priceEur;
  let packCredits;
  let prorationEur = 0;

  if (req.body.creditPack !== undefined) {
    const packs = await getCreditPacks();
    const pack = packs[Number(req.body.creditPack)];
    if (!pack) {
      res.status(400);
      throw new Error("Pack de crédits introuvable");
    }
    type = "credits";
    planKey = `credits_${pack.credits}`;
    priceEur = pack.priceEur;
    packCredits = pack.credits;
  }

  let billing = "monthly";
  if (req.body.creditPack === undefined) {
    const plan = await Plan.findOne({ key: req.body.plan, isEnabled: true });
    if (!plan || !plan.priceMonthly || plan.priceMonthly <= 0) {
      res.status(400);
      throw new Error("Offre introuvable ou gratuite");
    }
    planKey = plan.key;
    priceEur = plan.priceMonthly;
    // Paiement à l'année : 12 mois au prix de (12 − mois offerts).
    if (req.body.billing === "yearly") {
      billing = "yearly";
      const freeMonths = Math.min(Math.max(plan.yearlyFreeMonths ?? 2, 0), 3);
      priceEur = Math.round(plan.priceMonthly * (12 - freeMonths) * 100) / 100;
    }

    // Changement d'offre en cours d'abonnement (IDEA-049) : upgrade au
    // prorata — le temps restant déjà payé devient une remise. Downgrade
    // refusé tant que l'offre actuelle court (il s'applique à l'échéance).
    const me = await User.findById(req.user._id).select("subscription");
    const sub = me?.subscription;
    if (
      sub?.status === "active" &&
      sub.plan &&
      sub.plan !== planKey &&
      sub.until &&
      new Date(sub.until) > new Date() &&
      sub.lastPaymentRef !== "TRIAL" // l'essai gratuit n'a rien payé
    ) {
      const currentPlan = await Plan.findOne({ key: sub.plan });
      const currentMonthly = Number(currentPlan?.priceMonthly) || 0;
      if (currentMonthly > 0) {
        if (plan.priceMonthly < currentMonthly) {
          res.status(400);
          throw new Error(
            `Votre offre actuelle reste active jusqu'au ${new Date(sub.until).toLocaleDateString("fr-FR")} — le passage vers une offre inférieure se fait à l'échéance`
          );
        }
        const remainingDays = Math.min(
          Math.ceil((new Date(sub.until) - Date.now()) / 86400000),
          365
        );
        const credit = Math.round(((currentMonthly / 30) * remainingDays) * 100) / 100;
        prorationEur = Math.min(credit, Math.max(priceEur - 1, 0));
        priceEur = Math.round((priceEur - prorationEur) * 100) / 100;
      }
    }
  }

  // Code promo (IDEA-023) : abonnements uniquement, remise en pourcentage.
  let promoCode;
  let discountEur = 0;
  if (type === "subscription" && req.body.promoCode) {
    const { default: PromoCode } = await import("../models/PromoCodeModel.js");
    const promo = await PromoCode.findOne({
      code: String(req.body.promoCode).trim().toUpperCase(),
    });
    if (!promo || !promo.isUsableFor(planKey)) {
      res.status(400);
      throw new Error("Code promo invalide ou expiré");
    }
    discountEur = Math.round(priceEur * promo.percentOff) / 100;
    priceEur = Math.round((priceEur - discountEur) * 100) / 100;
    promoCode = promo.code;
  }

  // Remise filleul de parrainage (IDEA-048) : premier paiement d'abonnement,
  // non cumulable avec un code promo.
  let referralDiscount = false;
  if (type === "subscription" && !promoCode && prorationEur <= 0) {
    const me = await User.findById(req.user._id).select("referredBy referralDiscountUsed");
    if (me?.referredBy && !me.referralDiscountUsed) {
      const { getReferralConfig } = await import("../services/referralService.js");
      const { percentOff } = await getReferralConfig();
      if (percentOff > 0) {
        discountEur = Math.round(priceEur * percentOff) / 100;
        priceEur = Math.round((priceEur - discountEur) * 100) / 100;
        referralDiscount = true;
      }
    }
  }

  const reference = `DL-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const amountXpf = eurToXpf(priceEur);

  const payment = await Payment.create({
    user: req.user._id,
    type,
    plan: planKey,
    billing,
    credits: packCredits,
    reference,
    amountXpf,
    priceEur,
    promoCode,
    discountEur: discountEur || undefined,
    prorationEur: prorationEur || undefined,
    referralDiscount: referralDiscount || undefined,
    sandbox: isSandbox(),
  });

  let link;
  try {
    link = await createPaymentLink({
      amountXpf,
      reference,
      redirectUrl: `${clientUrl()}/payment/result?ref=${reference}`,
      failureRedirectUrl: `${clientUrl()}/payment/result?ref=${reference}`,
      notificationUrl: `${serverUrl()}/api/payments/webhook`,
    });
  } catch (error) {
    payment.status = "failed";
    await payment.save();
    res.status(error.statusCode || 502);
    throw new Error(error.message);
  }

  if (link.paymentId) {
    payment.mobupayPaymentId = link.paymentId;
    await payment.save();
  }

  res.json({ checkoutUrl: link.checkoutUrl, reference, amountXpf });
});

// Numéro de facture séquentiel (IDEA-023) — compteur atomique en Settings.
const assignInvoiceNumber = async (payment) => {
  if (payment.invoiceNumber) return;
  const { default: Setting } = await import("../models/SettingModel.js");
  const counter = await Setting.findOneAndUpdate(
    { key: "invoice.counter" },
    { $inc: { value: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  const n = Number(counter.value) || 1;
  payment.invoiceNumber = `FA-${new Date().getFullYear()}-${String(n).padStart(5, "0")}`;
  await payment.save();
};

// Applique un paiement encaissé : crédits OU abonnement (webhook / relecture).
const activateSubscription = async (payment) => {
  // Facturation + consommation du code promo (une fois, à l'encaissement).
  await assignInvoiceNumber(payment);
  if (payment.promoCode) {
    const { default: PromoCode } = await import("../models/PromoCodeModel.js");
    await PromoCode.updateOne({ code: payment.promoCode }, { $inc: { uses: 1 } });
  }
  // Campagne sponsorisée (DEC-083) : l'encaissement active la mise en avant.
  if (payment.type === "sponsor") {
    const { activateSponsorCampaign } = await import("./sponsorController.js");
    await activateSponsorCampaign(payment);
    return;
  }
  if (payment.type === "credits") {
    await addPurchasedCredits(payment.user, payment.credits, payment.reference);
    await notify(payment.user, {
      type: "subscription",
      title: `✅ ${payment.credits} crédits ajoutés à votre compte — merci !`,
      link: "/profile",
    });
    console.log(`[mobupay] Pack ${payment.credits} crédits appliqué (${payment.reference})`);
    return;
  }
  const user = await User.findById(payment.user).select(
    "subscription referralCreditDays referralDiscountUsed name email preferences"
  );
  const currentUntil = user?.subscription?.until ? new Date(user.subscription.until) : null;
  // Changement d'offre (IDEA-049) : la nouvelle offre part de MAINTENANT
  // (le temps restant a déjà été remboursé en remise prorata au checkout).
  const isPlanChange =
    user?.subscription?.status === "active" && user.subscription.plan !== payment.plan;
  const base =
    !isPlanChange && currentUntil && currentUntil > new Date() ? currentUntil : new Date();
  let durationDays = payment.billing === "yearly" ? 365 : 30;
  // Jours offerts par parrainage en attente (IDEA-048) : consommés ici.
  const creditDays = Number(user?.referralCreditDays) || 0;
  if (creditDays > 0) durationDays += creditDays;
  await User.updateOne(
    { _id: payment.user },
    {
      subscription: {
        plan: payment.plan,
        status: "active",
        since: user?.subscription?.since || new Date(),
        until: new Date(base.getTime() + durationDays * 24 * 60 * 60 * 1000),
        lastPaymentRef: payment.reference,
        reminded: false,
        reminded7: false,
        reminded1: false,
      },
      ...(creditDays > 0 ? { referralCreditDays: 0 } : {}),
      ...(payment.referralDiscount ? { referralDiscountUsed: true } : {}),
    }
  );
  // Crédits mensuels alignés immédiatement sur la nouvelle offre (DEC-037).
  await resetMonthlyToPlan(payment.user);
  await notify(payment.user, {
    type: "subscription",
    title: `\u2705 Abonnement ${payment.plan} activé — merci !`,
    link: "/profile",
  });
  // Parrainage (IDEA-048) : récompense le parrain au premier abonnement payé.
  try {
    const { rewardSponsorFor } = await import("../services/referralService.js");
    await rewardSponsorFor(payment.user);
  } catch (error) {
    console.error(`[parrainage] récompense impossible: ${error.message}`);
  }

  // Reçu par e-mail (IDEA-054).
  await sendReceiptEmail(payment, user).catch((error) =>
    console.error(`[reçu] envoi impossible: ${error.message}`)
  );
  console.log(`[mobupay] Abonnement ${payment.plan} activé/prolongé (${payment.reference})`);
};

// Construit le PDF de facture d'un paiement encaissé (IDEA-054 v2).
const invoicePdfFor = async (payment, user, lang) => {
  const { buildInvoicePdf, invoiceLabels } = await import("../utils/pdfInvoice.js");
  const { default: Setting } = await import("../models/SettingModel.js");
  const sellerSetting = await Setting.findOne({ key: "legal.seller" });
  const isEn = lang === "en";
  const discountLabel = payment.referralDiscount
    ? isEn
      ? "Referral discount"
      : "Remise de parrainage"
    : `${isEn ? "Discount" : "Remise"}${payment.promoCode ? ` (${payment.promoCode})` : ""}`;
  const line =
    payment.type === "credits"
      ? `Pack de ${payment.credits} crédits IA DeckLab`
      : payment.type === "sponsor"
      ? `Campagne sponsorisée DeckLab — ${payment.plan.replace(/\D/g, "")} jours de mise en avant`
      : `Abonnement DeckLab « ${payment.plan} » — ${payment.billing === "yearly" ? "12 mois" : "30 jours"}`;
  return buildInvoicePdf({
    invoiceNumber: payment.invoiceNumber,
    date: new Date(payment.updatedAt || Date.now()).toLocaleDateString(isEn ? "en-GB" : "fr-FR"),
    reference: payment.reference,
    seller:
      String(sellerSetting?.value || "DeckLab — [À COMPLÉTER : raison sociale, adresse, RIDET/SIRET]"),
    buyer: {
      name: user?.name || "Client supprimé",
      email: user?.email || "",
      location: [user?.profile?.city, user?.profile?.country].filter(Boolean).join(", "),
    },
    line,
    baseEur: payment.priceEur + (payment.discountEur || 0) + (payment.prorationEur || 0),
    prorationEur: payment.prorationEur || 0,
    discountEur: payment.discountEur || 0,
    discountLabel,
    totalEur: payment.priceEur,
    amountXpf: payment.amountXpf,
    sandbox: payment.sandbox,
    footer: isEn
      ? "Amount charged in Pacific francs (XPF) via MobuPay. VAT not applicable unless stated otherwise."
      : "Montant encaissé en francs pacifiques (XPF) via MobuPay. TVA non applicable sauf mention contraire.",
    labels: invoiceLabels(lang),
  });
};

// Reçu par e-mail à l'encaissement (IDEA-054) — gabarit Néon Club,
// facture PDF EN PIÈCE JOINTE (demande propriétaire — pas de lien).
const sendReceiptEmail = async (payment, user) => {
  if (!user?.email) return;
  const lang = user.preferences?.language === "en" ? "en" : "fr";
  const { buildEmail } = await import("../utils/emailTemplates.js");
  const { default: sendEmail } = await import("../utils/sendEmail.js");
  const { subject, html } = buildEmail("receipt", lang, {
    name: user.name,
    plan: payment.plan,
    amountXpf: payment.amountXpf,
    priceEur: payment.priceEur,
    invoiceNumber: payment.invoiceNumber,
    billing: payment.billing,
  });
  let attachments;
  try {
    const pdf = await invoicePdfFor(payment, user, lang);
    attachments = [
      {
        filename: `${payment.invoiceNumber || payment.reference}.pdf`,
        content: pdf,
        contentType: "application/pdf",
      },
    ];
  } catch (error) {
    console.error(`[facture] PDF impossible: ${error.message}`); // reçu envoyé sans PJ
  }
  await sendEmail({ to: user.email, subject, html, attachments });
};

// @desc    Télécharger la facture en PDF (propriétaire ou admin)
// @route   GET /api/payments/invoice/:reference/pdf
// @access  Privé
const getInvoicePdf = asyncHandler(async (req, res) => {
  const payment = await Payment.findOne({ reference: req.params.reference }).populate(
    "user",
    "name email preferences profile.country profile.city"
  );
  const isOwner = payment && String(payment.user?._id) === String(req.user._id);
  const isAdmin = ["admin", "superadmin"].includes(req.user.role);
  if (!payment || (!isOwner && !isAdmin)) {
    res.status(404);
    throw new Error("Facture introuvable");
  }
  if (payment.status !== "captured" && payment.status !== "refunded") {
    res.status(400);
    throw new Error("Ce paiement n'a pas été encaissé — aucune facture");
  }
  if (!payment.invoiceNumber) await assignInvoiceNumber(payment);

  const lang = req.headers["x-lang"] === "en" ? "en" : "fr";
  const pdf = await invoicePdfFor(payment, payment.user, lang);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${payment.invoiceNumber || payment.reference}.pdf"`
  );
  res.send(pdf);
});

// @desc    Webhook MobuPay (signé) — active l'abonnement à l'encaissement
// @route   POST /api/payments/webhook
// @access  Public (signature HMAC vérifiée)
const webhook = asyncHandler(async (req, res) => {
  if (!verifyWebhookSignature(req.rawBody, req.headers)) {
    console.error("[mobupay] Webhook rejeté : signature invalide");
    return res.status(401).json({ message: "Signature invalide" });
  }

  const event = req.body;
  const data = event?.data || {};
  const reference = data.reference;
  const payment = reference && (await Payment.findOne({ reference }));
  if (!payment) {
    // 200 pour éviter les retentatives infinies sur une référence inconnue.
    console.error(`[mobupay] Webhook pour référence inconnue: ${reference}`);
    return res.json({ received: true });
  }

  const STATUS_BY_EVENT = {
    "payment.captured": "captured",
    "payment.failed": "failed",
    "payment.expired": "expired",
    "payment.cancelled": "cancelled",
    "payment.refunded": "refunded",
  };
  const status = STATUS_BY_EVENT[event.type];
  if (status === "captured") {
    // IDEMPOTENCE (audit 2026-12-30, finding #1) : la capture est RÉCLAMÉE
    // atomiquement — un retry MobuPay ou une course avec getStatus ne peut
    // plus activer deux fois (crédits doublés, abonnement rallongé…).
    const claimed = await Payment.findOneAndUpdate(
      { _id: payment._id, status: { $nin: ["captured", "refunded"] } },
      {
        $set: {
          status: "captured",
          mobupayPaymentId: data.paymentId || payment.mobupayPaymentId,
          lastEvent: event,
        },
      },
      { new: true }
    );
    if (claimed) await activateSubscription(claimed);
  } else if (status) {
    // Jamais de régression depuis "captured"/"refunded" (replay d'événement).
    await Payment.updateOne(
      { _id: payment._id, status: { $nin: ["captured", "refunded"] } },
      {
        $set: {
          status,
          mobupayPaymentId: data.paymentId || payment.mobupayPaymentId,
          lastEvent: event,
        },
      }
    );
  }

  res.json({ received: true });
});

// @desc    Statut d'un paiement (la page de retour interroge ce point)
// @route   GET /api/payments/status/:reference
// @access  Privé (propriétaire du paiement)
const getStatus = asyncHandler(async (req, res) => {
  const payment = await Payment.findOne({
    reference: req.params.reference,
    user: req.user._id,
  });
  if (!payment) {
    res.status(404);
    throw new Error("Paiement introuvable");
  }

  // Sans webhook joignable (local), on relit le statut chez MobuPay (DEC-028).
  if (payment.status === "pending" && payment.mobupayPaymentId) {
    const remote = await getPayment(payment.mobupayPaymentId);
    const MAP = { captured: "captured", failed: "failed", expired: "expired", cancelled: "cancelled", refunded: "refunded" };
    const mapped = remote && MAP[remote.status];
    if (mapped && mapped !== payment.status) {
      // Même réclamation atomique que le webhook : si le webhook est passé
      // entre-temps, cette branche ne ré-active PAS l'abonnement.
      const claimed = await Payment.findOneAndUpdate(
        { _id: payment._id, status: "pending" },
        { $set: { status: mapped } },
        { new: true }
      );
      if (claimed && mapped === "captured") await activateSubscription(claimed);
      payment.status = mapped; // pour la réponse ci-dessous
    }
  }

  const user = await User.findById(req.user._id).select("subscription");
  res.json({
    reference: payment.reference,
    plan: payment.plan,
    amountXpf: payment.amountXpf,
    priceEur: payment.priceEur,
    status: payment.status,
    sandbox: payment.sandbox,
    subscription: user.subscription || null,
  });
});

// @desc    Mes paiements + abonnement courant
// @route   GET /api/payments/mine
// @access  Privé
const getMyPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(20);
  const user = await User.findById(req.user._id).select("subscription");
  res.json({ payments, subscription: user.subscription || null });
});

// @desc    Tous les paiements (admin)
// @route   GET /api/admin/payments
// @access  Admin
const getAdminPayments = asyncHandler(async (req, res) => {
  // Pagination réelle (audit §3.5) — le plafond fixe de 200 masquait
  // l'historique. Rétro-compatible : sans ?page, même forme qu'avant.
  const PAGE = 50;
  const page = Math.max(1, Number(req.query.page) || 1);
  const [payments, total] = await Promise.all([
    Payment.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE)
      .limit(PAGE)
      .lean(),
    Payment.countDocuments(),
  ]);
  if (!req.query.page) return res.json(payments); // ancien contrat conservé
  res.json({ payments, page, pages: Math.ceil(total / PAGE) || 1, total });
});

// @desc    Facture d'un paiement encaissé (propriétaire ou admin)
// @route   GET /api/payments/invoice/:reference
// @access  Privé
const getInvoice = asyncHandler(async (req, res) => {
  const payment = await Payment.findOne({ reference: req.params.reference }).populate(
    "user",
    "name email profile.country profile.city"
  );
  const isOwner = payment && String(payment.user?._id) === String(req.user._id);
  const isAdmin = ["admin", "superadmin"].includes(req.user.role);
  if (!payment || (!isOwner && !isAdmin)) {
    res.status(404);
    throw new Error("Facture introuvable");
  }
  if (payment.status !== "captured" && payment.status !== "refunded") {
    res.status(400);
    throw new Error("Ce paiement n'a pas été encaissé — aucune facture");
  }
  if (!payment.invoiceNumber) await assignInvoiceNumber(payment);

  // Coordonnées du vendeur gérées en admin (Paramètres → legal.seller).
  const { default: Setting } = await import("../models/SettingModel.js");
  const seller = await Setting.findOne({ key: "legal.seller" });

  res.json({
    invoiceNumber: payment.invoiceNumber,
    date: payment.updatedAt,
    reference: payment.reference,
    status: payment.status,
    sandbox: payment.sandbox,
    seller: seller?.value || "DeckLab — [À COMPLÉTER : raison sociale, adresse, RIDET/SIRET]",
    buyer: {
      name: payment.user?.name || "Client supprimé",
      email: payment.user?.email || "",
      location: [payment.user?.profile?.city, payment.user?.profile?.country]
        .filter(Boolean)
        .join(", "),
    },
    line:
      payment.type === "credits"
        ? `Pack de ${payment.credits} crédits IA DeckLab`
        : `Abonnement DeckLab « ${payment.plan} » — ${payment.billing === "yearly" ? "12 mois" : "30 jours"}`,
    priceEur: payment.priceEur,
    discountEur: payment.discountEur || 0,
    prorationEur: payment.prorationEur || 0, // changement d'offre (IDEA-049)
    referralDiscount: Boolean(payment.referralDiscount), // parrainage (IDEA-048)
    promoCode: payment.promoCode || null,
    amountXpf: payment.amountXpf,
  });
});

// @desc    Vérifier un code promo avant paiement (retour du prix remisé)
// @route   POST /api/payments/promo/check
// @access  Privé
const checkPromo = asyncHandler(async (req, res) => {
  const { default: PromoCode } = await import("../models/PromoCodeModel.js");
  const plan = await Plan.findOne({ key: req.body.plan, isEnabled: true });
  const promo = await PromoCode.findOne({
    code: String(req.body.code || "").trim().toUpperCase(),
  });
  if (!plan || !promo || !promo.isUsableFor(plan.key)) {
    res.status(400);
    throw new Error("Code promo invalide ou expiré");
  }
  const discounted =
    Math.round(plan.priceMonthly * (100 - promo.percentOff)) / 100;
  res.json({ code: promo.code, percentOff: promo.percentOff, priceEur: discounted });
});

// @desc    Infos sur la période d'essai (configurable en admin : trial.days, trial.plan)
// @route   GET /api/payments/trial/info
// @access  Public
const getTrialInfo = asyncHandler(async (req, res) => {
  const { getTrialConfig } = await import("../services/trialService.js");
  res.json(await getTrialConfig());
});

// @desc    Démarrer la période d'essai — UNE SEULE par adresse e-mail, à vie
//          (registre TrialEmail durable, survit à la suppression du compte).
// @route   POST /api/payments/trial
// @access  Privé
const startTrial = asyncHandler(async (req, res) => {
  const { activateTrial } = await import("../services/trialService.js");
  const user = await User.findById(req.user._id);
  let result;
  try {
    result = await activateTrial(user);
  } catch (error) {
    res.status(error.statusCode || 400);
    throw error;
  }
  await resetMonthlyToPlan(user._id);
  await notify(user._id, {
    type: "subscription",
    title: `🎁 Essai gratuit activé pour ${result.days} jours — profitez-en !`,
    link: "/profile",
  });
  res.json({ subscription: user.subscription });
});

// ============================== ADMIN : CODES PROMO ==============================

// @desc    Lister / créer / modifier / supprimer les codes promo
// @route   GET|POST /api/admin/promos, PUT|DELETE /api/admin/promos/:id
// @access  Admin
const getPromos = asyncHandler(async (req, res) => {
  const { default: PromoCode } = await import("../models/PromoCodeModel.js");
  res.json(await PromoCode.find().sort({ createdAt: -1 }));
});

const createPromo = asyncHandler(async (req, res) => {
  const { default: PromoCode } = await import("../models/PromoCodeModel.js");
  const promo = await PromoCode.create({
    code: req.body.code,
    percentOff: Number(req.body.percentOff),
    maxUses: Number(req.body.maxUses) || 0,
    validUntil: req.body.validUntil || undefined,
    plans: Array.isArray(req.body.plans) ? req.body.plans : [],
    createdBy: req.user._id,
  });
  res.status(201).json(promo);
});

const updatePromo = asyncHandler(async (req, res) => {
  const { default: PromoCode } = await import("../models/PromoCodeModel.js");
  const promo = await PromoCode.findById(req.params.id);
  if (!promo) {
    res.status(404);
    throw new Error("Code promo introuvable");
  }
  if (req.body.isActive !== undefined) promo.isActive = Boolean(req.body.isActive);
  if (req.body.percentOff !== undefined) promo.percentOff = Number(req.body.percentOff);
  if (req.body.maxUses !== undefined) promo.maxUses = Number(req.body.maxUses) || 0;
  if (req.body.validUntil !== undefined) promo.validUntil = req.body.validUntil || undefined;
  await promo.save();
  res.json(promo);
});

const deletePromo = asyncHandler(async (req, res) => {
  const { default: PromoCode } = await import("../models/PromoCodeModel.js");
  await PromoCode.deleteOne({ _id: req.params.id });
  res.json({ message: "Code supprimé" });
});

export {
  checkout,
  webhook,
  getStatus,
  getMyPayments,
  getAdminPayments,
  getInvoice,
  getInvoicePdf,
  checkPromo,
  getTrialInfo,
  startTrial,
  getPromos,
  createPromo,
  updatePromo,
  deletePromo,
};
