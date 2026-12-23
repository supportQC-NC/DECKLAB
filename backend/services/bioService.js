// backend/services/bioService.js — amélioration de bio par IA (EPK — DEC-049).
// Reformule la bio du DJ à partir de SON profil réel : jamais de faits inventés.
import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5";

const buildBio = async (user, language) => {
  if (!process.env.CLAUDE_KEY) {
    const error = new Error("Service IA non configuré (CLAUDE_KEY manquante côté serveur)");
    error.statusCode = 503;
    throw error;
  }
  const profile = user.profile || {};
  if (!profile.bio && !profile.artistName && !(profile.musicStyles || []).length) {
    const error = new Error("Remplissez d'abord votre profil (bio, styles…) pour que l'IA ait matière à travailler");
    error.statusCode = 400;
    throw error;
  }

  const lang = language === "en" ? "anglais" : "français";
  const prompt = `Tu es un rédacteur spécialisé dans les press kits de DJs.

Voici les informations RÉELLES du profil (n'invente RIEN d'autre — pas de dates, chiffres, lieux ou références non fournis) :
- Nom d'artiste : ${profile.artistName || user.name}
- Bio actuelle : ${profile.bio || "(vide)"}
- Styles : ${(profile.musicStyles || []).join(", ") || "(non renseignés)"}
- Expérience : ${profile.experienceYears ?? "?"} an(s)
- Zone d'activité : ${[profile.city, profile.country, profile.activityZone].filter(Boolean).join(", ") || "(non renseignée)"}
- Références : ${profile.references || "(aucune fournie)"}
- Mobilité internationale : ${profile.willTravel ? "oui" : "non précisée"}

Rédige en ${lang} une bio professionnelle de press kit : 2 courts paragraphes (120-180 mots au total), troisième personne, ton confiant mais sobre, sans superlatifs creux ni clichés ("faire vibrer les foules"…). Réponds UNIQUEMENT avec le texte de la bio, sans titre ni commentaire.`;

  const client = new Anthropic({ apiKey: process.env.CLAUDE_KEY });
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1000,
    messages: [{ role: "user", content: prompt }],
  });
  if (response.stop_reason === "refusal") {
    const error = new Error("L'IA a refusé cette demande.");
    error.statusCode = 422;
    throw error;
  }
  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("")
    .trim();
  if (!text) throw new Error("Réponse IA vide");
  return { bio: text };
};

export default buildBio;
