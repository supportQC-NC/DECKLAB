// backend/scripts/seedLegal.js — amorce les documents légaux (DEC-043)
// dans les Paramètres s'ils n'existent pas. Jamais d'écrasement : les
// textes édités dans l'admin priment. Usage : npm run legal:seed
import "../loadEnv.js";
import "../config/dnsFix.js";
import mongoose from "mongoose";
import Setting from "../models/SettingModel.js";
import { MENTIONS, CGU, CGV } from "../data/legalTemplates.js";

const DOCS = [
  { key: "legal.mentions", value: MENTIONS, description: "Mentions légales (markdown)" },
  { key: "legal.cgu", value: CGU, description: "Conditions générales d'utilisation (markdown)" },
  { key: "legal.cgv", value: CGV, description: "Conditions générales de vente (markdown)" },
];

try {
  await mongoose.connect(process.env.MONGO_URI);
  for (const doc of DOCS) {
    const exists = await Setting.findOne({ key: doc.key });
    if (exists) {
      console.log(`= ${doc.key} déjà présent (conservé).`);
      continue;
    }
    await Setting.create(doc);
    console.log(`+ ${doc.key} créé (modèle à compléter dans l'admin).`);
  }
  console.log("✅ Documents légaux amorcés.");
  process.exit(0);
} catch (error) {
  console.error(`Erreur : ${error.message}`);
  process.exit(1);
}
