// services/mashupService.js — Mashup Finder (CLAUDE.md §4.5, DEC-084).
// L'IA repère les paires compatibles (harmonie Camelot + BPM) PARMI les
// morceaux fournis — elle n'invente aucun titre — et propose la construction
// du mashup (rôles vocal/instrumental, montée vocale, drop).
import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5";

const buildPrompt = (tracks, { goal, language }) => {
  const lang = language === "en" ? "anglais" : "français";
  const list = tracks
    .map(
      (t, i) =>
        `${i + 1}. "${t.title}" — ${t.bpm} BPM, clé ${t.key}${
          t.kind ? `, type: ${t.kind}` : ""
        }`
    )
    .join("\n");

  return `Tu es un DJ-producteur expert en mashups et en mix harmonique (système Camelot).

Voici la bibliothèque disponible (liste FERMÉE — n'invente, n'ajoute et ne déforme AUCUN titre) :
${list}

Le champ "type" éventuel vaut : acapella (voix seule), instrumental, ou full (morceau complet).

Objectif du DJ : ${goal || "trouver les meilleurs mashups possibles dans cette bibliothèque"}

Règles d'évaluation de la compatibilité :
- Harmonie Camelot : même clé (parfait), ±1 (très bon), relative A/B (très bon), +2 energy boost (bon, à l'oreille), autres (déconseillé).
- BPM : écart ≤ 4 % idéal sans altération ; jusqu'à 8 % jouable au pitch ; au-delà, préciser le time-stretch nécessaire.
- Rôles : privilégier une acapella SUR un instrumental ; deux "full" exigent un travail d'EQ (préciser lequel).

Réponds UNIQUEMENT avec un objet JSON valide (aucun texte avant ou après), textes rédigés en ${lang}, 6 paires maximum, classées de la plus prometteuse à la moins sûre :
{
  "commentary": "lecture globale de la bibliothèque pour le mashup (2-3 phrases)",
  "pairs": [
    {
      "vocal": "titre exact fourni (la source voix/mélodie lead)",
      "instrumental": "titre exact fourni (la base)",
      "score": 0,
      "keyWork": "compatibilité harmonique et transposition éventuelle (ex. aucune / +1 demi-ton sur X)",
      "bpmWork": "alignement de tempo concret (ex. monter X de 124 à 126, soit +1,6 %)",
      "structure": "plan de construction : où poser la voix, montée vocale, drop, 2-3 phrases",
      "warning": "risque éventuel (null sinon)"
    }
  ],
  "tips": ["conseil général de production/mashup adapté à cette bibliothèque (2-3 entrées)"]
}
Le "score" est ta note de compatibilité de 1 à 10. Si AUCUNE paire n'est réellement compatible, renvoie "pairs": [] et explique pourquoi dans "commentary".`;
};

const parseJson = (text) => {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("Réponse IA sans JSON");
  return JSON.parse(text.slice(start, end + 1));
};

const findMashups = async (tracks, options) => {
  if (!process.env.CLAUDE_KEY) {
    const error = new Error("Service IA non configuré (CLAUDE_KEY manquante côté serveur)");
    error.statusCode = 503;
    throw error;
  }
  const client = new Anthropic({ apiKey: process.env.CLAUDE_KEY });
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 8000,
    messages: [{ role: "user", content: buildPrompt(tracks, options) }],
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
  const result = parseJson(text);
  if (!Array.isArray(result.pairs)) throw new Error("Réponse IA invalide");

  // Garde-fou honnêteté : uniquement des titres fournis.
  const provided = new Set(tracks.map((t) => t.title.trim().toLowerCase()));
  result.pairs = result.pairs.filter(
    (p) =>
      provided.has(String(p.vocal || "").trim().toLowerCase()) &&
      provided.has(String(p.instrumental || "").trim().toLowerCase())
  );
  return result;
};

export default findMashups;
