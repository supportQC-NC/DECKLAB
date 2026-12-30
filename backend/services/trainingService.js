// services/trainingService.js — programme d'entraînement personnalisé
// (CLAUDE.md §4.1, DEC-087). L'IA construit 4 semaines de pratique
// structurée selon le niveau, les objectifs et le temps disponible.
import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5";

const buildPrompt = ({ level, goals, hoursPerWeek, gear, language }) => {
  const lang = language === "en" ? "anglais" : "français";
  return `Tu es un coach DJ professionnel qui conçoit des programmes d'entraînement.

Profil de l'élève :
- Niveau déclaré : ${level}
- Objectifs : ${goals || "progresser globalement"}
- Temps disponible : ${hoursPerWeek} h par semaine
- Matériel : ${gear || "non précisé (contrôleur 2 voies supposé)"}

Conçois un programme de 4 SEMAINES progressif et RÉALISTE pour ce volume horaire :
- des exercices CONCRETS et mesurables (pas « travaille tes transitions » mais « 10 transitions EQ-only de 32 temps ») ;
- chaque semaine a un thème et 2-4 séances ; la somme des minutes par semaine respecte le temps disponible ;
- difficulté croissante ; la semaine 4 se termine par un livrable (set enregistré, routine filmée…).

Réponds UNIQUEMENT avec un objet JSON valide (aucun texte avant/après), textes en ${lang} :
{
  "summary": "lecture du profil et logique du programme (2-3 phrases)",
  "weeks": [
    {
      "theme": "thème de la semaine",
      "sessions": [
        { "title": "nom de la séance", "minutes": 0, "steps": ["étape concrète 1", "étape 2", "étape 3"] }
      ]
    }
  ],
  "deliverable": "le livrable final de la semaine 4 (1 phrase)",
  "tip": "un conseil de régularité adapté à ce profil (1 phrase)"
}
Exactement 4 entrées dans "weeks".`;
};

const parseJson = (text) => {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("Réponse IA sans JSON");
  return JSON.parse(text.slice(start, end + 1));
};

const buildTrainingProgram = async (options) => {
  if (!process.env.CLAUDE_KEY) {
    const error = new Error("Service IA non configuré (CLAUDE_KEY manquante côté serveur)");
    error.statusCode = 503;
    throw error;
  }
  const client = new Anthropic({ apiKey: process.env.CLAUDE_KEY });
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 8000,
    messages: [{ role: "user", content: buildPrompt(options) }],
  });
  if (response.stop_reason === "refusal") {
    const error = new Error("L'IA a refusé cette demande. Reformulez-la.");
    error.statusCode = 422;
    throw error;
  }
  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");
  const program = parseJson(text);
  if (!Array.isArray(program.weeks) || program.weeks.length === 0) {
    throw new Error("Réponse IA invalide");
  }
  return program;
};

export default buildTrainingProgram;
