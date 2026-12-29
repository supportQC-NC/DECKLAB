// backend/scripts/seedCoursesPack2.js
// Amorce le pack 2 de cours DJ (DEC-076) : Effets, Préparation, Stems,
// Performance pads, Carrière. Jamais d'écrasement : l'admin prime.
// Usage : npm run academy:seed:pack2
import "../loadEnv.js";
import "../config/dnsFix.js";
import mongoose from "mongoose";
import Course from "../models/CourseModel.js";
import User from "../models/UserModel.js";

import coursEffets from "../data/coursEffets.js";
import coursPreparation from "../data/coursPreparation.js";
import coursStems from "../data/coursStems.js";
import coursFingerDrumming from "../data/coursFingerDrumming.js";
import coursCarriere from "../data/coursCarriere.js";

const COURSES = [
  coursEffets,
  coursPreparation,
  coursStems,
  coursFingerDrumming,
  coursCarriere,
];

try {
  await mongoose.connect(process.env.MONGO_URI);

  const author = await User.findOne({ role: "superadmin" });
  if (!author) {
    console.error("Aucun superadmin trouvé pour signer les cours.");
    process.exit(1);
  }

  let created = 0;
  for (const courseData of COURSES) {
    const existing = await Course.findOne({ slug: courseData.slug });
    if (existing) {
      console.log(`= ${courseData.slug} déjà présent (conservé).`);
      continue;
    }
    const course = await Course.create({
      ...courseData,
      createdBy: author._id,
      publishedAt: courseData.status === "published" ? new Date() : undefined,
    });
    created++;
    console.log(
      `✅ « ${course.title} » — ${course.lessons.length} leçons, statut ${course.status}.`
    );
  }
  console.log(`\n${created} cours créé(s), ${COURSES.length - created} déjà présent(s).`);
  process.exit(0);
} catch (error) {
  console.error(`Erreur : ${error.message}`);
  process.exit(1);
}
