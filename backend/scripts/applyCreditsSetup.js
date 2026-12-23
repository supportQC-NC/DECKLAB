// backend/scripts/applyCreditsSetup.js — Monétisation v2 (DEC-037) :
// crée l'offre Academy si absente et pose les quotas de crédits mensuels
// sur les offres qui n'en ont pas (les réglages admin existants priment).
// Usage : npm run credits:setup
import "../loadEnv.js";
import "../config/dnsFix.js";
import mongoose from "mongoose";
import Plan from "../models/PlanModel.js";
import plansData from "../data/plans.js";

const DEFAULT_MONTHLY = { free: 10, academy: 20, dj_plus: 60, dj_pro: 200 };

try {
  await mongoose.connect(process.env.MONGO_URI);

  // 1. Offre Academy (depuis le seed) si absente.
  const academyData = plansData.find((p) => p.key === "academy");
  const existingAcademy = await Plan.findOne({ key: "academy" });
  if (!existingAcademy) {
    await Plan.create(academyData);
    console.log("+ Offre Academy créée (prix à définir dans l'admin).");
  } else {
    console.log("= Offre Academy déjà présente (conservée).");
  }

  // 2. Quotas de crédits mensuels, uniquement s'ils ne sont pas déjà définis.
  for (const [key, monthlyCredits] of Object.entries(DEFAULT_MONTHLY)) {
    const plan = await Plan.findOne({ key });
    if (!plan) continue;
    if (plan.quotas?.monthlyCredits === undefined) {
      plan.quotas = { ...(plan.quotas || {}), monthlyCredits };
      plan.markModified("quotas");
      await plan.save();
      console.log(`~ ${key} : quotas.monthlyCredits = ${monthlyCredits}`);
    } else {
      console.log(`= ${key} : quota déjà défini (${plan.quotas.monthlyCredits}), conservé.`);
    }
  }

  console.log("✅ Configuration crédits appliquée.");
  process.exit(0);
} catch (error) {
  console.error(`Erreur : ${error.message}`);
  process.exit(1);
}
