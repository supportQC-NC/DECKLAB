import crypto from "crypto";
import asyncHandler from "../middleware/asyncHandler.js";
import User, { PUBLIC_ROLES } from "../models/UserModel.js";
import generateToken from "../utils/generateToken.js";
import sendEmail from "../utils/sendEmail.js";
import { buildEmail } from "../utils/emailTemplates.js";

const clientUrl = () => process.env.CLIENT_URL || "http://localhost:3000";

const publicProfile = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isEmailVerified: user.isEmailVerified,
  preferences: user.preferences,
  emailPrefs: user.emailPrefs,
  avatar: user.avatar,
  isProfilePublic: user.isProfilePublic,
  profile: user.profile,
  subscription: user.subscription,
  twoFactorEnabled: Boolean(user.twoFactor?.enabled),
});

// Champs simples du profil enrichi modifiables par l'utilisateur (DEC-026).
const PROFILE_FIELDS = [
  "artistName", "bio", "country", "city", "activityZone", "gear",
  "availability", "rateIndicative", "references",
];

// ===== Personnalisation de page DJ (IDEA-029) =====
// Les plans PAYANTS DJ (pas l'abonnement Academy, dédié à l'apprentissage)
// débloquent la personnalisation de la page publique.
const CUSTOMIZE_PLANS = ["dj_plus", "dj_pro"];
const paidDjPlan = (user) =>
  user?.subscription?.status === "active" &&
  CUSTOMIZE_PLANS.includes(user.subscription?.plan) &&
  (!user.subscription.until || new Date(user.subscription.until) > new Date())
    ? user.subscription.plan
    : null;

// Personnalisation renvoyée publiquement UNIQUEMENT tant que le plan est actif.
const publicCustomization = (user) => {
  const plan = paidDjPlan(user);
  if (!plan) return { plan: null };
  return {
    plan,
    headline: user.profile?.headline || "",
    accentColor: user.profile?.accentColor || "",
    cover: user.profile?.cover || "",
  };
};

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const sendVerificationEmail = async (user) => {
  const rawToken = user.getEmailVerificationToken();
  await user.save({ validateBeforeSave: false });
  const url = `${clientUrl()}/verify-email/${rawToken}`;
  const { subject, html } = buildEmail("verify", user.preferences?.language, {
    name: user.name,
    url,
  });
  await sendEmail({ to: user.email, subject, html });
};

// @desc    Inscription (rôles publics uniquement — DEC-015)
// @route   POST /api/users
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, language } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Nom, e-mail et mot de passe sont requis");
  }
  // Jamais de rôle administratif à l'inscription publique (CLAUDE.md §11).
  if (role && !PUBLIC_ROLES.includes(role)) {
    res.status(400);
    throw new Error("Type de compte invalide");
  }

  const existing = await User.findOne({ email: String(email).toLowerCase() });
  if (existing) {
    res.status(400);
    throw new Error("Un compte existe déjà avec cette adresse e-mail");
  }

  // Parrainage (IDEA-048) : le code ?ref= fixe le parrain À VIE (jamais
  // soi-même) — la récompense ne part qu'au premier abonnement payé.
  let referredBy;
  if (req.body.ref) {
    const sponsor = await User.findOne({
      referralCode: String(req.body.ref).trim().toUpperCase(),
    }).select("_id email");
    if (sponsor && sponsor.email !== String(email).toLowerCase()) {
      referredBy = sponsor._id;
    }
  }

  // Essai gratuit demandé à l'inscription (refonte accueil) : simple intention
  // ici — l'activation réelle a lieu à la vérification de l'e-mail, et le
  // service vérifie que l'adresse n'a JAMAIS eu d'essai (registre durable).
  const user = await User.create({
    name,
    email,
    password,
    role: role || "dj",
    trialRequested: Boolean(req.body.withTrial),
    referredBy,
    preferences: { language: language === "en" ? "en" : "fr" },
  });

  try {
    await sendVerificationEmail(user);
  } catch (error) {
    // SMTP en échec : on supprime le compte pour permettre une nouvelle
    // tentative propre (la vérification est bloquante — DEC-015).
    await user.deleteOne();
    console.error(`[auth] Envoi e-mail de vérification impossible: ${error.message}`);
    res.status(502);
    throw new Error(
      "Impossible d'envoyer l'e-mail de vérification. Réessayez plus tard."
    );
  }

  res.status(201).json({
    message:
      "Compte créé. Un e-mail de vérification vient de vous être envoyé.",
    email: user.email,
  });
});

// @desc    Vérification de l'adresse e-mail
// @route   PUT /api/users/verify-email/:token
// @access  Public
const verifyEmail = asyncHandler(async (req, res) => {
  const hashed = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    emailVerificationToken: hashed,
    emailVerificationExpire: { $gt: Date.now() },
  });

  if (!user) {
    res.status(400);
    throw new Error("Lien de vérification invalide ou expiré");
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpire = undefined;
  await user.save({ validateBeforeSave: false });

  // Essai demandé à l'inscription : activation maintenant que l'adresse est
  // vérifiée (une seule fois par e-mail — l'échec n'empêche pas la vérification).
  let trial = null;
  if (user.trialRequested && !user.trialUsed) {
    try {
      const { activateTrial } = await import("../services/trialService.js");
      trial = await activateTrial(user);
      const { resetMonthlyToPlan } = await import("../services/creditService.js");
      await resetMonthlyToPlan(user._id);
    } catch {
      trial = null; // e-mail déjà servi ou essai désactivé : compte gratuit.
    }
  }

  res.json({
    message: trial
      ? `Adresse e-mail vérifiée — votre essai gratuit de ${trial.days} jours est activé !`
      : "Adresse e-mail vérifiée. Vous pouvez vous connecter.",
    trial: trial ? { days: trial.days, plan: trial.plan, until: trial.until } : undefined,
  });
});

// @desc    Renvoi de l'e-mail de vérification
// @route   POST /api/users/resend-verification
// @access  Public
const resendVerification = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: String(email).toLowerCase() });

  // Réponse générique : ne révèle pas si l'adresse existe.
  if (user && !user.isEmailVerified) {
    await sendVerificationEmail(user);
  }
  res.json({
    message:
      "Si un compte non vérifié existe pour cette adresse, un e-mail vient d'être renvoyé.",
  });
});

// @desc    Connexion (refusée tant que l'e-mail n'est pas vérifié — DEC-015)
// @route   POST /api/users/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password, totp } = req.body;
  const user = await User.findOne({
    email: String(email || "").toLowerCase(),
  }).select("+password +twoFactor.secret +knownDevices");

  if (!user || !(await user.matchPassword(password || ""))) {
    res.status(401);
    throw new Error("E-mail ou mot de passe incorrect");
  }

  if (!user.isEmailVerified) {
    return res.status(403).json({
      message: "Adresse e-mail non vérifiée. Consultez votre boîte mail.",
      code: "EMAIL_NOT_VERIFIED",
    });
  }

  if (user.isActive === false) {
    res.status(403);
    throw new Error("Ce compte a été désactivé. Contactez le support.");
  }

  // Double authentification (IDEA-028) : le mot de passe seul ne suffit plus.
  // Accepte le code TOTP à 6 chiffres OU un code de secours (XXXX-XXXX).
  if (user.twoFactor?.enabled) {
    if (!totp) {
      return res.status(200).json({ code: "TOTP_REQUIRED" });
    }
    const { verifyTotp } = await import("../utils/totp.js");
    let valid = verifyTotp(user.twoFactor.secret, totp);
    if (!valid) {
      const withCodes = await User.findById(user._id).select("+twoFactor.backupCodes");
      const { consumeBackupCode } = await import("./accountSecurityController.js");
      valid = await consumeBackupCode(withCodes, totp);
    }
    if (!valid) {
      res.status(401);
      throw new Error("Code de double authentification invalide");
    }
  }

  // Session révocable (IDEA-028) : jti stocké en base, 10 sessions max.
  const jti = crypto.randomUUID();
  const userAgent = String(req.headers["user-agent"] || "").slice(0, 200);
  const ip = String(req.ip || "").slice(0, 60);
  user.sessions = [
    ...(user.sessions || []).slice(-9),
    { jti, ip, userAgent, createdAt: new Date(), lastSeenAt: new Date() },
  ];

  // Alerte « nouvel appareil » : empreinte du navigateur jamais vue.
  const deviceHash = crypto.createHash("sha256").update(userAgent).digest("hex");
  const isNewDevice =
    (user.knownDevices || []).length > 0 && !user.knownDevices.includes(deviceHash);
  if (!user.knownDevices?.includes(deviceHash)) {
    user.knownDevices = [...(user.knownDevices || []).slice(-19), deviceHash];
  }
  await user.save({ validateBeforeSave: false });

  if (isNewDevice) {
    const { subject, html } = buildEmail("loginAlert", user.preferences?.language, {
      name: user.name,
      date: new Date().toLocaleString("fr-FR"),
      userAgent,
      url: `${clientUrl()}/profile`,
    });
    sendEmail({ to: user.email, subject, html }).catch(() => {});
  }

  generateToken(res, user._id, jti);
  res.json(publicProfile(user));
});

// @desc    Déconnexion
// @route   POST /api/users/logout
// @access  Public
const logoutUser = asyncHandler(async (req, res) => {
  // Retire la session correspondante de la liste (IDEA-028).
  try {
    const token = req.cookies?.jwt;
    if (token) {
      const { default: jwt } = await import("jsonwebtoken");
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (decoded?.jti) {
        await User.updateOne(
          { _id: decoded.userId },
          { $pull: { sessions: { jti: decoded.jti } } }
        );
      }
    }
  } catch {
    // jeton déjà invalide : rien à retirer
  }
  res.cookie("jwt", "", { httpOnly: true, expires: new Date(0) });
  res.json({ message: "Déconnecté" });
});

// @desc    Profil de l'utilisateur connecté
// @route   GET /api/users/profile
// @access  Privé
const getUserProfile = asyncHandler(async (req, res) => {
  res.json(publicProfile(req.user));
});

// @desc    Mise à jour du profil (nom, langue, mot de passe)
// @route   PUT /api/users/profile
// @access  Privé
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  const { name, language, password, currentPassword, profile, isProfilePublic } =
    req.body;

  if (name) user.name = name;
  if (language) user.preferences.language = language === "en" ? "en" : "fr";
  if (isProfilePublic !== undefined) user.isProfilePublic = Boolean(isProfilePublic);
  // Opt-out des e-mails de cycle de vie (DEC-042) et alertes d'offres (DEC-046).
  if (req.body.emailLifecycle !== undefined) {
    user.emailPrefs = user.emailPrefs || {};
    user.emailPrefs.lifecycle = Boolean(req.body.emailLifecycle);
  }
  if (req.body.emailGigAlerts !== undefined) {
    user.emailPrefs = user.emailPrefs || {};
    user.emailPrefs.gigAlerts = Boolean(req.body.emailGigAlerts);
  }

  if (profile && typeof profile === "object") {
    user.profile = user.profile || {};
    PROFILE_FIELDS.forEach((f) => {
      if (profile[f] !== undefined) user.profile[f] = profile[f];
    });
    if (profile.experienceYears !== undefined) {
      user.profile.experienceYears = Number(profile.experienceYears) || 0;
    }
    if (profile.willTravel !== undefined) {
      user.profile.willTravel = Boolean(profile.willTravel);
    }
    if (profile.musicStyles !== undefined) {
      user.profile.musicStyles = Array.isArray(profile.musicStyles)
        ? profile.musicStyles
        : String(profile.musicStyles).split(",").map((v) => v.trim()).filter(Boolean);
    }
    ["demoMixes", "videos"].forEach((f) => {
      if (profile[f] !== undefined) {
        user.profile[f] = (Array.isArray(profile[f])
          ? profile[f]
          : String(profile[f]).split("\n")
        ).map((v) => String(v).trim()).filter(Boolean).slice(0, 10);
      }
    });
    if (profile.socials && typeof profile.socials === "object") {
      user.profile.socials = {
        instagram: String(profile.socials.instagram || "").trim(),
        soundcloud: String(profile.socials.soundcloud || "").trim(),
        youtube: String(profile.socials.youtube || "").trim(),
        website: String(profile.socials.website || "").trim(),
      };
    }
    // Personnalisation (IDEA-029) : appliquée seulement avec un plan payant
    // actif — l'effacement (valeur vide) reste toujours possible.
    const hasPaid = Boolean(paidDjPlan(user));
    ["headline", "accentColor"].forEach((f) => {
      if (profile[f] === undefined) return;
      const value = String(profile[f]).trim();
      if (!value || hasPaid) user.profile[f] = value;
    });
  }

  if (password) {
    if (!currentPassword || !(await user.matchPassword(currentPassword))) {
      res.status(401);
      throw new Error("Mot de passe actuel incorrect");
    }
    user.password = password;
    // Audit 2026-12-30 (faille #3) : changer le mot de passe révoque toutes
    // les AUTRES sessions — seule la session courante survit.
    user.sessions = (user.sessions || []).filter((s) => s.jti === req.sessionJti);
  }

  await user.save();
  res.json(publicProfile(user));
});

// @desc    Mot de passe oublié — envoie le lien de réinitialisation
// @route   POST /api/users/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: String(email || "").toLowerCase() });

  // Réponse générique : ne révèle pas si l'adresse existe.
  if (user) {
    const rawToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });
    const url = `${clientUrl()}/reset-password/${rawToken}`;
    const { subject, html } = buildEmail("reset", user.preferences?.language, {
      name: user.name,
      url,
    });
    try {
      await sendEmail({ to: user.email, subject, html });
    } catch (error) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });
      console.error(`[auth] Envoi e-mail de réinitialisation impossible: ${error.message}`);
      res.status(502);
      throw new Error("Impossible d'envoyer l'e-mail. Réessayez plus tard.");
    }
  }

  res.json({
    message:
      "Si un compte existe pour cette adresse, un e-mail de réinitialisation vient d'être envoyé.",
  });
});

// @desc    Réinitialisation du mot de passe
// @route   PUT /api/users/reset-password/:token
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  const hashed = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpire: { $gt: Date.now() },
  }).select("+password");

  if (!user) {
    res.status(400);
    throw new Error("Lien de réinitialisation invalide ou expiré");
  }
  if (!req.body.password) {
    res.status(400);
    throw new Error("Le nouveau mot de passe est requis");
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  // Audit 2026-12-30 (faille #3) : réinitialiser le mot de passe RÉVOQUE
  // toutes les sessions — si le compte était compromis, l'attaquant est
  // déconnecté immédiatement (son cookie de 30 jours devient inerte).
  user.sessions = [];
  await user.save();

  res.json({
    message: "Mot de passe réinitialisé. Vous pouvez vous connecter.",
  });
});

// @desc    Photo de profil
// @route   POST /api/users/profile/avatar
// @access  Privé
const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("Aucun fichier reçu");
  }
  const user = await User.findById(req.user._id);
  user.avatar = `/uploads/avatars/${req.file.filename}`;
  await user.save({ validateBeforeSave: false });
  res.json(publicProfile(user));
});

// @desc    Mon espace (DEC-082) : vue d'ensemble personnelle — le hub qui
//          fédère booking, crédits, Academy et Promo Studio en un écran.
// @route   GET /api/users/me/overview
// @access  Privé
const getMyOverview = asyncHandler(async (req, res) => {
  const { default: Application } = await import("../models/ApplicationModel.js");
  const { default: Gig } = await import("../models/GigModel.js");
  const { default: Progress } = await import("../models/ProgressModel.js");
  const { default: PromoCampaign } = await import("../models/PromoCampaignModel.js");
  const { default: SocialAccount } = await import("../models/SocialAccountModel.js");
  const { getBalance } = await import("../services/creditService.js");

  const tenDaysAgo = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000);
  const [acceptedApps, pendingCount, credits, lastProgress, followUpsDue, socialAccounts, proGigs] =
    await Promise.all([
      Application.find({ dj: req.user._id, status: "accepted" })
        .populate({
          path: "gig",
          select: "title date startTime venue",
          populate: { path: "venue", select: "name city" },
        })
        .lean(),
      Application.countDocuments({ dj: req.user._id, status: "pending" }),
      getBalance(req.user._id),
      Progress.findOne({ user: req.user._id })
        .sort({ updatedAt: -1 })
        .populate("course", "title slug lessons")
        .lean(),
      PromoCampaign.aggregate([
        { $match: { user: req.user._id } },
        { $unwind: "$items" },
        {
          $match: {
            "items.status": "sent",
            "items.sentAt": { $lte: tenDaysAgo },
            "items.followUpSentAt": null,
          },
        },
        { $count: "n" },
      ]),
      SocialAccount.countDocuments({ user: req.user._id }),
      ["pro", "admin", "superadmin"].includes(req.user.role)
        ? Gig.countDocuments({ createdBy: req.user._id, status: "open", date: { $gte: new Date() } })
        : 0,
    ]);

  const upcoming = acceptedApps
    .filter((app) => app.gig && new Date(app.gig.date) >= new Date(Date.now() - 86400000))
    .sort((a, b) => new Date(a.gig.date) - new Date(b.gig.date))
    .slice(0, 3)
    .map((app) => ({
      id: app._id,
      title: app.gig.title,
      date: app.gig.date,
      startTime: app.gig.startTime || "",
      place: [app.gig.venue?.name, app.gig.venue?.city].filter(Boolean).join(" — "),
    }));

  res.json({
    upcoming,
    pendingApplications: pendingCount,
    credits,
    academy: lastProgress?.course
      ? {
          title: lastProgress.course.title,
          slug: lastProgress.course.slug,
          done: (lastProgress.completedLessons || []).length,
          total: (lastProgress.course.lessons || []).length,
          certified: Boolean(lastProgress.certificateId),
        }
      : null,
    promo: {
      followUpsDue: followUpsDue[0]?.n || 0,
      socialAccounts,
      hasAccess:
        ["admin", "superadmin"].includes(req.user.role) ||
        (req.user.subscription?.status === "active" && req.user.subscription?.plan === "dj_pro"),
    },
    proGigsOpen: proGigs,
  });
});

// @desc    Photos de presse EPK (DEC-081) — 2 maximum
// @route   POST /api/users/profile/press-photos
// @access  Privé
const addPressPhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("Aucun fichier reçu");
  }
  const user = await User.findById(req.user._id);
  const photos = user.profile?.pressPhotos || [];
  if (photos.length >= 2) {
    res.status(400);
    throw new Error("2 photos de presse maximum — supprimez-en une d'abord");
  }
  user.profile.pressPhotos = [...photos, `/uploads/press/${req.file.filename}`];
  await user.save({ validateBeforeSave: false });
  res.json(publicProfile(user));
});

// @desc    Retirer une photo de presse
// @route   DELETE /api/users/profile/press-photos
// @access  Privé
const removePressPhoto = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.profile.pressPhotos = (user.profile?.pressPhotos || []).filter(
    (url) => url !== String(req.body.url)
  );
  await user.save({ validateBeforeSave: false });
  res.json(publicProfile(user));
});

// @desc    Bannière de la page DJ (plans payants uniquement)
// @route   POST /api/users/profile/cover
// @access  Privé (DJ Plus / DJ Pro)
const updateCover = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("Aucun fichier reçu");
  }
  const user = await User.findById(req.user._id);
  if (!paidDjPlan(user)) {
    res.status(403);
    throw new Error("La bannière personnalisée est réservée aux abonnements DJ Plus et DJ Pro");
  }
  user.profile = user.profile || {};
  user.profile.cover = `/uploads/covers/${req.file.filename}`;
  await user.save({ validateBeforeSave: false });
  res.json(publicProfile(user));
});

// @desc    Annuaire public des DJs (IDEA-029) — profils rendus publics
// @route   GET /api/users/djs?search=&country=&style=&page=
// @access  Public
const getDjDirectory = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = 24;
  const filter = { isProfilePublic: true, isActive: { $ne: false } };

  const search = String(req.query.search || "").trim().slice(0, 80);
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: rx }, { "profile.artistName": rx }];
  }
  const country = String(req.query.country || "").trim().slice(0, 60);
  if (country) filter["profile.country"] = new RegExp(escapeRegex(country), "i");
  const style = String(req.query.style || "").trim().slice(0, 40);
  if (style) filter["profile.musicStyles"] = new RegExp(escapeRegex(style), "i");

  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    // Classement au MÉRITE (XP d'activité), jamais au paiement (CLAUDE.md §8).
    User.find(filter)
      .select("name avatar profile subscription gamify createdAt")
      .sort({ "gamify.xp": -1, createdAt: 1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize),
  ]);

  const { levelFor } = await import("../services/gamifyService.js");
  res.json({
    page,
    pages: Math.max(1, Math.ceil(total / pageSize)),
    total,
    djs: users.map((user) => ({
      _id: user._id,
      name: user.name,
      avatar: user.avatar,
      artistName: user.profile?.artistName || "",
      country: user.profile?.country || "",
      city: user.profile?.city || "",
      musicStyles: (user.profile?.musicStyles || []).slice(0, 4),
      experienceYears: user.profile?.experienceYears || 0,
      willTravel: Boolean(user.profile?.willTravel),
      level: levelFor(user.gamify?.xp || 0).key,
      ...publicCustomization(user),
    })),
  });
});

// @desc    Profil DJ public (consultable si l'utilisateur l'a rendu public)
// @route   GET /api/users/dj/:id
// @access  Public
const getPublicDjProfile = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    _id: req.params.id,
    isProfilePublic: true,
    isActive: { $ne: false },
  }).select("name avatar role profile createdAt gamify subscription");
  if (!user) {
    res.status(404);
    throw new Error("Profil introuvable ou privé");
  }
  // Stats publiques RÉELLES pour le profil et l'EPK (DEC-048/049) :
  // niveau/XP/badges + nombre de formations terminées sur DeckLab.
  const { default: Progress } = await import("../models/ProgressModel.js");
  const { default: Course } = await import("../models/CourseModel.js");
  const { levelFor } = await import("../services/gamifyService.js");
  const [progressList, courses] = await Promise.all([
    Progress.find({ user: user._id }),
    Course.find({ status: "published" }).select("lessons"),
  ]);
  const lessonCounts = new Map(courses.map((c) => [String(c._id), c.lessons.length]));
  const coursesCompleted = progressList.filter(
    (p) =>
      lessonCounts.has(String(p.course)) &&
      p.completedLessons.length >= lessonCounts.get(String(p.course))
  ).length;

  // Dates VÉRIFIÉES (IDEA-033) : fiches de soirée co-signées DJ + lieu.
  const { default: Application } = await import("../models/ApplicationModel.js");
  const cosigned = await Application.find({
    dj: user._id,
    status: "accepted",
    "report.djConfirmedAt": { $exists: true },
    "report.proConfirmedAt": { $exists: true },
  })
    .populate({ path: "gig", select: "title date venue", populate: { path: "venue", select: "name city" } })
    .sort({ "report.proConfirmedAt": -1 })
    .limit(12);

  res.json({
    _id: user._id,
    name: user.name,
    avatar: user.avatar,
    role: user.role,
    profile: user.profile,
    customization: publicCustomization(user), // IDEA-029 (plan actif requis)
    createdAt: user.createdAt,
    stats: {
      xp: user.gamify?.xp || 0,
      level: levelFor(user.gamify?.xp || 0).key,
      badges: (user.gamify?.badges || []).length,
      coursesCompleted,
    },
    verifiedGigs: cosigned
      .filter((a) => a.gig)
      .map((a) => ({
        title: a.gig.title,
        date: a.gig.date,
        venue: a.gig.venue?.name,
        city: a.gig.venue?.city,
        highlights: a.report?.highlights || "",
        attendance: a.report?.attendance,
      })),
  });
});

// @desc    Mon espace parrainage (IDEA-048) : code, lien, filleuls, gains
// @route   GET /api/users/profile/referral
// @access  Privé
const getMyReferral = asyncHandler(async (req, res) => {
  const { ensureReferralCode, getReferralConfig } = await import("../services/referralService.js");
  const user = await User.findById(req.user._id).select(
    "referralCode referralCreditDays"
  );
  const code = await ensureReferralCode(user);
  const [config, referred, rewarded] = await Promise.all([
    getReferralConfig(),
    User.countDocuments({ referredBy: req.user._id }),
    User.countDocuments({ referredBy: req.user._id, referralRewardedAt: { $exists: true } }),
  ]);
  res.json({
    code,
    link: `${process.env.CLIENT_URL || "http://localhost:3000"}/register?ref=${code}`,
    referred,
    rewarded,
    creditDays: user.referralCreditDays || 0,
    months: config.months,
    percentOff: config.percentOff,
  });
});

// @desc    Générer un devis PDF depuis le calculateur de cachet (§6, DEC-087)
// @route   POST /api/users/me/quote-pdf
// @access  Privé
const generateQuotePdf = asyncHandler(async (req, res) => {
  const { client, event, lines, taxPct, currency, notes, legal } = req.body;
  const clientName = String(client?.name || "").trim().slice(0, 120);
  if (!clientName) {
    res.status(400);
    throw new Error("Le nom du client est requis");
  }
  const cleanLines = (Array.isArray(lines) ? lines : [])
    .map((l) => ({
      label: String(l.label || "").trim().slice(0, 90),
      amount: Math.max(0, Number(l.amount) || 0),
    }))
    .filter((l) => l.label && l.amount > 0)
    .slice(0, 8);
  if (!cleanLines.length) {
    res.status(400);
    throw new Error("Au moins une ligne de montant est requise");
  }
  const pct = Math.min(100, Math.max(0, Number(taxPct) || 0));
  const totalHt = cleanLines.reduce((s, l) => s + l.amount, 0);
  const taxAmount = (totalHt * pct) / 100;

  // Compteur personnel atomique : DEVIS-AAAA-0001 propre à chaque DJ.
  const me = await User.findOneAndUpdate(
    { _id: req.user._id },
    { $inc: { quoteCounter: 1 } },
    { new: true }
  ).select("name email preferences profile quoteCounter");
  const quoteNumber = `DEVIS-${new Date().getFullYear()}-${String(me.quoteCounter).padStart(4, "0")}`;

  const lang = me.preferences?.language === "en" ? "en" : "fr";
  const { buildQuotePdf, quoteLabels } = await import("../utils/pdfQuote.js");
  const pdf = buildQuotePdf({
    quoteNumber,
    date: new Date().toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR"),
    dj: {
      name: me.profile?.artistName || me.name,
      email: me.email,
      location: [me.profile?.city, me.profile?.country].filter(Boolean).join(", "),
      legal: String(legal || "").trim().slice(0, 110), // SIRET/RIDET saisi librement
    },
    client: {
      name: clientName,
      location: String(client?.location || "").trim().slice(0, 110),
    },
    event: {
      date: String(event?.date || "").trim().slice(0, 40),
      place: String(event?.place || "").trim().slice(0, 80),
      hours: String(event?.hours || "").trim().slice(0, 40),
    },
    lines: cleanLines,
    totalHt,
    taxPct: pct,
    taxAmount,
    totalTtc: totalHt + taxAmount,
    currency: ["EUR", "XPF", "USD", "CHF", "CAD"].includes(currency) ? currency : "EUR",
    notes: String(notes || "").slice(0, 600),
    labels: quoteLabels(lang),
  });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${quoteNumber}.pdf"`);
  res.send(pdf);
});

export {
  generateQuotePdf,
  getMyOverview,
  getMyReferral,
  updateAvatar,
  addPressPhoto,
  removePressPhoto,
  updateCover,
  getDjDirectory,
  getPublicDjProfile,
  registerUser,
  verifyEmail,
  resendVerification,
  loginUser,
  logoutUser,
  getUserProfile,
  updateUserProfile,
  forgotPassword,
  resetPassword,
};
