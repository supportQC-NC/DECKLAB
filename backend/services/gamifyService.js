import User from "../models/UserModel.js";
import { notify } from "./notificationService.js";

// Gamification (DEC-048) : XP, niveaux, badges, séries de jours actifs.
// Chaque événement est idempotent côté appelant (leçon validée une fois…).

export const LEVELS = [
  { key: "rookie", minXp: 0 },
  { key: "opening_act", minXp: 100 },
  { key: "selector", minXp: 300 },
  { key: "resident", minXp: 700 },
  { key: "headliner", minXp: 1500 },
  { key: "icon", minXp: 3000 },
];

export const levelFor = (xp) => {
  let current = LEVELS[0];
  for (const level of LEVELS) if (xp >= level.minXp) current = level;
  const index = LEVELS.indexOf(current);
  const next = LEVELS[index + 1] || null;
  return { ...current, index, nextMinXp: next?.minXp ?? null, nextKey: next?.key ?? null };
};

const BADGES = {
  first_lesson: "Première leçon validée",
  course_complete: "Première formation terminée",
  five_courses: "5 formations terminées",
  streak_7: "7 jours d'entraînement d'affilée",
  streak_30: "30 jours d'affilée",
  first_mix_report: "Premier mix analysé par l'IA",
  first_party: "Première soirée Live Requests",
  level_resident: "Niveau Resident atteint",
};
export const BADGE_KEYS = Object.keys(BADGES);

const today = () => new Date().toISOString().slice(0, 10);
const yesterday = () =>
  new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

// Enregistre un jour d'activité (série) — appelé par les événements XP.
const touchStreak = (user) => {
  const now = today();
  if (user.gamify.lastActivityDate === now) return false;
  user.gamify.streakDays =
    user.gamify.lastActivityDate === yesterday() ? user.gamify.streakDays + 1 : 1;
  user.gamify.lastActivityDate = now;
  return true;
};

const award = async (user, badgeKey, newBadges) => {
  if (!BADGES[badgeKey] || user.gamify.badges.includes(badgeKey)) return;
  user.gamify.badges.push(badgeKey);
  newBadges.push(badgeKey);
  await notify(user._id, {
    type: "gamify",
    title: `🏅 Badge débloqué : ${BADGES[badgeKey]}`,
    link: "/profile",
  });
};

// Ajoute de l'XP + met à jour série et badges. Ne lève jamais (non critique).
export const addXp = async (userId, amount, { badges = [] } = {}) => {
  try {
    const user = await User.findById(userId).select("gamify");
    if (!user) return;
    user.gamify = user.gamify || { xp: 0, streakDays: 0, badges: [] };

    const before = levelFor(user.gamify.xp);
    user.gamify.xp += Math.max(0, amount);
    touchStreak(user);

    const newBadges = [];
    for (const badge of badges) await award(user, badge, newBadges);
    if (user.gamify.streakDays >= 7) await award(user, "streak_7", newBadges);
    if (user.gamify.streakDays >= 30) await award(user, "streak_30", newBadges);

    const after = levelFor(user.gamify.xp);
    if (after.index > before.index) {
      if (after.key === "resident") await award(user, "level_resident", newBadges);
      await notify(user._id, {
        type: "gamify",
        title: `🚀 Niveau supérieur : ${after.key.replace("_", " ")} !`,
        link: "/profile",
      });
    }

    await user.save();
  } catch (error) {
    console.error(`[gamify] addXp: ${error.message}`);
  }
};
