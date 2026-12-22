import express from "express";

const router = express.Router();

// Configuration publique du frontend (DEC-029).
// Clé de SITE Turnstile : celle de test Cloudflare par défaut (toujours valide).
router.get("/", (req, res) => {
  res.json({
    turnstileSiteKey: process.env.TURNSTILE_SITE_KEY || "1x00000000000000000000AA",
  });
});

export default router;
