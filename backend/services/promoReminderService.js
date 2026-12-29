// services/promoReminderService.js — rappels Promo Studio (DEC-081, it. 3).
// Passage quotidien : ① relances d'outreach dues (pitch envoyé il y a 10+
// jours, toujours sans réponse) ; ② rappel hebdomadaire de relevé followers
// pour les DJs qui suivent des comptes. Notifications in-app, jamais d'envoi
// d'e-mail automatique aux cibles (DEC-081 : le DJ garde la main).
import PromoCampaign from "../models/PromoCampaignModel.js";
import SocialAccount from "../models/SocialAccountModel.js";
import SocialSnapshot from "../models/SocialSnapshotModel.js";
import Notification from "../models/NotificationModel.js";
import { notify } from "./notificationService.js";

const DAY = 24 * 60 * 60 * 1000;

// ① Relances dues : items "sent" depuis 10+ jours, jamais notifiés.
const sweepFollowUps = async () => {
  const dueDate = new Date(Date.now() - 10 * DAY);
  const campaigns = await PromoCampaign.find({
    items: {
      $elemMatch: { status: "sent", sentAt: { $lte: dueDate }, followUpNotifiedAt: null },
    },
  }).select("user name items");

  let notified = 0;
  for (const campaign of campaigns) {
    const due = campaign.items.filter(
      (item) => item.status === "sent" && item.sentAt && item.sentAt <= dueDate && !item.followUpNotifiedAt
    );
    if (!due.length) continue;
    await notify(campaign.user, {
      type: "promo_followup",
      title: `⏰ ${due.length} relance(s) à envoyer — campagne « ${campaign.name} »`,
      link: "/promo",
    });
    due.forEach((item) => {
      item.followUpNotifiedAt = new Date();
    });
    await campaign.save();
    notified += due.length;
  }
  return notified;
};

// ② Rappel hebdo de relevé : comptes suivis mais aucun relevé depuis 7 jours
// (dédoublonné : pas de nouveau rappel si un a été envoyé il y a moins de 6 j).
const sweepSnapshotReminders = async () => {
  const userIds = await SocialAccount.distinct("user");
  let reminded = 0;
  for (const userId of userIds) {
    const [lastSnap, recentReminder] = await Promise.all([
      SocialSnapshot.findOne({ user: userId }).sort({ at: -1 }).select("at").lean(),
      Notification.exists({
        user: userId,
        type: "promo_snapshot",
        createdAt: { $gte: new Date(Date.now() - 6 * DAY) },
      }),
    ]);
    if (recentReminder) continue;
    if (lastSnap && lastSnap.at > new Date(Date.now() - 7 * DAY)) continue;
    await notify(userId, {
      type: "promo_snapshot",
      title: "📈 Pensez à votre relevé de followers de la semaine (30 secondes)",
      link: "/promo",
    });
    reminded += 1;
  }
  return reminded;
};

export const runPromoSweep = async () => {
  try {
    const followUps = await sweepFollowUps();
    const reminders = await sweepSnapshotReminders();
    if (followUps || reminders) {
      console.log(`[promoSweep] ${followUps} relance(s) signalées, ${reminders} rappel(s) de relevé.`);
    }
  } catch (error) {
    console.error(`[promoSweep] échec: ${error.message}`);
  }
};

// Un passage par jour, premier passage 15 minutes après le démarrage.
export const schedulePromoSweep = () => {
  setTimeout(() => {
    runPromoSweep();
    setInterval(runPromoSweep, DAY);
  }, 15 * 60 * 1000);
};
