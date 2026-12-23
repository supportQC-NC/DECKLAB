import Progress from "../models/ProgressModel.js";
import Course from "../models/CourseModel.js";
import User from "../models/UserModel.js";
import sendEmail from "../utils/sendEmail.js";

// E-mails de cycle de vie (DEC-042) — v1 : relance de progression Academy.
// Règles anti-spam strictes : cours commencé mais inactif depuis 7 jours,
// non terminé, au plus UN e-mail toutes les 3 semaines par progression,
// opt-out respecté (préférence utilisateur emailPrefs.lifecycle).

const clientUrl = () => process.env.CLIENT_URL || "http://localhost:3000";
const MAX_PER_RUN = 40; // ménage le SMTP à chaque passage

export const sendProgressReminders = async () => {
  try {
    const sevenDays = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const threeWeeks = new Date(Date.now() - 21 * 24 * 60 * 60 * 1000);

    const stale = await Progress.find({
      updatedAt: { $lt: sevenDays },
      $or: [{ lastReminderAt: { $exists: false } }, { lastReminderAt: { $lt: threeWeeks } }],
    })
      .limit(MAX_PER_RUN * 3)
      .populate("course", "title slug lessons status")
      .populate("user", "email name isActive isEmailVerified emailPrefs preferences");

    let sent = 0;
    for (const progress of stale) {
      if (sent >= MAX_PER_RUN) break;
      const { user, course } = progress;
      if (!user || !course || course.status !== "published") continue;
      if (!user.isActive || !user.isEmailVerified) continue;
      if (user.emailPrefs?.lifecycle === false) continue;
      const done = progress.completedLessons?.length || 0;
      if (!done || done >= course.lessons.length) continue; // jamais commencé ou déjà fini

      const en = user.preferences?.language === "en";
      const link = `${clientUrl()}/academy/${course.slug}`;
      const pct = Math.round((done / course.lessons.length) * 100);
      try {
        await sendEmail({
          to: user.email,
          subject: en
            ? `Your next lesson is waiting (${pct}% done) 🎧`
            : `Ta prochaine leçon t'attend (${pct} % du cours) 🎧`,
          html: en
            ? `<h2>Hey ${user.name},</h2><p>You're ${pct}% through <strong>${course.title}</strong> — the next lesson is unlocked and waiting.</p><p><a href="${link}">Continue the course</a></p><p style="color:#888;font-size:12px">You can turn these reminders off in your DeckLab profile preferences.</p>`
            : `<h2>Salut ${user.name},</h2><p>Tu en es à ${pct} % de <strong>${course.title}</strong> — ta prochaine leçon est débloquée et t'attend.</p><p><a href="${link}">Reprendre le cours</a></p><p style="color:#888;font-size:12px">Tu peux désactiver ces rappels dans les préférences de ton profil DeckLab.</p>`,
        });
        // updateOne : ne touche pas updatedAt du doc (sinon la relance se décale).
        await Progress.updateOne(
          { _id: progress._id },
          { lastReminderAt: new Date() },
          { timestamps: false }
        );
        sent++;
      } catch (error) {
        console.error(`[lifecycle] ${user.email}: ${error.message}`);
      }
      await new Promise((r) => setTimeout(r, 300));
    }
    if (sent) console.log(`[lifecycle] ${sent} relance(s) de progression envoyée(s)`);
  } catch (error) {
    console.error(`[lifecycle] relances échouées: ${error.message}`);
  }
};

export const startLifecycleScheduler = () => {
  // Premier passage 2 min après le démarrage, puis toutes les 12 h.
  setTimeout(sendProgressReminders, 2 * 60 * 1000);
  setInterval(sendProgressReminders, 12 * 60 * 60 * 1000);
};
