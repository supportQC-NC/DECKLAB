// backend/services/referralService.js — parrainage (IDEA-048).
// Règles : un seul parrain par compte (fixé à l'inscription, à vie) ;
// récompense du parrain UNE SEULE FOIS par filleul, au premier paiement
// d'abonnement encaissé du filleul ; remise filleul sur son premier paiement.
// Montants configurables en admin : referral.months (défaut 1),
// referral.percentOff (défaut 10).
import crypto from "crypto";
import Setting from "../models/SettingModel.js";
import User from "../models/UserModel.js";
import { notify } from "./notificationService.js";

export const getReferralConfig = async () => {
  const [months, percent] = await Promise.all([
    Setting.findOne({ key: "referral.months" }),
    Setting.findOne({ key: "referral.percentOff" }),
  ]);
  const m = Number(months?.value);
  const p = Number(percent?.value);
  return {
    months: Number.isFinite(m) && m >= 0 ? Math.min(m, 6) : 1,
    percentOff: Number.isFinite(p) && p >= 0 ? Math.min(p, 50) : 10,
  };
};

// Code de parrainage personnel, créé à la demande (ex. DJ-4F7A2C).
export const ensureReferralCode = async (user) => {
  if (user.referralCode) return user.referralCode;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = `DJ-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const taken = await User.exists({ referralCode: code });
    if (!taken) {
      user.referralCode = code;
      await user.save({ validateBeforeSave: false });
      return code;
    }
  }
  throw new Error("Impossible de générer un code de parrainage");
};

// Récompense le parrain au PREMIER paiement d'abonnement encaissé du filleul.
// Les jours offerts prolongent l'abonnement actif du parrain, sinon ils sont
// crédités (referralCreditDays) et appliqués à sa prochaine activation.
export const rewardSponsorFor = async (filleulId) => {
  const filleul = await User.findById(filleulId).select(
    "name profile referredBy referralRewardedAt"
  );
  if (!filleul?.referredBy || filleul.referralRewardedAt) return;

  const { months } = await getReferralConfig();
  if (months <= 0) return;
  const days = months * 30;

  const sponsor = await User.findById(filleul.referredBy).select(
    "name subscription referralCreditDays preferences email"
  );
  if (!sponsor) return;

  filleul.referralRewardedAt = new Date();
  await filleul.save({ validateBeforeSave: false });

  const filleulName = filleul.profile?.artistName || filleul.name;
  if (sponsor.subscription?.status === "active" && sponsor.subscription?.until) {
    sponsor.subscription.until = new Date(
      new Date(sponsor.subscription.until).getTime() + days * 24 * 60 * 60 * 1000
    );
    await sponsor.save({ validateBeforeSave: false });
    await notify(sponsor._id, {
      type: "subscription",
      title: `🎁 Parrainage : ${filleulName} s'est abonné — ${days} jours ajoutés à votre abonnement !`,
      link: "/profile",
    });
  } else {
    sponsor.referralCreditDays = (sponsor.referralCreditDays || 0) + days;
    await sponsor.save({ validateBeforeSave: false });
    await notify(sponsor._id, {
      type: "subscription",
      title: `🎁 Parrainage : ${filleulName} s'est abonné — ${days} jours offerts sur votre prochain abonnement !`,
      link: "/pricing",
    });
  }
};
