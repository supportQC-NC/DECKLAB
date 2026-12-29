// backend/routes/embedRoutes.js — widgets embarquables (IDEA-035) :
// pages HTML autonomes (hors SPA) à intégrer en iframe sur les sites des
// DJs et des établissements. Chaque widget porte la marque DeckLab
// (acquisition organique). Données publiques uniquement.
import express from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import User from "../models/UserModel.js";
import Venue from "../models/VenueModel.js";
import Gig from "../models/GigModel.js";

const router = express.Router();

const esc = (value) =>
  String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const clientUrl = () => process.env.CLIENT_URL || "http://localhost:3000";

// Coquille commune : charte Néon Club, aucune ressource externe.
const shell = (inner) => `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<meta name="robots" content="noindex"/>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Segoe UI',system-ui,sans-serif;background:#0D0917;color:#F4EFFB;padding:16px;border:1px solid #3a2a5c;border-radius:14px}
  a{color:#E879F9;text-decoration:none}
  .brand{font-weight:800;letter-spacing:.04em;font-size:11px;color:#CAC2E0;margin-top:14px;display:block}
  .brand b{color:#A24BFF}
  .btn{display:inline-block;background:#8B2FF5;color:#fff;font-weight:700;padding:9px 18px;border-radius:999px;margin-top:12px;font-size:14px}
  .muted{color:#CAC2E0;font-size:12px}
  .pill{display:inline-block;border:1px solid rgba(162,75,255,.5);color:#A24BFF;border-radius:999px;padding:2px 10px;font-size:10px;letter-spacing:.06em;text-transform:uppercase;margin:2px 4px 2px 0}
</style></head><body>${inner}</body></html>`;

// Widget DJ « Book me » (mini-EPK).
router.get(
  "/dj/:id",
  asyncHandler(async (req, res) => {
    const dj = await User.findOne({
      _id: req.params.id,
      isProfilePublic: true,
      isActive: { $ne: false },
    }).select("name avatar profile");
    if (!dj) return res.status(404).send(shell(`<p class="muted">Profil introuvable.</p>`));

    const name = esc(dj.profile?.artistName || dj.name);
    const styles = (dj.profile?.musicStyles || [])
      .slice(0, 4)
      .map((s) => `<span class="pill">${esc(s)}</span>`)
      .join("");
    const avatar = dj.avatar
      ? `<img src="${esc(new URL(dj.avatar, clientUrl()).href)}" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid rgba(162,75,255,.5)"/>`
      : `<div style="width:56px;height:56px;border-radius:50%;background:#171129;border:2px solid rgba(162,75,255,.5);display:grid;place-items:center;font-weight:800;color:#A24BFF">${esc(name[0] || "D")}</div>`;

    res.send(
      shell(`
      <div style="display:flex;gap:14px;align-items:center">${avatar}
        <div><strong style="font-size:17px">${name}</strong>
        <div class="muted">${esc([dj.profile?.city, dj.profile?.country].filter(Boolean).join(", "))}</div></div>
      </div>
      <div style="margin-top:10px">${styles}</div>
      <a class="btn" href="${clientUrl()}/dj/${dj._id}" target="_blank" rel="noopener">Me booker sur DeckLab</a>
      <a class="brand" href="${clientUrl()}" target="_blank" rel="noopener">DECK<b>LAB</b> — la plateforme des DJs</a>`)
    );
  })
);

// Widget établissement : prochaines offres + bouton « Postuler ».
router.get(
  "/venue/:id",
  asyncHandler(async (req, res) => {
    const venue = await Venue.findOne({ _id: req.params.id, isPublished: true }).select(
      "name city country"
    );
    if (!venue) return res.status(404).send(shell(`<p class="muted">Fiche introuvable.</p>`));

    const gigs = await Gig.find({ venue: venue._id, status: "open", date: { $gte: new Date() } })
      .select("title date budget")
      .sort({ date: 1 })
      .limit(5);

    const rows = gigs.length
      ? gigs
          .map(
            (g) => `<div style="padding:9px 0;border-bottom:1px solid rgba(185,160,255,.14)">
              <strong style="font-size:14px">${esc(g.title)}</strong>
              <div class="muted">${new Date(g.date).toLocaleDateString("fr-FR")}${g.budget ? ` · ${g.budget} €` : ""}
                — <a href="${clientUrl()}/booking/${g._id}" target="_blank" rel="noopener">postuler</a></div>
            </div>`
          )
          .join("")
      : `<p class="muted" style="margin-top:8px">Aucune offre ouverte pour le moment.</p>`;

    res.send(
      shell(`
      <strong style="font-size:16px">${esc(venue.name)}</strong>
      <div class="muted">${esc([venue.city, venue.country].filter(Boolean).join(", "))} — offres DJ</div>
      <div style="margin-top:8px">${rows}</div>
      <a class="brand" href="${clientUrl()}" target="_blank" rel="noopener">DECK<b>LAB</b> — la plateforme des DJs</a>`)
    );
  })
);

export default router;
