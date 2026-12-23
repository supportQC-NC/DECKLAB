// backend/services/coachService.js — Coach IA personnel (DEC-047).
// Claude reçoit le CONTEXTE RÉEL de l'élève (progression Academy, profil) et
// répond en coach DJ : plans d'entraînement, conseils, choix du prochain cours.
// La clé CLAUDE_KEY ne quitte jamais le serveur.
import Anthropic from "@anthropic-ai/sdk";
import Course from "../models/CourseModel.js";
import Progress from "../models/ProgressModel.js";

const MODEL = "claude-opus-5";
const MAX_HISTORY = 8;

// Contexte factuel de l'élève, construit côté serveur (jamais inventé).
const buildStudentContext = async (user) => {
  const [courses, progressList] = await Promise.all([
    Course.find({ status: "published" }).select("title slug level lessons.title lessons.duration"),
    Progress.find({ user: user._id }),
  ]);
  const progressMap = new Map(progressList.map((p) => [String(p.course), p]));

  const lines = courses.map((course) => {
    const progress = progressMap.get(String(course._id));
    const done = progress?.completedLessons?.length || 0;
    const total = course.lessons.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const next = done < total ? ` — prochaine leçon : « ${course.lessons[done]?.title} »` : "";
    return `- ${course.title} [${course.level}] : ${done}/${total} leçons (${pct} %)${next}`;
  });

  const profile = user.profile || {};
  return `PROFIL DE L'ÉLÈVE (données réelles DeckLab) :
- Nom : ${user.name}${profile.artistName ? ` (alias ${profile.artistName})` : ""}
- Expérience déclarée : ${profile.experienceYears ?? "non renseignée"} an(s)
- Styles travaillés : ${(profile.musicStyles || []).join(", ") || "non renseignés"}
- Matériel : ${profile.gear || "non renseigné"}

PROGRESSION DANS LES FORMATIONS DECKLAB :
${lines.join("\n") || "- Aucune formation commencée"}`;
};

const SYSTEM_RULES = `Tu es le Coach DJ personnel de DeckLab : un mentor expérimenté, concret, bienveillant mais franc.

Règles absolues :
- Tu t'appuies sur le CONTEXTE fourni (progression réelle, profil) — n'invente jamais une progression, un résultat ou un fait que le contexte ne contient pas.
- Tu restes dans ton domaine : DJing, mix, préparation musicale, matériel, carrière de DJ, formations DeckLab. Hors sujet → tu ramènes gentiment au DJing.
- Réponses courtes et actionnables (listes, exercices chronométrés) plutôt que théorie interminable.
- Quand c'est pertinent, renvoie vers les formations DeckLab (par leur titre) et les outils (roue Camelot, métronome, Mix Analyzer, séparation de stems, générateur de routines).
- Jamais de conseil médical, juridique ou financier au-delà de généralités de bon sens.`;

const buildCoach = async (user, message, history, language) => {
  if (!process.env.CLAUDE_KEY) {
    const error = new Error("Service IA non configuré (CLAUDE_KEY manquante côté serveur)");
    error.statusCode = 503;
    throw error;
  }

  const context = await buildStudentContext(user);
  const lang = language === "en" ? "Réponds en anglais." : "Réponds en français.";

  const messages = [
    ...history.slice(-MAX_HISTORY).map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.content || "").slice(0, 2000),
    })),
    { role: "user", content: String(message).slice(0, 2000) },
  ];

  const client = new Anthropic({ apiKey: process.env.CLAUDE_KEY });
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2000,
    system: `${SYSTEM_RULES}\n\n${context}\n\n${lang}`,
    messages,
  });

  if (response.stop_reason === "refusal") {
    const error = new Error("Le coach ne peut pas répondre à cette demande. Reformulez.");
    error.statusCode = 422;
    throw error;
  }

  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");
  if (!text.trim()) throw new Error("Réponse IA vide");
  return { reply: text };
};

export default buildCoach;
