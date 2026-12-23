// backend/services/trialService.js — essai gratuit (refonte accueil) :
// configuration (admin : trial.days / trial.plan), unicité PAR E-MAIL à vie
// (registre TrialEmail, conservé après suppression du compte), activation.
import Setting from "../models/SettingModel.js";
import TrialEmail, { hashTrialEmail } from "../models/TrialEmailModel.js";

const DEFAULT_DAYS = 10;
const DEFAULT_PLAN = "dj_plus";

// Configuration de l'essai — 10 jours par défaut, 0 en admin pour désactiver.
export const getTrialConfig = async () => {
  const [days, plan] = await Promise.all([
    Setting.findOne({ key: "trial.days" }),
    Setting.findOne({ key: "trial.plan" }),
  ]);
  return {
    days: days?.value !== undefined && days?.value !== null ? Number(days.value) : DEFAULT_DAYS,
    plan: String(plan?.value || DEFAULT_PLAN),
  };
};

export const isTrialUsedForEmail = async (email) =>
  Boolean(await TrialEmail.exists({ emailHash: hashTrialEmail(email) }));

// Active l'essai sur un utilisateur (déjà chargé) et le sauvegarde.
// Jette une erreur claire (statusCode) si l'essai n'est pas possible.
export const activateTrial = async (user) => {
  const { days, plan } = await getTrialConfig();
  if (days <= 0) {
    const error = new Error("Aucune période d'essai n'est proposée actuellement");
    error.statusCode = 400;
    throw error;
  }
  if (user.subscription?.status === "active") {
    const error = new Error("Vous avez déjà un abonnement actif");
    error.statusCode = 400;
    throw error;
  }
  if (user.trialUsed || (await isTrialUsedForEmail(user.email))) {
    const error = new Error(
      "Cette adresse e-mail a déjà bénéficié d'un essai gratuit — choisissez une offre pour continuer"
    );
    error.statusCode = 409;
    throw error;
  }

  user.trialUsed = true;
  user.subscription = {
    plan,
    status: "active",
    since: new Date(),
    until: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
    lastPaymentRef: "TRIAL",
    reminded: false,
    reminded7: false,
    reminded1: false,
  };
  await user.save({ validateBeforeSave: false });

  // Registre durable : upsert (idempotent si double clic / requêtes parallèles).
  await TrialEmail.updateOne(
    { emailHash: hashTrialEmail(user.email) },
    { $setOnInsert: { usedAt: new Date(), plan, days } },
    { upsert: true }
  );

  return { days, plan, until: user.subscription.until };
};
