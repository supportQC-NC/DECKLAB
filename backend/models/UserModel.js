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
    // ===== Sécurité des comptes (IDEA-028) =====
    // Sessions actives : chaque JWT porte un jti ; révoquer une session
    // invalide son cookie immédiatement.
    sessions: [
      {
        jti: { type: String, required: true },
        ip: String,
        userAgent: String,
        createdAt: { type: Date, default: Date.now },
        lastSeenAt: { type: Date, default: Date.now },
      },
    ],
    // Empreintes d'appareils déjà vus (hash) — alerte e-mail sur nouvel appareil.
    knownDevices: { type: [String], default: [], select: false },
    // Double authentification TOTP (optionnelle, recommandée aux admins).
    twoFactor: {
      enabled: { type: Boolean, default: false },
      secret: { type: String, select: false },
      // Codes de secours à usage unique (hachés sha256) — téléphone perdu.
      backupCodes: { type: [String], default: [], select: false },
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
      promoWeekly: { type: Boolean, default: true }, // rapport hebdo Promo Studio (DEC-081)
    },
    // Préférences push web par catégorie (DEC-083) : tout activé par défaut,
    // l'in-app n'est jamais filtré (seul le push natif l'est).
    pushPrefs: {
      booking: { type: Boolean, default: true }, // offres, candidatures, SOS
      messages: { type: Boolean, default: true },
      community: { type: Boolean, default: true }, // amis, fil, gamification
      promo: { type: Boolean, default: true }, // relances et rappels Promo Studio
      system: { type: Boolean, default: true }, // abonnement, modération, ressources
    },
    // Abonnement courant (MobuPay — DEC-027)
    subscription: {
      plan: String,
      status: { type: String, enum: ["active", "none"], default: "none" },
      since: Date,
      until: Date,
      lastPaymentRef: String,
      reminded: { type: Boolean, default: false }, // rappel J-3 envoyé (notification)
      reminded7: { type: Boolean, default: false }, // e-mail J-7 envoyé (IDEA-023)
      reminded1: { type: Boolean, default: false }, // e-mail J-1 envoyé (IDEA-023)
    },
    // SMTP personnel Promo Studio (DEC-081) : l'envoi des pitchs part de la
    // boîte du DJ. Mot de passe CHIFFRÉ (cryptoVault), jamais renvoyé au
    // client — select:false sur tout le bloc.
    promoSmtp: {
      type: {
        host: { type: String, trim: true, maxlength: 160 },
        port: { type: Number, min: 1, max: 65535, default: 587 },
        secure: { type: Boolean, default: false },
        username: { type: String, trim: true, maxlength: 160 },
        passEncrypted: { type: String }, // AES-256-GCM (cryptoVault)
        fromEmail: { type: String, trim: true, lowercase: true, maxlength: 160 },
        fromName: { type: String, trim: true, maxlength: 80 },
        verifiedAt: Date, // dernier « tester la connexion » réussi
      },
      select: false,
      default: undefined,
    },
    // Numérotation des devis émis par le DJ (DEC-087) — compteur personnel.
    quoteCounter: { type: Number, default: 0 },
    // Période d'essai (IDEA-023) : une seule par compte, à vie.
    trialUsed: { type: Boolean, default: false },
    // Essai demandé à l'inscription (refonte accueil) : activé automatiquement
    // à la vérification de l'e-mail si l'adresse n'a jamais eu d'essai.
    trialRequested: { type: Boolean, default: false },
    // Parrainage (IDEA-048) : code personnel, parrain (fixé à l'inscription,
    // un seul à vie), remise filleul consommée, jours offerts en attente et
    // date de récompense (évite les doubles récompenses).
    referralCode: { type: String, unique: true, sparse: true },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    referralDiscountUsed: { type: Boolean, default: false },
    referralCreditDays: { type: Number, default: 0 },
    referralRewardedAt: Date,
    // Agenda (IDEA-042) : jours indisponibles ("AAAA-MM-JJ"), saisis sur le
    // calendrier personnel. 200 max.
    unavailableDates: { type: [String], default: [] },
    // Recherches d'offres sauvegardées (IDEA-046) : alerte quand une nouvelle
    // offre correspond (en plus du matching de profil DEC-046). 5 max.
    savedGigSearches: {
      type: [
        {
          search: { type: String, trim: true, maxlength: 80 },
          style: { type: String, trim: true, maxlength: 40 },
          level: { type: String, trim: true, maxlength: 20 },
          createdAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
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
      // Photos de presse HD (DEC-081, itération 6) : affichées sur l'EPK —
      // 2 maximum, uploadées via /api/users/profile/press-photos.
      pressPhotos: [{ type: String, trim: true }],
      references: { type: String, trim: true, maxlength: 1000 },
      willTravel: { type: Boolean, default: false }, // mobilité internationale
      // Personnalisation de la page DJ (IDEA-029) — réservée aux abonnements
      // payants (contrôle côté serveur) ; affichée tant que le plan est actif.
      headline: { type: String, trim: true, maxlength: 120 }, // accroche
      accentColor: {
        type: String,
        trim: true,
        match: [/^#[0-9a-fA-F]{6}$/, "Couleur invalide (format #RRGGBB)"],
      },
      cover: String, // bannière /uploads/covers/…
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

// Index chauds (audit 2026-12-30) : balayages d'abonnements (toutes les 6 h),
// matching DJ, annuaire public, répartition par rôle.
userSchema.index({ "subscription.status": 1, "subscription.until": 1 });
userSchema.index({ role: 1, isActive: 1, isEmailVerified: 1 });
userSchema.index({ isProfilePublic: 1, "profile.city": 1 });

const User = mongoose.model("User", userSchema);
export default User;
