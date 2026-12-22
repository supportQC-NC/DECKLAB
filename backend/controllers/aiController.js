import asyncHandler from "../middleware/asyncHandler.js";
import buildSetService from "../services/aiSetBuilderService.js";

const KEY_RX = /^(1[0-2]|[1-9])[ABab]$/;
const MAX_TRACKS = 40;

// @desc    Construire un set avec l'IA (AI Set Builder v1 — DEC-023)
// @route   POST /api/ai/set-builder
// @access  Privé (10 générations / jour / utilisateur)
const setBuilder = asyncHandler(async (req, res) => {
  const { tracks, durationMinutes, vibe } = req.body;

  if (!Array.isArray(tracks) || tracks.length < 2) {
    res.status(400);
    throw new Error("Fournissez au moins 2 morceaux");
  }
  if (tracks.length > MAX_TRACKS) {
    res.status(400);
    throw new Error(`Maximum ${MAX_TRACKS} morceaux par set`);
  }

  const cleaned = tracks.map((t, i) => {
    const title = String(t.title || "").trim().slice(0, 120);
    const bpm = Number(t.bpm);
    const key = String(t.key || "").trim().toUpperCase();
    const energy = t.energy !== undefined && t.energy !== "" ? Number(t.energy) : undefined;
    if (!title || !bpm || bpm < 40 || bpm > 250 || !KEY_RX.test(key)) {
      res.status(400);
      throw new Error(`Morceau ${i + 1} invalide (titre, BPM 40-250, clé Camelot requise)`);
    }
    return {
      title,
      bpm,
      key,
      energy: energy >= 1 && energy <= 10 ? energy : undefined,
    };
  });

  try {
    const result = await buildSetService(cleaned, {
      durationMinutes: Number(durationMinutes) || undefined,
      vibe: String(vibe || "").slice(0, 300),
      language: req.user.preferences?.language || "fr",
    });
    res.json(result);
  } catch (error) {
    console.error(`[ai] Set builder: ${error.message}`);
    res.status(error.statusCode || 502);
    throw new Error(
      error.statusCode
        ? error.message
        : "Le service IA est momentanément indisponible. Réessayez."
    );
  }
});

export { setBuilder };
