import { rateLimit } from "express-rate-limit";

// Protection force brute sur la connexion : 10 tentatives / 15 min / IP.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Trop de tentatives de connexion. Réessayez dans 15 minutes.",
  },
});

// Envois d'e-mails (inscription, renvoi de vérification, mot de passe
// oublié) : 5 demandes / heure / IP pour éviter le spam SMTP.
export const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Trop de demandes. Réessayez dans une heure.",
  },
});
