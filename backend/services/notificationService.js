import Notification from "../models/NotificationModel.js";
import { emitUserEvent } from "./realtimeService.js";
import { sendPushToUser } from "./pushService.js";

// Jamais bloquant : un échec de notification ne doit pas casser l'action.
export const notify = async (userId, { type, title, link }) => {
  try {
    await Notification.create({ user: userId, type, title, link });
    emitUserEvent(userId); // temps réel (IDEA-021) : badge mis à jour aussitôt
    // Push web (DEC-082) : no-op tant que web-push/VAPID ne sont pas en place.
    // Le type transite pour le filtre de préférences par catégorie (DEC-083).
    sendPushToUser(userId, { title, link, type }).catch(() => {});
  } catch (error) {
    console.error(`[notif] échec: ${error.message}`);
  }
};

export const notifyMany = async (userIds, payload) => {
  await Promise.all(userIds.map((id) => notify(id, payload)));
};

// Envoi EN MASSE (audit 2026-12-30, §3.2) : une seule écriture insertMany au
// lieu de N créations séquentielles — les alertes SOS écrivaient jusqu'à
// 500 documents un par un. Jamais bloquant, comme notify.
export const notifyBulk = async (userIds, { type, title, link }) => {
  if (!userIds?.length) return;
  try {
    await Notification.insertMany(
      userIds.map((user) => ({ user, type, title, link })),
      { ordered: false }
    );
    userIds.forEach((id) => emitUserEvent(id));
    userIds.forEach((id) => sendPushToUser(id, { title, link, type }).catch(() => {}));
  } catch (error) {
    console.error(`[notif] échec bulk: ${error.message}`);
  }
};
