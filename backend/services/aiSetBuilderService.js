// backend/services/aiSetBuilderService.js — AI Set Builder (DEC-023).
// Appelle Claude (SDK officiel) côté serveur uniquement : la clé CLAUDE_KEY
// ne quitte jamais le backend. L'IA ordonne les morceaux FOURNIS, sans en
// inventer, et explique chaque transition.
import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5";

const buildPrompt = (tracks, { durationMinutes, vibe, language }) => {
  const lang = language === "en" ? "anglais" : "français";
  const list = tracks
    .map(
      (t, i) =>
        `${i + 1}. "${t.title}" — ${t.bpm} BPM, clé ${t.key}${
          t.energy ? `, énergie ${t.energy}/10` : ""
        }`
    )
    .join("\n");

  return `Tu es un DJ professionnel expert en construction de sets et en mix harmonique (système Camelot).

Voici les morceaux disponibles (liste fermée — n'en invente ou n'en ajoute AUCUN, n'en retire aucun) :
${list}

Contexte du set :
- Durée visée : ${durationMinutes ? `${durationMinutes} minutes` : "non précisée"}
- Ambiance souhaitée : ${vibe || "non précisée — progression classique montée en énergie"}

Construis l'ordre de passage idéal en t'appuyant sur :
- la compatibilité harmonique Camelot (même clé, ±1, relative A/B, energy boost +2, quinte +7) ;
- la proximité des BPM (transitions fluides) ;
- une progression d'énergie cohérente avec l'ambiance demandée.

Réponds UNIQUEMENT avec un objet JSON valide (aucun texte avant ou après), avec les textes rédigés en ${lang} :
{
  "commentary": "commentaire global sur la construction du set (3-4 phrases)",
  "set": [
    {
      "position": 1,
      "title": "titre exact fourni",
      "bpm": 0,
      "key": "clé fournie",
      "energy": 0,
      "whyHere": "pourquoi ce morceau à cette place (1 phrase)",
      "transitionToNext": "conseil concret de transition vers le morceau suivant : technique, moment, EQ, durée (1-2 phrases) — null pour le dernier"
    }
  ],
  "warnings": ["avertissement éventuel (clé invalide, gros saut de BPM…)"]
}
Le champ "energy" est ton estimation 1-10 de l'énergie du morceau à cette place du set (respecte l'énergie fournie quand elle existe).`;
};

// Extrait le premier objet JSON de la réponse (tolère du texte parasite).
const parseJson = (text) => {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("Réponse IA sans JSON");
  return JSON.parse(text.slice(start, end + 1));
};

const buildSet = async (tracks, options) => {
  if (!process.env.CLAUDE_KEY) {
    const error = new Error(
      "Service IA non configuré (CLAUDE_KEY manquante côté serveur)"
    );
    error.statusCode = 503;
    throw error;
  }

  const client = new Anthropic({ apiKey: process.env.CLAUDE_KEY });

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 16000,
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

  const plan = parseJson(text);
  if (!Array.isArray(plan.set) || plan.set.length === 0) {
    throw new Error("Réponse IA invalide");
  }

  // Garde-fou honnêteté : l'IA ne doit renvoyer QUE des titres fournis.
  const provided = new Set(tracks.map((t) => t.title.trim().toLowerCase()));
  plan.set = plan.set.filter((item) =>
    provided.has(String(item.title || "").trim().toLowerCase())
  );

  return {
    plan,
    usage: {
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
    },
  };
};

export default buildSet;
