// scripts/seedPromoTargets.js — amorce de l'annuaire Promo Studio (DEC-081).
// UNIQUEMENT des plateformes et médias réels avec leurs pages PUBLIQUES
// officielles d'envoi de démos / contact — aucun e-mail inventé : les
// contacts e-mail sont ajoutés par l'admin au cas par cas.
// Upsert par (name) : n'écrase jamais l'existant. Usage : npm run promo:seed
import "../loadEnv.js";
import mongoose from "mongoose";
import PromoTarget from "../models/PromoTargetModel.js";
import User from "../models/UserModel.js";

const TARGETS = [
  {
    name: "LabelRadar",
    type: "platform",
    styles: ["électro", "house", "techno", "bass"],
    country: "International",
    website: "https://www.labelradar.com/",
    submitUrl: "https://www.labelradar.com/",
    notes: "Plateforme officielle d'envoi de démos vers des dizaines de labels (dont Armada, Monstercat…).",
  },
  {
    name: "SubmitHub",
    type: "platform",
    styles: ["tous styles"],
    country: "International",
    website: "https://www.submithub.com/",
    submitUrl: "https://www.submithub.com/",
    notes: "Pitch direct vers blogs, playlists Spotify, chaînes YouTube et labels — réponses garanties sur les crédits premium.",
  },
  {
    name: "Groover",
    type: "platform",
    styles: ["tous styles"],
    country: "France",
    website: "https://groover.co/",
    submitUrl: "https://groover.co/",
    notes: "Plateforme française : médias, radios, labels et playlisters — réponse garantie sous 7 jours.",
  },
  {
    name: "Spinnin' Records — Demodrop",
    type: "label",
    styles: ["dance", "house", "tech house", "big room"],
    country: "Pays-Bas",
    website: "https://www.spinninrecords.com/",
    submitUrl: "https://www.spinninrecords.com/demodrop",
    notes: "Portail officiel de démos du label. Viser les sous-labels selon le style.",
  },
  {
    name: "Tsugi",
    type: "media",
    styles: ["électro", "club", "techno"],
    country: "France",
    website: "https://www.tsugi.fr/",
    submitUrl: "https://www.tsugi.fr/",
    notes: "Magazine français des musiques électroniques — contact rédaction via le site.",
  },
  {
    name: "Mixmag",
    type: "media",
    styles: ["club", "house", "techno"],
    country: "Royaume-Uni",
    website: "https://mixmag.net/",
    submitUrl: "https://mixmag.net/",
    notes: "Média international de la culture club — contacts rédaction via le site.",
  },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const admin = await User.findOne({ role: { $in: ["superadmin", "admin"] } })
    .sort({ role: -1 })
    .select("_id");
  let created = 0;
  for (const target of TARGETS) {
    const result = await PromoTarget.updateOne(
      { name: target.name },
      { $setOnInsert: { ...target, addedBy: admin?._id } },
      { upsert: true }
    );
    if (result.upsertedCount) created += 1;
  }
  console.log(`✅ Promo Studio : ${created} cible(s) créées sur ${TARGETS.length} (existantes préservées).`);
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
