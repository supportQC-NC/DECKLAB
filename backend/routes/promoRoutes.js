// routes/promoRoutes.js — Promo Studio (DEC-081), /api/promo.
// Tout le module exige DJ Pro actif ou admin/superadmin (requirePromo) ;
// l'annuaire des cibles se gère côté admin uniquement.
import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  requirePromo,
  getTargets,
  createMyTarget,
  updateMyTarget,
  deleteMyTarget,
  importMyTargets,
  getCampaigns,
  duplicateCampaign,
  exportCampaignCsv,
  createSmartlink,
  getPublicRelease,
  sendItemFollowUp,
  getPromoStats,
  downloadOneSheet,
  getTemplates,
  createTemplate,
  deleteTemplate,
  setSocialGoal,
  createCampaign,
  updateCampaign,
  addCampaignItems,
  updateCampaignItem,
  generateItemPitch,
  sendItemPitch,
  getPlans,
  generateComPlan,
  deletePlan,
  getSocialOverview,
  addSocialAccount,
  deleteSocialAccount,
  addSnapshots,
  refreshYoutube,
  setReportPref,
  getSmtpSettings,
  saveSmtpSettings,
  testSmtpSettings,
  deleteSmtpSettings,
  triggerPromoSweep,
  getAdminTargets,
  createTarget,
  updateTarget,
  deleteTarget,
} from "../controllers/promoController.js";

const router = express.Router();

// ===== PUBLIC (avant protect) : smartlink d'une sortie, /r/<slug> côté front.
router.get("/public/release/:slug", getPublicRelease);

router.use(protect, requirePromo);

// ===== Annuaire (global + cibles PRIVÉES de l'utilisateur) =====
router.route("/targets").get(getTargets).post(createMyTarget);
router.post("/targets/import", importMyTargets);
router.route("/targets/:id").put(updateMyTarget).delete(deleteMyTarget);

// ===== Stats, plaquette PDF, modèles =====
router.get("/stats", getPromoStats);
router.get("/onesheet.pdf", downloadOneSheet);
router.route("/templates").get(getTemplates).post(createTemplate);
router.delete("/templates/:id", deleteTemplate);

// ===== Campagnes d'outreach =====
router.route("/campaigns").get(getCampaigns).post(createCampaign);
router.put("/campaigns/:id", updateCampaign);
router.post("/campaigns/:id/items", addCampaignItems);
router.put("/campaigns/:id/items/:itemId", updateCampaignItem);
router.post("/campaigns/:id/duplicate", duplicateCampaign);
router.post("/campaigns/:id/smartlink", createSmartlink);
router.get("/campaigns/:id/export.csv", exportCampaignCsv);
router.post("/campaigns/:id/items/:itemId/generate", generateItemPitch);
router.post("/campaigns/:id/items/:itemId/send", sendItemPitch);
router.post("/campaigns/:id/items/:itemId/send-followup", sendItemFollowUp);

// ===== Plans de communication =====
router.get("/plans", getPlans);
router.post("/plans/generate", generateComPlan);
router.delete("/plans/:id", deletePlan);

// ===== Followers =====
router.get("/social", getSocialOverview);
router.post("/social/accounts", addSocialAccount);
router.delete("/social/accounts/:id", deleteSocialAccount);
router.put("/social/accounts/:id/goal", setSocialGoal);
router.post("/social/snapshots", addSnapshots);
router.post("/social/refresh-youtube", refreshYoutube);

// ===== SMTP personnel =====
router
  .route("/smtp")
  .get(getSmtpSettings)
  .put(saveSmtpSettings)
  .delete(deleteSmtpSettings);
router.post("/smtp/test", testSmtpSettings);
router.put("/report-pref", setReportPref);

// ===== Admin — annuaire =====
router.use("/admin", authorize("admin", "superadmin"));
router.post("/admin/run-sweep", triggerPromoSweep);
router.route("/admin/targets").get(getAdminTargets).post(createTarget);
router.route("/admin/targets/:id").put(updateTarget).delete(deleteTarget);

export default router;
