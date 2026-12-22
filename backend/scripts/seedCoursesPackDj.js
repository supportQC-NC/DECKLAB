// backend/scripts/seedCoursesPackDj.js
// Amorce le pack de 7 cours DJ (DEC-036) s'ils n'existent pas déjà.
// Jamais d'écrasement : les modifications faites dans l'admin priment.
// Usage : npm run academy:seed:pack
import "../loadEnv.js";
import "../config/dnsFix.js";
import mongoose from "mongoose";
import Course from "../models/CourseModel.js";
import User from "../models/UserModel.js";

import coursBasesDjing from "../data/coursBasesDjing.js";
import coursBeatmatching from "../data/coursBeatmatching.js";
import coursMixerPropre from "../data/coursMixerPropre.js";
import coursMixHarmonique from "../data/coursMixHarmonique.js";
import coursMashup from "../data/coursMashup.js";
import coursMixerTousStyles from "../data/coursMixerTousStyles.js";
import coursMixerEnSoiree from "../data/coursMixerEnSoiree.js";

const COURSES = [
  coursBasesDjing,
  coursBeatmatching,
  coursMixerPropre,
  coursMixHarmonique,
  coursMashup,
  coursMixerTousStyles,
  coursMixerEnSoiree,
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
