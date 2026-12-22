// backend/scripts/seedPlans.js
// Amorce les 5 offres du cadrage si elles n'existent pas (jamais d'écrasement :
// les modifications faites dans l'admin sont conservées).
// Usage : npm run plans:seed
import "../loadEnv.js";
import "../config/dnsFix.js";
import mongoose from "mongoose";
import Plan from "../models/PlanModel.js";
import plansData from "../data/plans.js";

try {
  await mongoose.connect(process.env.MONGO_URI);
  let created = 0;
  for (const plan of plansData) {
    const exists = await Plan.findOne({ key: plan.key });
    if (!exists) {
      await Plan.create(plan);
      created += 1;
      console.log(`+ ${plan.key}`);
    } else {
      console.log(`= ${plan.key} (déjà présent, conservé)`);
    }
  }
  console.log(`✅ Terminé — ${created} offre(s) créée(s).`);
  process.exit(0);
} catch (error) {
  console.error(`Erreur : ${error.message}`);
  process.exit(1);
}
