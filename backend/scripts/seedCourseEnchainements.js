// backend/scripts/seedCourseEnchainements.js
// Amorce le cours « Enchaînements & phrasé musical » (DEC-024) s'il n'existe
// pas. Jamais d'écrasement : les modifications faites dans l'admin priment.
// Usage : npm run academy:seed
import "../loadEnv.js";
import "../config/dnsFix.js";
import mongoose from "mongoose";
import Course from "../models/CourseModel.js";
import User from "../models/UserModel.js";
import courseData from "../data/coursEnchainements.js";

try {
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await Course.findOne({ slug: courseData.slug });
  if (existing) {
    console.log(`= ${courseData.slug} déjà présent (conservé).`);
    process.exit(0);
  }

  const author = await User.findOne({ role: "superadmin" });
  if (!author) {
    console.error("Aucun superadmin trouvé pour signer le cours.");
    process.exit(1);
  }

  const course = await Course.create({
    ...courseData,
    createdBy: author._id,
    publishedAt: courseData.status === "published" ? new Date() : undefined,
  });
  console.log(
    `✅ Cours créé : « ${course.title} » — ${course.lessons.length} leçons, statut ${course.status}.`
  );
  process.exit(0);
} catch (error) {
  console.error(`Erreur : ${error.message}`);
  process.exit(1);
}
