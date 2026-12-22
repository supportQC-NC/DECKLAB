// backend/scripts/applySchoolUpdates.js
// (1) Ajoute les QCM aux leçons du cours « Enchaînements » (sans toucher au
// contenu) ; (2) applique les tarifs de lancement DEC-025 aux offres.
// Usage : npm run school:apply
import "../loadEnv.js";
import "../config/dnsFix.js";
import mongoose from "mongoose";
import Course from "../models/CourseModel.js";
import Plan from "../models/PlanModel.js";
import quizzes from "../data/quizEnchainements.js";

const PRICES = {
  free: 0,
  dj_plus: 9.99,
  dj_pro: 19.99,
  venue_free: 0,
  venue_premium: 49,
};

try {
  await mongoose.connect(process.env.MONGO_URI);

  // --- QCM ---
  const course = await Course.findOne({ slug: "enchainements-et-phrase-musical" });
  if (!course) {
    console.log("Cours introuvable — lancez npm run academy:seed d'abord.");
  } else {
    course.lessons.forEach((lesson, index) => {
      if (quizzes[index]) lesson.quiz = quizzes[index];
    });
    await course.save();
    console.log(
      `✅ QCM injectés : ${course.lessons.reduce((n, l) => n + l.quiz.length, 0)} questions sur ${course.lessons.length} leçons.`
    );
  }

  // --- Tarifs ---
  for (const [key, price] of Object.entries(PRICES)) {
    const plan = await Plan.findOne({ key });
    if (plan) {
      plan.priceMonthly = price;
      await plan.save();
      console.log(`€ ${key} → ${price} €/mois`);
    }
  }

  process.exit(0);
} catch (error) {
  console.error(`Erreur : ${error.message}`);
  process.exit(1);
}
