import jwt from "jsonwebtoken";
import asyncHandler from "./asyncHandler.js";
import User from "../models/UserModel.js";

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
