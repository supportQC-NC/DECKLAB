// services/pushService.js — notifications push web (DEC-082).
// DÉFENSIF : web-push est importé dynamiquement — si le paquet n'est pas
// (encore) installé ou si les clés VAPID manquent, tout est silencieusement
// désactivé et l'application fonctionne normalement (notifications in-app).
// Clés : npm run push:keys → VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY dans .env.
import PushSubscription from "../models/PushSubscriptionModel.js";

let webPush = null;
let configured = false;
let loadTried = false;

const load = async () => {
  if (loadTried) return webPush;
  loadTried = true;
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) return null;
  try {
    const mod = await import("web-push");
    webPush = mod.default || mod;
    webPush.setVapidDetails(
      process.env.VAPID_SUBJECT || "mailto:contact@decklab.nc",
      process.env.VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    );
    configured = true;
    console.log("[push] web-push configuré — notifications push actives.");
  } catch {
    console.warn("[push] web-push non installé — push désactivé (in-app seul).");
  }
  return webPush;
};

export const isPushConfigured = async () => {
  await load();
  return configured;
};

// Catégorie de préférence par type de notification (DEC-083) — tout type
// inconnu tombe dans "system". L'in-app n'est jamais filtré, seul le push.
const CATEGORY_BY_TYPE = {
  gig: "booking",
  application: "booking",
  sos: "booking",
  message: "messages",
  community: "community",
  gamify: "community",
  crew: "community",
  friend: "community",
  promo_followup: "promo",
  promo_snapshot: "promo",
  promo_report: "promo",
};

// Envoie un push à TOUS les appareils d'un utilisateur. Jamais bloquant ;
// les abonnements morts (404/410) sont purgés au passage. Respecte les
// préférences par catégorie (User.pushPrefs — DEC-083).
export const sendPushToUser = async (userId, { title, link, type }) => {
  const wp = await load();
  if (!wp || !configured) return;
  try {
    const subscriptions = await PushSubscription.find({ user: userId }).lean();
    if (!subscriptions.length) return;
    const category = CATEGORY_BY_TYPE[type] || "system";
    const { default: User } = await import("../models/UserModel.js");
    const prefs = await User.findById(userId).select("pushPrefs").lean();
    if (prefs?.pushPrefs?.[category] === false) return;
    const payload = JSON.stringify({ title, link: link || "/" });
    await Promise.all(
      subscriptions.map((sub) =>
        wp
          .sendNotification(
            { endpoint: sub.endpoint, keys: sub.keys },
            payload,
            { TTL: 24 * 60 * 60 }
          )
          .catch(async (error) => {
            if (error.statusCode === 404 || error.statusCode === 410) {
              await PushSubscription.deleteOne({ _id: sub._id });
            }
          })
      )
    );
  } catch (error) {
    console.error(`[push] échec: ${error.message}`);
  }
};
