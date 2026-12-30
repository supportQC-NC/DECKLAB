// backend/services/mixReportService.js — Mix Analyzer v1 (DEC-039).
// Le navigateur mesure le mix localement (BPM, énergie, LUFS, écrêtage) ;
// Claude rédige le rapport d'amélioration personnalisé à partir de ces
// MÉTRIQUES uniquement (l'audio ne quitte jamais le navigateur).
import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5";

const fmtDuration = (sec) => {
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};

const buildPrompt = (metrics, language) => {
  const lang = language === "en" ? "anglais" : "français";
  const segments = metrics.segments
    .map(
      (s) =>
        `t=${Math.round(s.start / 60)}min énergie=${s.energyDb}dB bpm=${s.bpm ?? "?"}`
    )
    .join(" | ");

  return `Tu es un coach DJ professionnel qui analyse des mixes enregistrés.

Voici les MESURES OBJECTIVES d'un mix enregistré par un élève (mesurées localement, estimations honnêtes) :
- Durée : ${fmtDuration(metrics.durationSec)}
- Loudness intégré estimé : ${metrics.lufs ?? "inconnu"} LUFS
- Pic : ${metrics.peakDb} dBFS — Rapport pic/loudness (PLR) : ${metrics.plr ?? "inconnu"} dB
- Échantillons écrêtés : ${metrics.clipPct} %
- BPM principal estimé : ${metrics.bpmMain ?? "inconnu"} — Écart-type des BPM par segment : ${metrics.bpmStability ?? "inconnu"}
- Balance spectrale moyenne (part de l'énergie) : ${
    metrics.bands
      ? `basses(<150Hz)=${metrics.bands.lowPct}% médiums(150-2k)=${metrics.bands.midPct}% aigus(>2k)=${metrics.bands.highPct}%`
      : "non mesurée"
  }
- Évolution par segments (énergie RMS en dB et BPM estimé) : ${segments}

Rédige un rapport d'amélioration personnalisé en ${lang}, concret et bienveillant mais franc, STRICTEMENT fondé sur ces mesures (n'invente aucun détail que les mesures ne montrent pas — tu n'as pas entendu le mix). Analyse notamment : la gestion des niveaux (saturation, marge), la balance fréquentielle (basses envahissantes ou aigus agressifs d'après les pourcentages mesurés), la courbe d'énergie de la soirée (progression, trous, plateaux monotones), la cohérence des tempos (dérives, sauts), et donne des exercices précis pour progresser.

Réponds UNIQUEMENT avec un objet JSON valide (aucun texte avant/après) :
{
  "summary": "synthèse globale en 2-3 phrases",
  "score": 0,
  "strengths": ["point fort fondé sur une mesure précise (2-4 éléments)"],
  "issues": [
    { "title": "problème détecté", "detail": "explication fondée sur les mesures, avec les valeurs", "advice": "conseil concret pour le corriger" }
  ],
  "exercises": ["exercice d'entraînement précis (2-3 éléments)"]
}
"score" est une note sur 10 de la qualité TECHNIQUE mesurable (niveaux, énergie, tempo) — pas de la sélection musicale, que tu ne connais pas.`;
};

const parseJson = (text) => {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("Réponse IA sans JSON");
  return JSON.parse(text.slice(start, end + 1));
};

const buildMixReport = async (metrics, language) => {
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
    max_tokens: 8000,
    messages: [{ role: "user", content: buildPrompt(metrics, language) }],
  });

  if (response.stop_reason === "refusal") {
    const error = new Error("L'IA a refusé cette demande. Réessayez.");
    error.statusCode = 422;
    throw error;
  }

  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");

  const report = parseJson(text);
  if (!report.summary) throw new Error("Réponse IA invalide");
  return { report };
};

export default buildMixReport;
