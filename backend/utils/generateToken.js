import jwt from "jsonwebtoken";

// Session : JWT en cookie httpOnly (jamais exposé au JS client) — DEC-015.
// Le jti identifie la session côté base (IDEA-028) : la révoquer invalide
// immédiatement le cookie correspondant.
const generateToken = (res, userId, jti) => {
  const token = jwt.sign({ userId, jti }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });

  res.cookie("jwt", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
};

export default generateToken;
