import User from "../models/UserModel.js";
import { notify } from "./notificationService.js";
import sendEmail from "../utils/sendEmail.js";
import { buildEmail } from "../utils/emailTemplates.js";

const clientUrl = () => process.env.CLIENT_URL || "http://localhost:3000";

// E-mail de relance à J-`days` (IDEA-023) : envoyé une seule fois, repéré
// par le drapeau `flag` (reminded7 / reminded1) sur l'abonnement.
const sendRenewalEmails = async (days, flag) => {
  const now = new Date();
  const horizon = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  const users = await User.find({
    "subscription.status": "active",
    "subscription.until": { $gt: now, $lte: horizon },
    [`subscription.${flag}`]: { $ne: true },
  }).select("name email preferences subscription");
  for (const user of users) {
    const { subject, html } = buildEmail("renewal", user.preferences?.language, {
      name: user.name,
      url: `${clientUrl()}/pricing`,
      days,
      plan: user.subscription.plan,
    });
    await sendEmail({ to: user.email, subject, html }).catch(() => {});
    await User.updateOne({ _id: user._id }, { [`subscription.${flag}`]: true });
  }
  return users.length;
};

// Vérification périodique des abonnements (DEC-028, enrichie IDEA-023) :
// e-mails J-7 et J-1, notification J-3, expiration automatique ensuite.
export const checkSubscriptions = async () => {
  try {
    const now = new Date();
    const inThreeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    // Relances par e-mail avec lien de renouvellement (IDEA-023).
    const sent7 = await sendRenewalEmails(7, "reminded7");
    const sent1 = await sendRenewalEmails(1, "reminded1");
    if (sent7 || sent1) {
      console.log(`[abonnements] e-mails de relance : J-7=${sent7}, J-1=${sent1}`);
    }

    const expiring = await User.find({
      "subscription.status": "active",
      "subscription.until": { $gt: now, $lte: inThreeDays },
      "subscription.reminded": { $ne: true },
    }).select("subscription");
    for (const user of expiring) {
      await notify(user._id, {
        type: "subscription",
        title: `⏳ Votre abonnement expire le ${new Date(user.subscription.until).toLocaleDateString("fr-FR")} — renouvelez-le depuis votre profil.`,
        link: "/profile",
      });
      await User.updateOne({ _id: user._id }, { "subscription.reminded": true });
    }

    const expired = await User.find({
      "subscription.status": "active",
      "subscription.until": { $lte: now },
    }).select("name email preferences subscription");
    for (const user of expired) {
      await User.updateOne({ _id: user._id }, { "subscription.status": "none" });
      await notify(user._id, {
        type: "subscription",
        title: "❌ Votre abonnement a expiré. Renouvelez-le pour retrouver vos avantages.",
        link: "/profile",
      });
      // E-mail de retour en offre gratuite (IDEA-023).
      const { subject, html } = buildEmail("subExpired", user.preferences?.language, {
        name: user.name,
        url: `${clientUrl()}/pricing`,
      });
      await sendEmail({ to: user.email, subject, html }).catch(() => {});
    }

    if (expiring.length || expired.length) {
      console.log(`[abonnements] rappels: ${expiring.length}, expirés: ${expired.length}`);
    }

    // Paiements d'abonnement abandonnés (IDEA-050) : un lien de paiement créé
    // puis jamais encaissé déclenche UN SEUL e-mail de relance après 24 h.
    await remindAbandonedPayments();
  } catch (error) {
    console.error(`[abonnements] vérification échouée: ${error.message}`);
  }
};

const remindAbandonedPayments = async () => {
  const { default: Payment } = await import("../models/PaymentModel.js");
  const { default: Setting } = await import("../models/SettingModel.js");
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const abandoned = await Payment.find({
    type: "subscription",
    status: "pending",
    createdAt: { $lt: dayAgo, $gt: weekAgo }, // pas de relance sur l'historique ancien
    abandonReminded: { $ne: true },
  })
    .populate("user", "name email preferences subscription")
    .limit(50);
  if (!abandoned.length) return;

  // Code promo optionnel à inclure (clé admin : abandon.promoCode).
  const promoSetting = await Setting.findOne({ key: "abandon.promoCode" });
  const promoCode =
    typeof promoSetting?.value === "string" && promoSetting.value.trim()
      ? promoSetting.value.trim().toUpperCase()
      : null;

  let sent = 0;
  for (const payment of abandoned) {
    // Inutile de relancer si l'abonnement a été pris entre-temps.
    if (payment.user?.email && payment.user?.subscription?.status !== "active") {
      const { subject, html } = buildEmail("abandonedPayment", payment.user.preferences?.language, {
        name: payment.user.name,
        url: `${clientUrl()}/pricing`,
        plan: payment.plan,
        promoCode,
      });
      await sendEmail({ to: payment.user.email, subject, html }).catch(() => {});
      sent += 1;
    }
    await Payment.updateOne({ _id: payment._id }, { abandonReminded: true });
  }
  if (sent) console.log(`[abonnements] relances paiements abandonnés : ${sent}`);
};

export const startSubscriptionScheduler = () => {
  checkSubscriptions(); // au démarrage
  setInterval(checkSubscriptions, 6 * 60 * 60 * 1000); // puis toutes les 6 h
};
