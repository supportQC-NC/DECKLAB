import asyncHandler from "./asyncHandler.js";

// CAPTCHA Cloudflare Turnstile (DEC-029). Par défaut : clés de TEST
// officielles Cloudflare (toujours valides) — remplacer par de vraies clés
// (.env TURNSTILE_SECRET_KEY) avant la mise en production.
const TEST_SECRET = "1x0000000000000000000000000000000AA";

const verifyCaptcha = asyncHandler(async (req, res, next) => {
  const secret = process.env.TURNSTILE_SECRET_KEY || TEST_SECRET;
  const token = req.body.captchaToken;

  if (!token) {
    res.status(400);
    throw new Error("Validation anti-robot requise");
  }

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    }
  );
  const data = await response.json().catch(() => ({}));

  if (!data.success) {
    res.status(400);
    throw new Error("Validation anti-robot échouée — réessayez");
  }
  next();
});

export default verifyCaptcha;
