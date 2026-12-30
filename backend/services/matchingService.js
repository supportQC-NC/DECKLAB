import User from "../models/UserModel.js";
import sendEmail from "../utils/sendEmail.js";
import { notify } from "./notificationService.js";

// Matching offres ↔ DJs (DEC-046) : score simple et EXPLICABLE.
// À la publication d'une offre : alerte aux DJs pertinents (notification +
// e-mail opt-out). Côté pro : suggestions de DJs classées par score.

const clientUrl = () => process.env.CLIENT_URL || "http://localhost:3000";
const MIN_SCORE = 25;
const MAX_ALERTS = 50;

const norm = (value) => String(value || "").trim().toLowerCase();

// Score d'un DJ pour une offre, avec les raisons (transparence).
export const scoreDjForGig = (gig, venue, user) => {
  const profile = user.profile || {};
  let score = 0;
  const reasons = [];

  // Styles musicaux en commun (le critère roi).
  const gigStyles = (gig.musicStyles || []).map(norm).filter(Boolean);
  const djStyles = (profile.musicStyles || []).map(norm).filter(Boolean);
  const common = gigStyles.filter((s) => djStyles.includes(s));
  if (common.length) {
    score += Math.min(3, common.length) * 15;
    reasons.push(`styles: ${common.slice(0, 3).join(", ")}`);
  } else if (gigStyles.length && djStyles.length) {
    score -= 10; // profils clairement ailleurs
  }

  // Géographie.
  const sameCountry = venue?.country && norm(profile.country) === norm(venue.country);
  const sameCity = venue?.city && norm(profile.city) === norm(venue.city);
  if (sameCity) {
    score += 25;
    reasons.push(`même ville (${venue.city})`);
  } else if (sameCountry) {
    score += 15;
    reasons.push(`même pays (${venue.country})`);
  } else if (profile.willTravel) {
    score += 8;
    reasons.push("mobile à l'international");
  }

  // Expérience vs niveau recherché.
  const years = Number(profile.experienceYears) || 0;
  if (gig.level === "pro" && years >= 5) {
    score += 12;
    reasons.push(`${years} ans d'expérience`);
  } else if (gig.level === "confirmed" && years >= 2) {
    score += 10;
    reasons.push(`${years} ans d'expérience`);
  } else if (gig.level === "beginner") {
    score += 6;
  }

  // Profil soigné = candidat sérieux.
  if (profile.bio && (profile.demoMixes || []).length) {
    score += 6;
    reasons.push("profil complet avec démos");
  }

  return { score, reasons };
};

// Candidats potentiels : DJs actifs avec un profil exploitable.
// Audit §3.3 : requête bornée (.limit) et .lean() — elle chargeait toute la
// table des DJs en documents Mongoose à chaque publication d'offre.
const findCandidates = () =>
  User.find({
    role: "dj",
    isActive: true,
    isEmailVerified: true,
    "profile.musicStyles.0": { $exists: true },
  })
    .select("name email profile preferences emailPrefs isProfilePublic")
    .limit(1000)
    .lean();

// Classement pour l'écran pro « DJs suggérés » (profils publics uniquement).
export const suggestDjsForGig = async (gig, venue, limit = 12) => {
  const candidates = await findCandidates();
  return candidates
    .filter((u) => u.isProfilePublic)
    .map((u) => {
      const { score, reasons } = scoreDjForGig(gig, venue, u);
      return { user: u, score, reasons };
    })
    .filter((m) => m.score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((m) => ({
      _id: m.user._id,
      name: m.user.name,
      artistName: m.user.profile?.artistName,
      city: m.user.profile?.city,
      country: m.user.profile?.country,
      musicStyles: m.user.profile?.musicStyles || [],
      experienceYears: m.user.profile?.experienceYears,
      score: m.score,
      reasons: m.reasons,
    }));
};

// Alertes à la publication d'une offre — en arrière-plan, jamais bloquant.
export const alertMatchingDjs = (gig, venue) => {
  setImmediate(async () => {
    try {
      const candidates = await findCandidates();
      const matches = candidates
        .map((u) => ({ user: u, ...scoreDjForGig(gig, venue, u) }))
        .filter((m) => m.score >= MIN_SCORE)
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_ALERTS);

      const link = `${clientUrl()}/booking/${gig._id}`;
      const dateLabel = new Date(gig.date).toLocaleDateString("fr-FR");
      let sent = 0;
      for (const match of matches) {
        const { user } = match;
        await notify(user._id, {
          type: "gig",
          title: `🎧 Offre pour vous : ${gig.title} — ${venue.name} (${dateLabel})`,
          link: `/booking/${gig._id}`,
        });
        if (user.emailPrefs?.gigAlerts !== false) {
          const en = user.preferences?.language === "en";
          try {
            await sendEmail({
              to: user.email,
              subject: en
                ? `A gig matches your profile: ${gig.title}`
                : `Une offre correspond à votre profil : ${gig.title}`,
              html: en
                ? `<h2>Hey ${user.name},</h2><p><strong>${venue.name}</strong> (${venue.city}) is looking for a DJ on ${dateLabel} — this matches your profile (${match.reasons.join(" · ") || "style & area"}).</p><p><a href="${link}">See the gig and apply</a></p><p style="color:#888;font-size:12px">Turn these alerts off in your DeckLab profile preferences.</p>`
                : `<h2>Salut ${user.name},</h2><p><strong>${venue.name}</strong> (${venue.city}) cherche un DJ le ${dateLabel} — cette offre correspond à votre profil (${match.reasons.join(" · ") || "style & zone"}).</p><p><a href="${link}">Voir l'offre et candidater</a></p><p style="color:#888;font-size:12px">Désactivez ces alertes dans les préférences de votre profil DeckLab.</p>`,
            });
            sent++;
          } catch (error) {
            console.error(`[matching] ${user.email}: ${error.message}`);
          }
          await new Promise((r) => setTimeout(r, 250));
        }
      }
      console.log(
        `[matching] Offre « ${gig.title} » : ${matches.length} DJ(s) alertés (${sent} e-mails)`
      );
    } catch (error) {
      console.error(`[matching] alerte échouée: ${error.message}`);
    }
  });
};
