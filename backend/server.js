// backend/server.js
import "./loadEnv.js"; // ⬅️ DOIT rester la toute première ligne (charge dotenv avant tout)
import "./config/dnsFix.js"; // Résolveurs DNS publics — requis pour les requêtes SRV de mongodb+srv
import path from "path";
import fs from "fs";
import express from "express";
import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";

import connectDB from "./config/db.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import { startSubscriptionScheduler } from "./services/subscriptionService.js";
import { metaForPath, injectMeta, buildSitemap } from "./services/seoService.js";

// Import des routes
import healthRoutes from "./routes/healthRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import venueRoutes from "./routes/venueRoutes.js";
import moderationRoutes from "./routes/moderationRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import planRoutes from "./routes/planRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import academyRoutes from "./routes/academyRoutes.js";
import gigRoutes from "./routes/gigRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import discoveryRoutes from "./routes/discoveryRoutes.js";
import configRoutes from "./routes/configRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import stemRoutes from "./routes/stemRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import creditRoutes from "./routes/creditRoutes.js";
import newsletterRoutes from "./routes/newsletterRoutes.js";
import partyRoutes from "./routes/partyRoutes.js";
import gamifyRoutes from "./routes/gamifyRoutes.js";
import contestRoutes from "./routes/contestRoutes.js";
import communityRoutes from "./routes/communityRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import marketRoutes from "./routes/marketRoutes.js";
import crewRoutes from "./routes/crewRoutes.js";
import sceneRoutes from "./routes/sceneRoutes.js";
import radioRoutes from "./routes/radioRoutes.js";
import resourceRoutes from "./routes/resourceRoutes.js";
import promoRoutes from "./routes/promoRoutes.js";
import embedRoutes from "./routes/embedRoutes.js";
import { startStemService } from "./services/stemService.js";
import { startLifecycleScheduler } from "./services/lifecycleService.js";
import { scheduleLinkCheck } from "./services/linkCheckService.js";
import { schedulePromoSweep } from "./services/promoReminderService.js";

const PORT = process.env.PORT || 5000;

connectDB();

const app = express();

// Compression — sauf pour les flux SSE (IDEA-021), que le tampon casserait.
app.use(
  compression({
    filter: (req, res) =>
      req.path.endsWith("/stream") ? false : compression.filter(req, res),
  })
);
app.use(
  express.json({
    // Corps brut conservé pour vérifier la signature des webhooks MobuPay
    // (un JSON re-sérialisé produirait un HMAC différent — DEC-027).
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Routes API
app.use("/api/health", healthRoutes);
app.use("/api/config", configRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/blog", blogRoutes);
app.use("/api/venues", venueRoutes);
app.use("/api/moderation", moderationRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/plans", planRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/academy", academyRoutes);
app.use("/api/gigs", gigRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/discovery", discoveryRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/stems", stemRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/credits", creditRoutes);
app.use("/api/newsletter", newsletterRoutes);
app.use("/api/party", partyRoutes);
app.use("/api/gamify", gamifyRoutes);
app.use("/api/contests", contestRoutes);
app.use("/api/community", communityRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/market", marketRoutes);
app.use("/api/crews", crewRoutes);
app.use("/api/scene", sceneRoutes);
app.use("/api/radio", radioRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/promo", promoRoutes);
// Widgets embarquables (IDEA-035) — pages HTML autonomes, intégrables en iframe.
app.use("/embed", embedRoutes);

// Fichiers uploadés (photos établissements, etc.)
const __dirname = path.resolve();
// Les fichiers de stems sont privés (DEC-031) : servis uniquement via
// /api/stems/:id/files/:stem après contrôle du propriétaire, jamais en statique.
app.use("/uploads/stems", (req, res) =>
  res.status(403).json({ message: "Accès direct interdit" })
);
// Les justificatifs d'avis sont confidentiels (DEC-034) : jamais servis.
app.use("/uploads/reviews", (req, res) =>
  res.status(403).json({ message: "Accès direct interdit" })
);
// Les vidéos de leçons sont premium (IDEA-025) : servies uniquement via
// /api/academy/video/… après contrôle d'accès au cours.
app.use("/uploads/videos", (req, res) =>
  res.status(403).json({ message: "Accès direct interdit" })
);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ===== SEO (IDEA-024) : robots.txt + sitemap.xml générés depuis la base =====
const publicOrigin = () =>
  process.env.CLIENT_URL || process.env.PUBLIC_SERVER_URL || "http://localhost:3000";

app.get("/robots.txt", (req, res) => {
  res.type("text/plain").send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /profile\nSitemap: ${publicOrigin()}/sitemap.xml\n`
  );
});

app.get("/sitemap.xml", async (req, res, next) => {
  try {
    res.type("application/xml").send(await buildSitemap(publicOrigin()));
  } catch (error) {
    next(error);
  }
});

// En production, Express sert le build du frontend avec métadonnées dynamiques
// (IDEA-024) : titre, description et Open Graph injectés selon la route — les
// robots et les aperçus de partage voient de vraies pages.
if (process.env.NODE_ENV === "production") {
  const indexPath = path.resolve(__dirname, "frontend", "build", "index.html");
  let indexHtml = "";
  try {
    indexHtml = fs.readFileSync(indexPath, "utf8");
  } catch {
    console.error("[seo] build/index.html introuvable — lancez le build frontend");
  }

  app.use(express.static(path.join(__dirname, "frontend", "build"), { index: false }));
  app.get(/^(?!\/api|\/uploads).*/, async (req, res) => {
    if (!indexHtml) return res.sendFile(indexPath);
    try {
      const meta = await metaForPath(req.path);
      return res
        .type("html")
        .send(injectMeta(indexHtml, meta, `${publicOrigin()}${req.originalUrl}`));
    } catch {
      return res.type("html").send(indexHtml);
    }
  });
} else {
  app.get("/", (req, res) => {
    res.send("DeckLab API is running...");
  });
}

// Gestion centralisée des erreurs
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 DeckLab server is running on http://localhost:${PORT}`);
  // Rappels et expirations d'abonnements (DEC-028).
  startSubscriptionScheduler();
  // Séparation de stems : purge des jobs interrompus + nettoyage 24 h (DEC-031).
  startStemService();
  // E-mails de cycle de vie : relances de progression Academy (DEC-042).
  startLifecycleScheduler();
  scheduleLinkCheck(); // Ressources : vérification hebdomadaire des liens (DEC-078)
  schedulePromoSweep(); // Promo Studio : relances dues + rappels de relevé (DEC-081)
});
