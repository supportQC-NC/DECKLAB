import crypto from "crypto";
import jwt from "jsonwebtoken";
import asyncHandler from "./asyncHandler.js";
import User from "../models/UserModel.js";
import generateToken from "../utils/generateToken.js";

// Migration douce des cookies émis AVANT les sessions révocables (IDEA-028) :
// un jeton valide sans jti reçoit une session et un nouveau cookie, sans
// déconnecter personne. Garde-fou mémoire contre les rafales parallèles.
const legacyMigrations = new Map();

// Session requise : lit le JWT du cookie httpOnly, charge req.user.
const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.jwt;

  if (!token) {
    res.status(401);
    throw new Error("Non autorisé, aucune session");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.userId);
    if (!req.user) {
      res.status(401);
      throw new Error("Non autorisé, utilisateur introuvable");
    }
    // Sessions révocables (IDEA-028) : le jti du jeton doit correspondre à
    // une session encore active.
    if (!decoded.jti) {
      // Jeton d'avant la migration : on crée la session et on réémet le cookie.
      const key = String(decoded.userId);
      if (Date.now() - (legacyMigrations.get(key) || 0) > 60 * 1000) {
        legacyMigrations.set(key, Date.now());
        const jti = crypto.randomUUID();
        req.user.sessions = [
          ...(req.user.sessions || []).slice(-9),
          {
            jti,
            ip: String(req.ip || "").slice(0, 60),
            userAgent: String(req.headers["user-agent"] || "").slice(0, 200),
            createdAt: new Date(),
            lastSeenAt: new Date(),
          },
        ];
        await req.user.save({ validateBeforeSave: false });
        generateToken(res, req.user._id, jti);
        req.sessionJti = jti;
      }
      return next();
    }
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
  } catch (error) {
    res.status(401);
    throw new Error("Non autorisé, session invalide");
  }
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
