import jwt from "jsonwebtoken";
import asyncHandler from "./asyncHandler.js";
import User from "../models/UserModel.js";

// Authentification optionnelle : charge req.user si un cookie de session
// valide est présent, continue en anonyme sinon (jamais d'erreur).
const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.jwt;
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.userId);
    } catch {
      req.user = null;
    }
  }
  next();
});

export default optionalAuth;
