// backend/scripts/updateLessonStructures.js — injecte les schémas visuels de
// structure (blocs ```structure, DEC-029) dans les leçons du cours
// « enchaînements » déjà en base. Idempotent : une leçon qui contient déjà un
// bloc structure est laissée telle quelle (les éditions admin priment).
// Usage : node backend/scripts/updateLessonStructures.js
import "../loadEnv.js";
import "../config/dnsFix.js";
import mongoose from "mongoose";
import Course from "../models/CourseModel.js";
import courseData from "../data/coursEnchainements.js";

try {
  await mongoose.connect(process.env.MONGO_URI);
  const course = await Course.findOne({ slug: courseData.slug });
  if (!course) {
    console.log("Cours introuvable — lancez d'abord npm run academy:seed.");
    process.exit(0);
  }

  let updated = 0;
  for (const freshLesson of courseData.lessons) {
    if (!freshLesson.content.includes("```structure")) continue;
    const lesson = course.lessons.find((l) => l.title === freshLesson.title);
    if (!lesson || lesson.content.includes("```structure")) continue;
    lesson.content = freshLesson.content;
    updated += 1;
    console.log(`+ schéma ajouté : « ${lesson.title} »`);
  }

  if (updated) await course.save();
  console.log(updated ? `✅ ${updated} leçon(s) mise(s) à jour.` : "= rien à faire.");
  process.exit(0);
} catch (error) {
  console.error(`Erreur : ${error.message}`);
  process.exit(1);
}
