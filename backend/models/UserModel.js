import crypto from "crypto";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Rôles attribuables lors d'une inscription publique (DEC-015).
// moderateur/admin/superadmin ne s'attribuent QUE depuis l'administration.
export const PUBLIC_ROLES = ["dj", "pro"];
export const ALL_ROLES = ["dj", "pro", "moderateur", "admin", "superadmin"];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Le nom est requis"],
      trim: true,
      maxlength: [80, "Nom trop long (80 caractères max)"],
    },
    email: {
      type: String,
      required: [true, "L'adresse e-mail est requise"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Adresse e-mail invalide"],
    },
    password: {
      type: String,
      required: [true, "Le mot de passe est requis"],
      minlength: [8, "Le mot de passe doit contenir au moins 8 caractères"],
      select: false,
    },
    role: {
      type: String,
      enum: ALL_ROLES,
      default: "dj",
    },
    isEmailVerified: { type: Boolean, default: false },
    // Désactivation administrative (PHASE 3) : connexion refusée si false.
    isActive: { type: Boolean, default: true },
    emailVerificationToken: String,
    emailVerificationExpire: Date,
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    preferences: {
      language: { type: String, enum: ["fr", "en"], default: "fr" },
    },
    // Gamification (DEC-048) : XP, série de jours actifs, badges.
    gamify: {
      xp: { type: Number, default: 0, min: 0 },
      streakDays: { type: Number, default: 0, min: 0 },
      lastActivityDate: String, // "AAAA-MM-JJ"
      badges: { type: [String], default: [] },
    },
    // Crédits IA (DEC-037) : inclus mensuels (réinitialisés) + achetés (permanents).
    credits: {
      monthly: { type: Number, default: 0, min: 0 },
      purchased: { type: Number, default: 0, min: 0 },
      monthlyResetAt: Date, // prochaine réinitialisation des crédits inclus
    },
    // Préférences e-mail (DEC-042) : relances de progression, nouveautés.
    emailPrefs: {
      lifecycle: { type: Boolean, default: true },
      gigAlerts: { type: Boolean, default: true }, // alertes d'offres (DEC-046)
    },
    // Abonnement courant (MobuPay — DEC-027)
    subscription: {
      plan: String,
      status: { type: String, enum: ["active", "none"], default: "none" },
      since: Date,
      until: Date,
      lastPaymentRef: String,
      reminded: { type: Boolean, default: false }, // rappel J-3 envoyé
    },
    // ===== Profil professionnel enrichi (DEC-026, CLAUDE.md §6) =====
    avatar: String, // /uploads/avatars/…
    isProfilePublic: { type: Boolean, default: false },
    profile: {
      artistName: { type: String, trim: true, maxlength: 80 },
      bio: { type: String, trim: true, maxlength: 2000 },
      country: { type: String, trim: true },
      city: { type: String, trim: true },
      activityZone: { type: String, trim: true, maxlength: 200 },
      musicStyles: [{ type: String, trim: true }],
      experienceYears: { type: Number, min: 0, max: 60 },
      gear: { type: String, trim: true, maxlength: 500 }, // matériel maîtrisé
      availability: { type: String, trim: true, maxlength: 300 },
      rateIndicative: { type: String, trim: true, maxlength: 100 },
      socials: {
        instagram: { type: String, trim: true },
        soundcloud: { type: String, trim: true },
        youtube: { type: String, trim: true },
        website: { type: String, trim: true },
      },
      demoMixes: [{ type: String, trim: true }], // liens
      videos: [{ type: String, trim: true }],
      references: { type: String, trim: true, maxlength: 1000 },
      willTravel: { type: Boolean, default: false }, // mobilité internationale
    },
  },
  { timestamps: true }
);

// Hachage du mot de passe avant sauvegarde.
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Jeton envoyé par e-mail en clair, stocké haché en base (sha256) avec expiration.
const generateHashedToken = () => {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashed = crypto.createHash("sha256").update(rawToken).digest("hex");
  return { rawToken, hashed };
};

userSchema.methods.getEmailVerificationToken = function () {
  const { rawToken, hashed } = generateHashedToken();
  this.emailVerificationToken = hashed;
  this.emailVerificationExpire = Date.now() + 24 * 60 * 60 * 1000; // 24 h
  return rawToken;
};

userSchema.methods.getResetPasswordToken = function () {
  const { rawToken, hashed } = generateHashedToken();
  this.resetPasswordToken = hashed;
  this.resetPasswordExpire = Date.now() + 60 * 60 * 1000; // 1 h
  return rawToken;
};

const User = mongoose.model("User", userSchema);
export default User;
