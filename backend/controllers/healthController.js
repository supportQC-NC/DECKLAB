import asyncHandler from "../middleware/asyncHandler.js";

// @desc    Vérifier que l'API répond
// @route   GET /api/health
// @access  Public
const getHealth = asyncHandler(async (req, res) => {
  res.json({
    status: "ok",
    service: "decklab-api",
    environment: process.env.NODE_ENV || "development",
  });
});

export { getHealth };
