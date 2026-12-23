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
});

// Champs simples du profil enrichi modifiables par l'utilisateur (DEC-026).
const PROFILE_FIELDS = [
  "artistName", "bio", "country", "city", "activityZone", "gear",
  "availability", "rateIndicative", "references",
];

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

  const user = await User.create({
    name,
    email,
    password,
    role: role || "dj",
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

  res.json({ message: "Adresse e-mail vérifiée. Vous pouvez vous connecter." });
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
  const { email, password } = req.body;
  const user = await User.findOne({
    email: String(email || "").toLowerCase(),
  }).select("+password");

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

  generateToken(res, user._id);
  res.json(publicProfile(user));
});

// @desc    Déconnexion
// @route   POST /api/users/logout
// @access  Public
const logoutUser = asyncHandler(async (req, res) => {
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
  }

  if (password) {
    if (!currentPassword || !(await user.matchPassword(currentPassword))) {
      res.status(401);
      throw new Error("Mot de passe actuel incorrect");
    }
    user.password = password;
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

// @desc    Profil DJ public (consultable si l'utilisateur l'a rendu public)
// @route   GET /api/users/dj/:id
// @access  Public
const getPublicDjProfile = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    _id: req.params.id,
    isProfilePublic: true,
    isActive: { $ne: false },
  }).select("name avatar role profile createdAt gamify");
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

  res.json({
    _id: user._id,
    name: user.name,
    avatar: user.avatar,
    role: user.role,
    profile: user.profile,
    createdAt: user.createdAt,
    stats: {
      xp: user.gamify?.xp || 0,
      level: levelFor(user.gamify?.xp || 0).key,
      badges: (user.gamify?.badges || []).length,
      coursesCompleted,
    },
  });
});

export {
  updateAvatar,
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
