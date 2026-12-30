// services/promoReminderService.js — rappels Promo Studio (DEC-081, it. 3).
// Passage quotidien : ① relances d'outreach dues (pitch envoyé il y a 10+
// jours, toujours sans réponse) ; ② rappel hebdomadaire de relevé followers
// pour les DJs qui suivent des comptes. Notifications in-app, jamais d'envoi
// d'e-mail automatique aux cibles (DEC-081 : le DJ garde la main).
import mongoose from "mongoose";
import PromoCampaign from "../models/PromoCampaignModel.js";
import SocialAccount from "../models/SocialAccountModel.js";
import SocialSnapshot from "../models/SocialSnapshotModel.js";
import Notification from "../models/NotificationModel.js";
import User from "../models/UserModel.js";
import { notify } from "./notificationService.js";
import sendEmail from "../utils/sendEmail.js";
import { emailShell, emailButton } from "../utils/emailLayout.js";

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

// ③ Rapport hebdo « votre semaine promo » : envoyé s'il y a eu de l'activité
// (envois, relances ou relevés) — e-mail (opt-out emailPrefs.promoWeekly)
// + notification in-app, dédoublonné à 6 jours via les notifications.
const sweepWeeklyReports = async () => {
  const WEEK = 7 * DAY;
  const weekAgo = new Date(Date.now() - WEEK);
  const userIds = new Set([
    ...(await PromoCampaign.distinct("user")).map(String),
    ...(await SocialAccount.distinct("user")).map(String),
  ]);

  let sent = 0;
  for (const userId of userIds) {
    const recentReport = await Notification.exists({
      user: userId,
      type: "promo_report",
      createdAt: { $gte: new Date(Date.now() - 6 * DAY) },
    });
    if (recentReport) continue;

    // Activité de la semaine : envois/relances + état du pipeline.
    const [activity] = await PromoCampaign.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      { $unwind: "$items" },
      {
        $group: {
          _id: null,
          sends: { $sum: { $cond: [{ $gte: ["$items.sentAt", weekAgo] }, 1, 0] } },
          followUps: { $sum: { $cond: [{ $gte: ["$items.followUpSentAt", weekAgo] }, 1, 0] } },
          waiting: { $sum: { $cond: [{ $eq: ["$items.status", "sent"] }, 1, 0] } },
          replied: { $sum: { $cond: [{ $eq: ["$items.status", "replied"] }, 1, 0] } },
          signed: { $sum: { $cond: [{ $eq: ["$items.status", "signed"] }, 1, 0] } },
        },
      },
    ]);

    // Progression des followers : dernier relevé vs référence (≥ 7 jours).
    const accounts = await SocialAccount.find({ user: userId }).lean();
    const deltas = [];
    let hadSnapshotThisWeek = false;
    for (const account of accounts) {
      const series = await SocialSnapshot.find({ account: account._id })
        .sort({ at: 1 })
        .select("at followers")
        .lean();
      if (!series.length) continue;
      const latest = series[series.length - 1];
      if (new Date(latest.at) >= weekAgo) hadSnapshotThisWeek = true;
      const reference = [...series].reverse().find((s) => new Date(s.at) <= weekAgo);
      if (reference && latest.followers !== reference.followers) {
        const diff = latest.followers - reference.followers;
        deltas.push(`${account.platform} ${diff > 0 ? "+" : ""}${diff.toLocaleString("fr-FR")}`);
      }
    }

    const hasActivity =
      (activity?.sends || 0) + (activity?.followUps || 0) > 0 || hadSnapshotThisWeek;
    if (!hasActivity) continue;

    const user = await User.findById(userId).select("name email preferences emailPrefs").lean();
    if (!user) continue;

    const lang = user.preferences?.language === "en" ? "en" : "fr";
    const summary =
      lang === "en"
        ? `${activity?.sends || 0} pitch(es) sent, ${activity?.followUps || 0} follow-up(s), ${activity?.waiting || 0} awaiting reply, ${activity?.replied || 0} replied, ${activity?.signed || 0} signed${deltas.length ? ` · followers: ${deltas.join(", ")}` : ""}`
        : `${activity?.sends || 0} pitch(s) envoyés, ${activity?.followUps || 0} relance(s), ${activity?.waiting || 0} en attente de réponse, ${activity?.replied || 0} répondu(s), ${activity?.signed || 0} signé(s)${deltas.length ? ` · followers : ${deltas.join(", ")}` : ""}`;

    await notify(userId, {
      type: "promo_report",
      title: `📬 ${lang === "en" ? "Your promo week" : "Votre semaine promo"} : ${summary.slice(0, 150)}`,
      link: "/promo",
    });

    if (user.emailPrefs?.promoWeekly !== false) {
      const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";
      const title = lang === "en" ? "Your promo week on DeckLab" : "Votre semaine promo sur DeckLab";
      const rows = [
        [lang === "en" ? "Pitches sent" : "Pitchs envoyés", activity?.sends || 0],
        [lang === "en" ? "Follow-ups sent" : "Relances envoyées", activity?.followUps || 0],
        [lang === "en" ? "Awaiting reply" : "En attente de réponse", activity?.waiting || 0],
        [lang === "en" ? "Replied" : "Répondus", activity?.replied || 0],
        [lang === "en" ? "Signed" : "Signés 🎉", activity?.signed || 0],
      ]
        .map(
          ([label, value]) =>
            `<tr><td style="padding:6px 0;color:#555;font-family:Arial,sans-serif;font-size:14px;">${label}</td><td align="right" style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;font-weight:bold;">${value}</td></tr>`
        )
        .join("");
      const deltasHtml = deltas.length
        ? `<p style="font-family:Arial,sans-serif;font-size:14px;color:#333;">📈 ${lang === "en" ? "Followers this week" : "Followers cette semaine"} : <strong>${deltas.join(" · ")}</strong></p>`
        : "";
      try {
        await sendEmail({
          to: user.email,
          subject: `📬 ${title}`,
          html: emailShell(
            `<h2 style="font-family:Arial,sans-serif;color:#111;">${title}</h2>
             <p style="font-family:Arial,sans-serif;font-size:14px;color:#333;">${lang === "en" ? `Hey ${user.name}, here is your weekly recap:` : `Salut ${user.name}, voici votre récap de la semaine :`}</p>
             <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
             ${deltasHtml}
             ${emailButton(`${clientUrl}/promo`, lang === "en" ? "Open Promo Studio" : "Ouvrir Promo Studio")}`,
            { lang }
          ),
        });
      } catch (error) {
        console.error(`[promoSweep] e-mail rapport échoué (${user.email}): ${error.message}`);
      }
    }
    sent += 1;
  }
  return sent;
};

let lastSweep = null; // consommé par la page Santé admin
export const getPromoSweepStatus = () => lastSweep;

export const runPromoSweep = async () => {
  try {
    const followUps = await sweepFollowUps();
    const reminders = await sweepSnapshotReminders();
    const reports = await sweepWeeklyReports();
    lastSweep = { at: new Date(), followUps, reminders, reports };
    if (followUps || reminders || reports) {
      console.log(
        `[promoSweep] ${followUps} relance(s) signalées, ${reminders} rappel(s) de relevé, ${reports} rapport(s) hebdo.`
      );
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
