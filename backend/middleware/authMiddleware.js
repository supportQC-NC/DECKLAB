import jwt from "jsonwebtoken";
import asyncHandler from "./asyncHandler.js";
import User from "../models/UserModel.js";

// Session requise : lit le JWT du cookie httpOnly, charge req.user.
// Durcissements (audit 2026-12-30) :
// - branche « legacy sans jti » SUPPRIMÉE (elle contournait toute révocation,
//   et la migration douce IDEA-028 est terminée depuis longtemps) ;
// - isActive vérifié à CHAQUE requête (un compte désactivé est coupé net,
//   plus de session résiduelle de 30 jours) ;
// - try limité à jwt.verify : une panne MongoDB redevient une 500, pas une
//   fausse 401 « session invalide » qui masquerait l'incident.
const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.jwt;

  if (!token) {
    res.status(401);
    throw new Error("Non autorisé, aucune session");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    res.status(401);
    throw new Error("Non autorisé, session invalide");
  }
  if (!decoded.jti) {
    res.status(401);
    throw new Error("Session expirée — reconnectez-vous");
  }

  req.user = await User.findById(decoded.userId);
  if (!req.user) {
    res.status(401);
    throw new Error("Non autorisé, utilisateur introuvable");
  }
  if (req.user.isActive === false) {
    res.status(403);
    throw new Error("Compte désactivé — contactez le support");
  }
  // Sessions révocables (IDEA-028) : le jti du jeton doit correspondre à
  // une session encore active.
  const session = (req.user.sessions || []).find((s) => s.jti === decoded.jti);
  if (!session) {
    res.status(401);
    throw new Error("Session expirée ou révoquée — reconnectez-vous");
  }
  req.sessionJti = decoded.jti;
  // Dernière activité rafraîchie au plus toutes les 10 minutes (économie d'écritures).
  if (Date.now() - new Date(session.lastSeenAt || 0).getTime() > 10 * 60 * 1000) {
    User.updateOne(
      { _id: req.user._id, "sessions.jti": decoded.jti },
      { $set: { "sessions.$.lastSeenAt": new Date() } }
    ).catch(() => {});
  }
  next();
});

// Contrôle d'accès par rôle : authorize("admin", "superadmin").
const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      throw new Error("Accès refusé : droits insuffisants");
    }
    next();
  };

export { protect, authorize };
