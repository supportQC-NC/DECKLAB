// controllers/accountSecurityController.js — RGPD & sécurité du compte
// (IDEA-028) : sessions actives, double authentification TOTP, export de
// toutes les données personnelles, suppression de compte en libre-service.
import crypto from "crypto";
import asyncHandler from "../middleware/asyncHandler.js";
import User from "../models/UserModel.js";
import { generateTotpSecret, verifyTotp, totpUri } from "../utils/totp.js";

// Codes de secours 2FA (IDEA-046) : 8 codes à usage unique, affichés UNE
// seule fois en clair, stockés hachés (sha256).
const hashCode = (code) => crypto.createHash("sha256").update(code).digest("hex");

export const generateBackupCodes = () =>
  Array.from({ length: 8 }, () => {
    const raw = crypto.randomBytes(4).toString("hex").toUpperCase();
    return `${raw.slice(0, 4)}-${raw.slice(4)}`;
  });

// Vérifie et CONSOMME un code de secours (true si valide).
export const consumeBackupCode = async (user, code) => {
  const given = hashCode(String(code).trim().toUpperCase());
  if (!(user.twoFactor?.backupCodes || []).includes(given)) return false;
  await User.updateOne(
    { _id: user._id },
    { $pull: { "twoFactor.backupCodes": given } }
  );
  return true;
};

// ============================== SESSIONS ==============================

// @desc    Mes sessions actives (la courante est repérée)
// @route   GET /api/users/profile/sessions
// @access  Privé
const getSessions = asyncHandler(async (req, res) => {
  res.json(
    (req.user.sessions || []).map((s) => ({
      jti: s.jti,
      ip: s.ip,
      userAgent: s.userAgent,
      createdAt: s.createdAt,
      lastSeenAt: s.lastSeenAt,
      current: s.jti === req.sessionJti,
    }))
  );
});

// @desc    Révoquer une session (déconnexion à distance)
// @route   DELETE /api/users/profile/sessions/:jti
// @access  Privé
const revokeSession = asyncHandler(async (req, res) => {
  await User.updateOne(
    { _id: req.user._id },
    { $pull: { sessions: { jti: String(req.params.jti) } } }
  );
  res.json({ message: "Session révoquée" });
});

// ============================== 2FA (TOTP) ==============================

// @desc    Préparer l'activation : secret + URL otpauth (QR affiché côté client)
// @route   POST /api/users/profile/2fa/setup
// @access  Privé
const setupTwoFactor = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+twoFactor.secret");
  if (user.twoFactor?.enabled) {
    res.status(400);
    throw new Error("La double authentification est déjà activée");
  }
  const secret = generateTotpSecret();
  user.twoFactor = { enabled: false, secret };
  await user.save({ validateBeforeSave: false });
  res.json({ secret, uri: totpUri(secret, user.email) });
});

// @desc    Activer la 2FA en vérifiant un premier code
// @route   POST /api/users/profile/2fa/verify
// @access  Privé
const enableTwoFactor = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+twoFactor.secret");
  if (!user.twoFactor?.secret) {
    res.status(400);
    throw new Error("Lancez d'abord la configuration");
  }
  if (!verifyTotp(user.twoFactor.secret, req.body.code)) {
    res.status(400);
    throw new Error("Code invalide — vérifiez l'heure de votre téléphone et réessayez");
  }
  // Codes de secours générés à l'activation : renvoyés en clair UNE fois.
  const backupCodes = generateBackupCodes();
  user.twoFactor.enabled = true;
  user.twoFactor.backupCodes = backupCodes.map(hashCode);
  await user.save({ validateBeforeSave: false });
  res.json({ enabled: true, backupCodes });
});

// @desc    Régénérer les codes de secours (code TOTP requis) — invalide les anciens
// @route   POST /api/users/profile/2fa/backup-codes
// @access  Privé
const regenerateBackupCodes = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+twoFactor.secret");
  if (!user.twoFactor?.enabled) {
    res.status(400);
    throw new Error("La double authentification n'est pas activée");
  }
  if (!verifyTotp(user.twoFactor.secret, req.body.code)) {
    res.status(400);
    throw new Error("Code invalide");
  }
  const backupCodes = generateBackupCodes();
  await User.updateOne(
    { _id: user._id },
    { $set: { "twoFactor.backupCodes": backupCodes.map(hashCode) } }
  );
  res.json({ backupCodes });
});

// @desc    Désactiver la 2FA (code requis)
// @route   POST /api/users/profile/2fa/disable
// @access  Privé
const disableTwoFactor = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+twoFactor.secret");
  if (!user.twoFactor?.enabled) {
    res.status(400);
    throw new Error("La double authentification n'est pas activée");
  }
  if (!verifyTotp(user.twoFactor.secret, req.body.code)) {
    res.status(400);
    throw new Error("Code invalide");
  }
  user.twoFactor = { enabled: false, secret: undefined };
  await user.save({ validateBeforeSave: false });
  res.json({ enabled: false });
});

// ============================== EXPORT RGPD ==============================

// @desc    Export de toutes mes données personnelles (JSON téléchargeable)
// @route   GET /api/users/profile/export
// @access  Privé
const exportMyData = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [
    { default: Progress },
    { default: Review },
    { default: Payment },
    { default: Application },
    { default: CreditTransaction },
    { default: StemJob },
    { default: Party },
    { default: Notification },
    { default: ContestEntry },
  ] = await Promise.all([
    import("../models/ProgressModel.js"),
    import("../models/ReviewModel.js"),
    import("../models/PaymentModel.js"),
    import("../models/ApplicationModel.js"),
    import("../models/CreditTransactionModel.js"),
    import("../models/StemJobModel.js"),
    import("../models/PartyModel.js"),
    import("../models/NotificationModel.js"),
    import("../models/ContestEntryModel.js"),
  ]);

  const user = await User.findById(userId).lean();
  // Jamais de secrets dans l'export.
  delete user.password;
  delete user.emailVerificationToken;
  delete user.resetPasswordToken;
  delete user.twoFactor;
  delete user.knownDevices;
  user.sessions = (user.sessions || []).length; // nombre seulement

  const [progress, reviews, payments, applications, credits, stems, parties, notifications, contestEntries] =
    await Promise.all([
      Progress.find({ user: userId }).lean(),
      Review.find({ author: userId }).lean(),
      Payment.find({ user: userId }).lean(),
      Application.find({ dj: userId }).lean(),
      CreditTransaction.find({ user: userId }).lean(),
      StemJob.find({ user: userId }).select("-__v").lean(),
      Party.find({ host: userId }).lean(),
      Notification.find({ user: userId }).lean(),
      ContestEntry.find({ user: userId }).lean(),
    ]);

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="decklab-donnees-${new Date().toISOString().slice(0, 10)}.json"`
  );
  res.json({
    exportedAt: new Date().toISOString(),
    account: user,
    academyProgress: progress,
    venueReviews: reviews,
    payments,
    gigApplications: applications,
    creditTransactions: credits,
    stemJobs: stems,
    liveRequestParties: parties,
    notifications,
    contestEntries,
  });
});

// ============================== SUPPRESSION ==============================

// @desc    Supprimer mon compte (mot de passe requis). Les contenus liés sont
//          supprimés ou anonymisés ; les paiements sont conservés anonymisés
//          (obligation comptable), les fiches établissements créées restent.
// @route   DELETE /api/users/profile
// @access  Privé
const deleteMyAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.matchPassword(String(req.body.password || "")))) {
    res.status(401);
    throw new Error("Mot de passe incorrect");
  }
  if (user.role === "superadmin") {
    res.status(403);
    throw new Error("Un super administrateur ne peut pas supprimer son compte ici");
  }

  const userId = user._id;
  const [
    { default: Progress },
    { default: Review },
    { default: Payment },
    { default: Application },
    { default: CreditTransaction },
    { default: StemJob },
    { default: Party },
    { default: PartyRequest },
    { default: Notification },
    { default: Follow },
    { default: Claim },
    { default: Venue },
    { recomputeVenueStats },
  ] = await Promise.all([
    import("../models/ProgressModel.js"),
    import("../models/ReviewModel.js"),
    import("../models/PaymentModel.js"),
    import("../models/ApplicationModel.js"),
    import("../models/CreditTransactionModel.js"),
    import("../models/StemJobModel.js"),
    import("../models/PartyModel.js"),
    import("../models/PartyRequestModel.js"),
    import("../models/NotificationModel.js"),
    import("../models/FollowModel.js"),
    import("../models/ClaimModel.js"),
    import("../models/VenueModel.js"),
    import("../services/reviewService.js"),
  ]);

  // Avis : supprimés (droit à l'effacement), puis statistiques recalculées.
  const reviewedVenues = await Review.find({ author: userId }).distinct("venue");
  await Review.deleteMany({ author: userId });
  for (const venueId of reviewedVenues) {
    await recomputeVenueStats(venueId).catch(() => {});
  }

  // Soirées Live Requests et leurs demandes.
  const partyIds = await Party.find({ host: userId }).distinct("_id");
  await PartyRequest.deleteMany({ party: { $in: partyIds } });
  await Party.deleteMany({ host: userId });

  await Promise.all([
    Progress.deleteMany({ user: userId }),
    Application.deleteMany({ dj: userId }),
    CreditTransaction.deleteMany({ user: userId }),
    StemJob.deleteMany({ user: userId }),
    Notification.deleteMany({ user: userId }),
    Follow.deleteMany({ user: userId }),
    Claim.deleteMany({ user: userId }),
    // Paiements conservés anonymisés (comptabilité) — plus de lien au compte.
    Payment.updateMany({ user: userId }, { $unset: { user: 1 } }),
    // Les fiches établissements restent (données d'intérêt public) sans lien.
    Venue.updateMany({ claimedBy: userId }, { $unset: { claimedBy: 1 } }),
  ]);

  // Essai gratuit déjà consommé : l'e-mail reste inscrit au registre (hachage
  // seul) pour empêcher un nouvel essai après suppression + réinscription.
  if (user.trialUsed) {
    const { default: TrialEmail, hashTrialEmail } = await import("../models/TrialEmailModel.js");
    await TrialEmail.updateOne(
      { emailHash: hashTrialEmail(user.email) },
      { $setOnInsert: { usedAt: new Date() } },
      { upsert: true }
    ).catch(() => {});
  }

  await User.deleteOne({ _id: userId });
  res.cookie("jwt", "", { httpOnly: true, expires: new Date(0) });
  res.json({ message: "Compte supprimé. Au revoir 👋" });
});

export {
  getSessions,
  revokeSession,
  setupTwoFactor,
  enableTwoFactor,
  disableTwoFactor,
  regenerateBackupCodes,
  exportMyData,
  deleteMyAccount,
};
