import express from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import Setting from "../models/SettingModel.js";

const router = express.Router();

// Configuration publique du frontend (DEC-029).
// Clé de SITE Turnstile : celle de test Cloudflare par défaut (toujours valide).
// Taux d'affichage EUR → USD (DEC-072) : clé admin « pricing.usdPerEur »
// (Administration → Paramètres), défaut 1.08 — affichage seulement, le débit
// réel reste en XPF (parité fixe CFP).
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const usdSetting = await Setting.findOne({ key: "pricing.usdPerEur" }).catch(() => null);
    const usdPerEur = Number(usdSetting?.value);
    res.json({
      turnstileSiteKey: process.env.TURNSTILE_SITE_KEY || "1x00000000000000000000AA",
      usdPerEur: Number.isFinite(usdPerEur) && usdPerEur > 0 ? usdPerEur : 1.08,
    });
  })
);

// Documents légaux publics (DEC-043) : mentions, CGU, CGV — markdown édité
// dans Administration → Paramètres (clés legal.*, amorcées par legal:seed).
const LEGAL_KEYS = { mentions: "legal.mentions", cgu: "legal.cgu", cgv: "legal.cgv" };
router.get(
  "/legal/:doc",
  asyncHandler(async (req, res) => {
    const key = LEGAL_KEYS[req.params.doc];
    if (!key) {
      res.status(404);
      throw new Error("Document introuvable");
    }
    const setting = await Setting.findOne({ key });
    if (!setting || typeof setting.value !== "string") {
      res.status(404);
      throw new Error("Document non publié");
    }
    res.json({ doc: req.params.doc, content: setting.value, updatedAt: setting.updatedAt });
  })
);

export default router;
