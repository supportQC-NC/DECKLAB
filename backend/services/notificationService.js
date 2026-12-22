import Notification from "../models/NotificationModel.js";

// Jamais bloquant : un échec de notification ne doit pas casser l'action.
export const notify = async (userId, { type, title, link }) => {
  try {
    await Notification.create({ user: userId, type, title, link });
  } catch (error) {
    console.error(`[notif] échec: ${error.message}`);
  }
};

export const notifyMany = async (userIds, payload) => {
  await Promise.all(userIds.map((id) => notify(id, payload)));
};
