import User from "../models/UserModel.js";
import Plan from "../models/PlanModel.js";
import Setting from "../models/SettingModel.js";
import CreditTransaction from "../models/CreditTransactionModel.js";
import { cached, cacheDel } from "../utils/ttlCache.js";

// Crédits IA (DEC-037) — règles financières non négociables :
// - débit AVANT le traitement, remboursement si échec technique ;
// - jamais de solde négatif ;
// - crédits inclus réinitialisés tous les 30 jours, crédits ACHETÉS permanents.

// Coûts par action (configurables via Paramètres admin `credits.costs`).
const DEFAULT_COSTS = {
  setbuilder: 1,
  stems: 5,
  mixreport: 2,
  coach: 1,
  bio: 1,
  promo_pitch: 2, // Promo Studio : pitch personnalisé par cible (DEC-081)
  promo_plan: 3, // Promo Studio : plan de com multi-réseaux (DEC-081)
  mashup: 2, // Mashup Finder : paires compatibles + plans de construction (DEC-084)
  training: 2, // Academy : programme d'entraînement 4 semaines (DEC-087)
};

// Packs de recharge (configurables via Paramètres admin `credits.packs`).
const DEFAULT_PACKS = [
  { credits: 50, priceEur: 5 },
  { credits: 150, priceEur: 12 },
  { credits: 400, priceEur: 25 },
];

// Crédits mensuels inclus par offre si le plan n'en définit pas
// (quotas.monthlyCredits dans l'admin prime toujours).
const DEFAULT_MONTHLY = { free: 10, academy: 20, dj_plus: 60, dj_pro: 200 };

const readSetting = async (key, fallback) => {
  // Cache 60 s (audit §7.1) — invalidé par l'admin via cacheDel("setting:").
  const setting = await cached(`setting:${key}`, 60000, () => Setting.findOne({ key }).lean());
  if (!setting) return fallback;
  let value = setting.value;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return fallback;
    }
  }
  return value ?? fallback;
};

export const getCreditCosts = async () => {
  const costs = await readSetting("credits.costs", {});
  return { ...DEFAULT_COSTS, ...(typeof costs === "object" ? costs : {}) };
};

export const getCreditPacks = async () => {
  const packs = await readSetting("credits.packs", DEFAULT_PACKS);
  if (!Array.isArray(packs)) return DEFAULT_PACKS;
  const cleaned = packs
    .map((p) => ({ credits: Number(p.credits), priceEur: Number(p.priceEur) }))
    .filter((p) => p.credits > 0 && p.priceEur > 0);
  return cleaned.length ? cleaned : DEFAULT_PACKS;
};

// Quota mensuel de l'utilisateur selon son offre active (free sinon).
export const monthlyQuotaFor = async (user) => {
  const planKey =
    user.subscription?.status === "active" && user.subscription?.plan
      ? user.subscription.plan
      : "free";
  const plan = await cached(`plan:${planKey}`, 60000, () => Plan.findOne({ key: planKey }).lean());
  const fromPlan = Number(plan?.quotas?.monthlyCredits);
  if (Number.isFinite(fromPlan) && fromPlan >= 0) return fromPlan;
  return DEFAULT_MONTHLY[planKey] ?? DEFAULT_MONTHLY.free;
};

const log = async (userId, entry, credits) => {
  try {
    await CreditTransaction.create({
      user: userId,
      balanceMonthly: credits?.monthly,
      balancePurchased: credits?.purchased,
      ...entry,
    });
  } catch (error) {
    console.error(`[credits] journal: ${error.message}`);
  }
};

// Recharge les crédits inclus si la fenêtre de 30 jours est passée.
export const ensureMonthlyCredits = async (userId) => {
  const user = await User.findById(userId).select("credits subscription");
  if (!user) return null;
  const now = new Date();
  if (!user.credits?.monthlyResetAt || new Date(user.credits.monthlyResetAt) <= now) {
    const quota = await monthlyQuotaFor(user);
    user.credits = {
      monthly: quota,
      purchased: user.credits?.purchased || 0,
      monthlyResetAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
    };
    await user.save();
    await log(userId, { type: "grant_monthly", amount: quota }, user.credits);
  }
  return user;
};

export const getBalance = async (userId) => {
  const user = await ensureMonthlyCredits(userId);
  if (!user) return null;
  return {
    monthly: user.credits.monthly,
    purchased: user.credits.purchased,
    total: user.credits.monthly + user.credits.purchased,
    monthlyResetAt: user.credits.monthlyResetAt,
  };
};

// Débite le coût d'une action. Lève une erreur 402 si le solde est insuffisant.
// Débit atomique (conditions dans la requête) : jamais de solde négatif.
export const spendCredits = async (userId, action) => {
  const costs = await getCreditCosts();
  const cost = Number(costs[action]);
  if (!Number.isFinite(cost) || cost <= 0) return { cost: 0 };

  await ensureMonthlyCredits(userId);

  // 1er essai : tout prendre sur les crédits mensuels.
  let updated = await User.findOneAndUpdate(
    { _id: userId, "credits.monthly": { $gte: cost } },
    { $inc: { "credits.monthly": -cost } },
    { new: true, select: "credits" }
  );

  if (!updated) {
    // 2e essai : mensuels d'abord, le reste sur les achetés.
    const user = await User.findById(userId).select("credits");
    const monthly = user?.credits?.monthly || 0;
    const fromPurchased = cost - monthly;
    updated = await User.findOneAndUpdate(
      {
        _id: userId,
        "credits.monthly": monthly,
        "credits.purchased": { $gte: fromPurchased },
      },
      { $set: { "credits.monthly": 0 }, $inc: { "credits.purchased": -fromPurchased } },
      { new: true, select: "credits" }
    );
  }

  if (!updated) {
    const balance = await getBalance(userId);
    const err = new Error(
      `Crédits insuffisants (coût : ${cost}, solde : ${balance?.total ?? 0}). Rechargez vos crédits depuis votre profil.`
    );
    err.statusCode = 402;
    err.creditShortage = { cost, balance };
    throw err;
  }

  await log(userId, { type: "spend", action, amount: -cost }, updated.credits);
  return { cost };
};

// Rembourse après un échec TECHNIQUE (sur le solde acheté : jamais perdu).
export const refundCredits = async (userId, action, cost, note = "échec technique") => {
  if (!cost || cost <= 0) return;
  const updated = await User.findByIdAndUpdate(
    userId,
    { $inc: { "credits.purchased": cost } },
    { new: true, select: "credits" }
  );
  await log(userId, { type: "refund", action, amount: cost, note }, updated?.credits);
};

// Ajoute des crédits achetés (webhook/relecture de paiement encaissé).
export const addPurchasedCredits = async (userId, amount, reference) => {
  const updated = await User.findByIdAndUpdate(
    userId,
    { $inc: { "credits.purchased": amount } },
    { new: true, select: "credits" }
  );
  await log(userId, { type: "purchase", amount, reference }, updated?.credits);
};

// Au changement d'abonnement : recharge immédiate au quota de la nouvelle offre.
export const resetMonthlyToPlan = async (userId) => {
  const user = await User.findById(userId).select("credits subscription");
  if (!user) return;
  const quota = await monthlyQuotaFor(user);
  user.credits = {
    monthly: quota,
    purchased: user.credits?.purchased || 0,
    monthlyResetAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  };
  await user.save();
  await log(userId, { type: "grant_monthly", amount: quota, note: "changement d'offre" }, user.credits);
};
