// backend/utils/errorTranslations.js — erreurs bilingues (IDEA-052).
// Les contrôleurs lèvent leurs messages en français ; quand le client demande
// l'anglais (en-tête x-lang envoyé par le frontend), le gestionnaire d'erreurs
// traduit via ce dictionnaire. Messages inconnus : français conservé.
// Couverture : les messages les plus visibles (auth, paiements, communauté,
// booking, marketplace, crews, sécurité) — à compléter au fil de l'eau.

const EXACT = new Map([
  // ===== Génériques =====
  ["Ressource non trouvée", "Resource not found"],
  ["Cette valeur existe déjà", "This value already exists"],
  ["Non autorisé", "Not authorized"],
  ["Accès refusé", "Access denied"],

  // ===== Authentification / compte =====
  ["Nom, e-mail et mot de passe sont requis", "Name, email and password are required"],
  ["Type de compte invalide", "Invalid account type"],
  ["Un compte existe déjà avec cette adresse e-mail", "An account already exists with this email address"],
  ["Lien de vérification invalide ou expiré", "Invalid or expired verification link"],
  ["E-mail ou mot de passe incorrect", "Incorrect email or password"],
  ["Mot de passe incorrect", "Incorrect password"],
  ["Veuillez vérifier votre adresse e-mail avant de vous connecter", "Please verify your email address before signing in"],
  ["Code de vérification invalide", "Invalid verification code"],
  ["Code invalide", "Invalid code"],
  ["Compte désactivé", "Account disabled"],
  ["Session expirée, reconnectez-vous", "Session expired, please sign in again"],
  ["Un super administrateur ne peut pas supprimer son compte ici", "A super administrator cannot delete their account here"],
  ["La double authentification est déjà activée", "Two-factor authentication is already enabled"],
  ["La double authentification n'est pas activée", "Two-factor authentication is not enabled"],

  // ===== Paiements / offres / essai =====
  ["Offre introuvable ou gratuite", "Plan not found or free"],
  ["Offre introuvable", "Plan not found"],
  ["Pack de crédits introuvable", "Credit pack not found"],
  ["Code promo invalide ou expiré", "Invalid or expired promo code"],
  ["Paiement introuvable", "Payment not found"],
  ["Facture introuvable", "Invoice not found"],
  ["Aucune période d'essai n'est proposée actuellement", "No trial period is currently offered"],
  ["Vous avez déjà un abonnement actif", "You already have an active subscription"],
  ["Vous avez déjà utilisé votre période d'essai", "You have already used your trial period"],
  [
    "Cette adresse e-mail a déjà bénéficié d'un essai gratuit — choisissez une offre pour continuer",
    "This email address has already used a free trial — pick a plan to continue",
  ],
  ["Une offre avec cette clé existe déjà", "A plan with this key already exists"],
  ["Les offres de base ne peuvent pas être supprimées — désactivez-les", "Core plans cannot be deleted — disable them instead"],
  ["Le prestataire de paiement est indisponible. Réessayez.", "The payment provider is unavailable. Please try again."],
  ["Paiement non configuré (MOBUPAY_SECRET_KEY / MOBUPAY_KEY manquante)", "Payments not configured (missing MOBUPAY_SECRET_KEY / MOBUPAY_KEY)"],

  // ===== Communauté / crews / messagerie =====
  ["Publication introuvable", "Post not found"],
  ["Commentaire introuvable", "Comment not found"],
  ["Demande déjà envoyée", "Request already sent"],
  ["Vous êtes déjà amis", "You are already friends"],
  ["Demande introuvable", "Request not found"],
  ["Conversation introuvable", "Conversation not found"],
  ["Crew introuvable", "Crew not found"],
  ["Vous faites déjà partie d'un crew", "You are already in a crew"],
  ["Vous faites déjà partie d'un crew — quittez-le d'abord", "You are already in a crew — leave it first"],
  ["Crew complet (10 membres)", "Crew is full (10 members)"],
  ["La création d'un crew est réservée aux comptes payants — voir les offres", "Creating a crew requires a paid account — see plans"],
  ["Vous n'êtes pas membre de ce crew", "You are not a member of this crew"],
  [
    "Les sondages sont réservés aux comptes payants — découvrez les offres",
    "Polls require a paid account — see plans",
  ],

  // ===== Booking / annuaire =====
  ["Offre de prestation introuvable", "Gig not found"],
  ["Cette offre n'accepte plus de candidatures", "This gig no longer accepts applications"],
  ["Vous avez déjà candidaté à cette offre", "You have already applied to this gig"],
  ["Candidature introuvable", "Application not found"],
  ["Établissement introuvable", "Venue not found"],
  ["Fiche établissement introuvable", "Venue not found"],

  // ===== Marketplace =====
  ["Annonce introuvable", "Listing not found"],
  [
    "Compte gratuit : une seule annonce active à la fois — passez à une offre payante pour en publier plus",
    "Free account: one active listing at a time — upgrade to publish more",
  ],

  // ===== Academy / contenus =====
  ["Formation introuvable", "Course not found"],
  ["Leçon introuvable", "Lesson not found"],
  ["Article introuvable", "Article not found"],
  ["Document introuvable", "Document not found"],
  ["Document non publié", "Document not published"],

  // ===== Divers =====
  ["Fichier trop volumineux", "File too large"],
  ["Format de fichier non autorisé", "File format not allowed"],
  ["Trop de requêtes, réessayez plus tard", "Too many requests, try again later"],
]);

// Règles à motif pour les messages dynamiques.
const PATTERNS = [
  {
    regex: /^Votre offre actuelle reste active jusqu'au (.+) — le passage vers une offre inférieure se fait à l'échéance$/,
    toEn: (m) => `Your current plan stays active until ${m[1]} — switching to a lower plan happens at expiry`,
  },
  {
    regex: /^(\d+) abonné\(s\) actif\(s\) sur cette offre — désactivez-la plutôt que de la supprimer$/,
    toEn: (m) => `${m[1]} active subscriber(s) on this plan — disable it instead of deleting it`,
  },
  {
    regex: /^Réessayez dans (\d+) (seconde|minute)s?/,
    toEn: (m) => `Try again in ${m[1]} ${m[2] === "minute" ? "minute(s)" : "second(s)"}`,
  },
];

// Traduit un message d'erreur serveur vers la langue demandée.
export const translateError = (message, lang) => {
  if (!lang || !String(lang).toLowerCase().startsWith("en")) return message;
  const exact = EXACT.get(message);
  if (exact) return exact;
  for (const rule of PATTERNS) {
    const match = String(message).match(rule.regex);
    if (match) return rule.toEn(match);
  }
  return message; // couverture partielle assumée : français par défaut
};
