import User from "../models/UserModel.js";
import { notify } from "./notificationService.js";

// Vérification périodique des abonnements (DEC-028) :
// rappel 3 jours avant échéance, expiration automatique ensuite.
export const checkSubscriptions = async () => {
  try {
    const now = new Date();
    const inThreeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    const expiring = await User.find({
      "subscription.status": "active",
      "subscription.until": { $gt: now, $lte: inThreeDays },
      "subscription.reminded": { $ne: true },
    }).select("subscription");
    for (const user of expiring) {
      await notify(user._id, {
        type: "subscription",
        title: `⏳ Votre abonnement expire le ${new Date(user.subscription.until).toLocaleDateString("fr-FR")} — renouvelez-le depuis votre profil.`,
        link: "/profile",
      });
      await User.updateOne({ _id: user._id }, { "subscription.reminded": true });
    }

    const expired = await User.find({
      "subscription.status": "active",
      "subscription.until": { $lte: now },
    }).select("subscription");
    for (const user of expired) {
      await User.updateOne({ _id: user._id }, { "subscription.status": "none" });
      await notify(user._id, {
        type: "subscription",
        title: "❌ Votre abonnement a expiré. Renouvelez-le pour retrouver vos avantages.",
        link: "/profile",
      });
    }

    if (expiring.length || expired.length) {
      console.log(`[abonnements] rappels: ${expiring.length}, expirés: ${expired.length}`);
    }
  } catch (error) {
    console.error(`[abonnements] vérification échouée: ${error.message}`);
  }
};

export const startSubscriptionScheduler = () => {
  checkSubscriptions(); // au démarrage
  setInterval(checkSubscriptions, 6 * 60 * 60 * 1000); // puis toutes les 6 h
};
