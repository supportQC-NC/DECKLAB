import jwt from "jsonwebtoken";
import asyncHandler from "./asyncHandler.js";
import User from "../models/UserModel.js";

// Authentification optionnelle : charge req.user si un cookie de session
// valide est présent, continue en anonyme sinon (jamais d'erreur).
// Durcissement (audit 2026-12-30, faille #6) : mêmes exigences que protect —
// jti présent, session non révoquée, compte actif — sinon anonyme. Un
// abonné révoqué ne garde plus l'accès aux contenus payants gérés ici.
const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.jwt;
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (decoded.jti) {
        const user = await User.findById(decoded.userId);
        const session = (user?.sessions || []).find((s) => s.jti === decoded.jti);
        if (user && session && user.isActive !== false) {
          req.user = user;
          req.sessionJti = decoded.jti;
        }
      }
    } catch {
      req.user = null;
    }
  }
  next();
});

export default optionalAuth;
