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
  } else {
    const plan = await Plan.findOne({ key: req.body.plan, isEnabled: true });
    if (!plan || !plan.priceMonthly || plan.priceMonthly <= 0) {
      res.status(400);
      throw new Error("Offre introuvable ou gratuite");
    }
    planKey = plan.key;
    priceEur = plan.priceMonthly;
  }

  const reference = `DL-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const amountXpf = eurToXpf(priceEur);

  const payment = await Payment.create({
    user: req.user._id,
    type,
    plan: planKey,
    credits: packCredits,
    reference,
    amountXpf,
    priceEur,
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

// Applique un paiement encaissé : crédits OU abonnement (webhook / relecture).
const activateSubscription = async (payment) => {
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
  const user = await User.findById(payment.user).select("subscription");
  const currentUntil = user?.subscription?.until ? new Date(user.subscription.until) : null;
  const base = currentUntil && currentUntil > new Date() ? currentUntil : new Date();
  await User.updateOne(
    { _id: payment.user },
    {
      subscription: {
        plan: payment.plan,
        status: "active",
        since: user?.subscription?.since || new Date(),
        until: new Date(base.getTime() + 30 * 24 * 60 * 60 * 1000),
        lastPaymentRef: payment.reference,
        reminded: false,
      },
    }
  );
  // Crédits mensuels alignés immédiatement sur la nouvelle offre (DEC-037).
  await resetMonthlyToPlan(payment.user);
  await notify(payment.user, {
    type: "subscription",
    title: `\u2705 Abonnement ${payment.plan} activé — merci !`,
    link: "/profile",
  });
  console.log(`[mobupay] Abonnement ${payment.plan} activé/prolongé (${payment.reference})`);
};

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
  if (status) {
    payment.status = status;
    payment.mobupayPaymentId = data.paymentId || payment.mobupayPaymentId;
    payment.lastEvent = event;
    await payment.save();

    if (status === "captured") {
      await activateSubscription(payment);
    }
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
      payment.status = mapped;
      await payment.save();
      if (mapped === "captured") await activateSubscription(payment);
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
  const payments = await Payment.find()
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .limit(200);
  res.json(payments);
});

export { checkout, webhook, getStatus, getMyPayments, getAdminPayments };
