// backend/services/promoAiService.js — Promo Studio (DEC-081).
// Appelle Claude (SDK officiel) côté serveur uniquement : CLAUDE_KEY ne
// quitte jamais le backend. Deux générations : pitch d'outreach personnalisé
// par cible, et plan de communication réseaux (calendrier éditorial).
import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5";

// Extrait le premier objet JSON de la réponse (tolère du texte parasite).
const parseJson = (text) => {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("Réponse IA sans JSON");
  return JSON.parse(text.slice(start, end + 1));
};

const callClaude = async (prompt, maxTokens) => {
  const client = new Anthropic({ apiKey: process.env.CLAUDE_KEY });
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    messages: [{ role: "user", content: prompt }],
  });
  return parseJson(response.content.map((b) => b.text || "").join(""));
};

// Résumé du profil DJ injecté dans les prompts (données du compte DeckLab).
const profileBlock = (user) => {
  const p = user.profile || {};
  const socials = p.socials || {};
  return [
    `Nom d'artiste : ${p.artistName || user.name}`,
    p.bio ? `Bio : ${p.bio.slice(0, 600)}` : null,
    p.musicStyles?.length ? `Styles : ${p.musicStyles.join(", ")}` : null,
    p.city || p.country ? `Base : ${[p.city, p.country].filter(Boolean).join(", ")}` : null,
    p.experienceYears ? `Expérience : ${p.experienceYears} ans` : null,
    p.demoMixes?.length ? `Mixes démo : ${p.demoMixes.slice(0, 3).join(" · ")}` : null,
    Object.values(socials).some(Boolean)
      ? `Réseaux : ${Object.entries(socials)
          .filter(([, v]) => v)
          .map(([k, v]) => `${k}: ${v}`)
          .join(" · ")}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");
};

// Brief spécifique selon l'objectif de la campagne (DEC-081, itération 2).
const goalBrief = ({ goal, user, release, campaign, epkUrl }) => {
  const releaseBlock = `SORTIE À DÉFENDRE :
- Titre : ${release.title || campaign.name}
- Format : ${release.type || "single"}
- Date prévue : ${release.date ? new Date(release.date).toLocaleDateString("fr-FR") : "non fixée"}
- Liens d'écoute : ${release.links || "non fournis — prévoir un lien privé"}
- Description : ${release.description || "non fournie"}`;

  if (goal === "booking") {
    const p = user.profile || {};
    return `OBJECTIF : PLAQUETTE DE BOOKING — décrocher une date dans cet établissement / via cette agence.
L'e-mail est une mini-plaquette : qui est l'artiste, ce qu'il apporte à LEUR public, formats de sets possibles, et son press kit.
- Press kit (EPK) en ligne : ${epkUrl}
- Tarif indicatif : ${p.rateIndicative || "à discuter"}
- Disponibilités : ${p.availability || "sur demande"}
- Références : ${p.references || "voir EPK"}
${campaign.release?.description ? `- Note du DJ pour cette campagne : ${campaign.release.description}` : ""}`;
  }
  if (goal === "press") {
    return `OBJECTIF : PRESSE / INTERVIEW — proposer un angle éditorial à ce média (portrait, interview, chronique).
Propose UN angle concret et original tiré du parcours réel de l'artiste — pas « parlez de moi », mais « voici l'histoire ».
${releaseBlock}`;
  }
  if (goal === "playlist") {
    return `OBJECTIF : PLACEMENT PLAYLIST — convaincre ce curateur d'écouter et d'ajouter le titre.
Ultra court (80-120 mots) : les curateurs trient vite. Genre précis, ambiance, « for fans of », lien direct.
${releaseBlock}`;
  }
  return `OBJECTIF : PROMOUVOIR UNE SORTIE (signature label, diffusion, chronique).
${releaseBlock}`;
};

// ===== Pitch d'outreach personnalisé pour UNE cible =====
export const generatePitch = async ({ user, campaign, target, language = "fr", epkUrl }) => {
  const lang = language === "en" ? "anglais" : "français";
  const release = campaign.release || {};
  const prompt = `Tu es un attaché de presse musical senior, spécialisé musiques électroniques. Tu rédiges des e-mails d'outreach COURTS, personnels et crédibles — jamais de flatterie creuse ni de superlatifs vides. Un professionnel reçoit des dizaines de sollicitations par jour : va droit au but, montre que l'envoi est ciblé.

ARTISTE (données réelles de son profil DeckLab) :
${profileBlock(user)}

${goalBrief({ goal: campaign.goal || "release", user, release, campaign, epkUrl })}

DESTINATAIRE :
- Nom : ${target.name}
- Type : ${target.type}
- Styles couverts : ${target.styles?.join(", ") || "non précisés"}
- Pays : ${target.country || "non précisé"}
- Consignes connues : ${target.notes || "aucune"}

Règles impératives :
- N'INVENTE AUCUN fait sur l'artiste (pas de chiffres, de dates ou de références non fournis ci-dessus).
- Adapte le ton au type de destinataire (label = direct et pro ; média/blog = angle éditorial ; radio = diffusabilité ; curateur = placement playlist).
- 120 à 180 mots pour le corps, paragraphes courts, un seul appel à l'action clair.
- Si une information clé manque (lien d'écoute…), signale-le entre crochets [à compléter : …].

Réponds UNIQUEMENT avec un objet JSON valide, textes rédigés en ${lang} :
{
  "subject": "objet d'e-mail percutant et spécifique (max 80 caractères)",
  "subjectAlternatives": ["variante d'objet avec un angle différent", "seconde variante encore différente"],
  "body": "corps de l'e-mail, prêt à envoyer, signé du nom d'artiste",
  "followUp": "message de relance courtois (60-90 mots) à envoyer après 10-14 jours sans réponse"
}`;
  return callClaude(prompt, 1800);
};

// ===== Plan de communication réseaux (calendrier éditorial) =====
export const generatePlan = async ({ user, networks, weeks, context, language = "fr" }) => {
  const lang = language === "en" ? "anglais" : "français";
  const prompt = `Tu es un stratège social media spécialisé dans les artistes de musiques électroniques. Tu construis des calendriers éditoriaux RÉALISTES pour un artiste indépendant qui gère seul ses réseaux (pas une équipe) : 3 à 5 contenus par semaine maximum au total, réutilisation intelligente d'un même contenu entre plateformes.

ARTISTE (données réelles de son profil DeckLab) :
${profileBlock(user)}

MISSION :
- Réseaux ciblés : ${networks.join(", ")}
- Durée du plan : ${weeks} semaines
- Contexte / objectif : ${context || "développer son audience de façon régulière"}

Règles impératives :
- N'INVENTE AUCUN fait sur l'artiste. Les idées de contenu s'appuient sur ce qu'un DJ peut réellement filmer/poster (sessions de pratique, préparation, extraits de sets, coulisses, avis sur du matériel…).
- Chaque idée est CONCRÈTE et actionnable (pas « poster du contenu engageant »).
- Respecte les codes de chaque plateforme (formats verticaux courts pour TikTok/Reels, long pour YouTube…).

Réponds UNIQUEMENT avec un objet JSON valide, textes rédigés en ${lang} :
{
  "overview": "stratégie d'ensemble en 3-4 phrases (angle, fréquence, fil rouge)",
  "weeks": [
    {
      "week": 1,
      "theme": "thème de la semaine",
      "posts": [
        {
          "network": "nom du réseau (parmi ceux demandés)",
          "day": "jour conseillé (ex. mardi)",
          "idea": "idée de contenu concrète (1-2 phrases)",
          "format": "format (Reel 20s, carrousel, live, Short…)",
          "hashtags": ["3 à 5 hashtags pertinents"]
        }
      ]
    }
  ],
  "tips": ["3 à 5 conseils transverses adaptés à CET artiste"]
}`;
  return callClaude(prompt, 3500);
};
