import express from "express";
import {
  getDashboardStats,
  getPendingCounts,
  getSystemHealth,
  getRevenueStats,
  globalAdminSearch,
  getUsers,
  updateUserRole,
  toggleUserActive,
  deleteUser,
  getSettings,
  upsertSetting,
  getAdminLogs,
} from "../controllers/adminController.js";
import {
  getAdminArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  translateArticleAdmin,
  uploadCover,
  createCategory,
  deleteCategory,
} from "../controllers/blogController.js";
import {
  getAdminVenues,
  deleteVenue,
  getAdminClaims,
  handleClaim,
  osmPreview,
  osmImport,
} from "../controllers/venueController.js";
import { getAdminPlans, updatePlan, createPlan, deletePlan } from "../controllers/planController.js";
import {
  getAdminCourses,
  getAdminCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  uploadVideo,
  getAdminPaths,
  createPath,
  updatePath,
  deletePath,
  translateCourseAdmin,
} from "../controllers/academyController.js";
import { uploadLessonVideo } from "../middleware/uploadMiddleware.js";
import {
  exportUsers,
  exportSubscribers,
  exportPayments,
} from "../controllers/exportController.js";
import { getAdminGigs, closeGig, deleteGig } from "../controllers/bookingController.js";
import {
  getAdminPayments,
  getPromos,
  createPromo,
  updatePromo,
  deletePromo,
} from "../controllers/paymentController.js";
import {
  getAdminResources,
  createResource,
  updateResource,
  deleteResource,
} from "../controllers/discoveryController.js";
import {
  getAdminReviews,
  moderateReview,
} from "../controllers/reviewController.js";
import {
  getSubscribers,
  deleteSubscriber,
  sendCampaign,
  sendTest,
  getCampaigns,
} from "../controllers/newsletterController.js";
import {
  getAdminContests,
  createContest,
  updateContest,
  deleteEntry,
} from "../controllers/contestController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { uploadBlogImage } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Tout le back-office exige une session admin ou superadmin (DEC-016).
// Les écrans de modération ajouteront le rôle moderateur sur leurs routes.
router.use(protect, authorize("admin", "superadmin"));

router.get("/stats", getDashboardStats);
router.get("/pending", getPendingCounts);
router.get("/health", getSystemHealth);
router.get("/revenue", getRevenueStats); // revenus (DEC-087)
router.get("/search", globalAdminSearch);
router.get("/users", getUsers);
router.put("/users/:id/role", updateUserRole);
router.put("/users/:id/active", toggleUserActive);
router.delete("/users/:id", deleteUser);
router.get("/settings", getSettings);
router.put("/settings/:key", upsertSetting);
router.get("/logs", getAdminLogs);

// ========== Blog (itération 2 — DEC-017) ==========
router.get("/blog/articles", getAdminArticles);
router.post("/blog/articles", createArticle);
router.put("/blog/articles/:id", updateArticle);
router.delete("/blog/articles/:id", deleteArticle);
router.post("/blog/articles/:id/translate", translateArticleAdmin); // IDEA-026
router.post("/blog/upload", uploadBlogImage.single("image"), uploadCover);
router.post("/blog/categories", createCategory);
router.delete("/blog/categories/:id", deleteCategory);

// ========== Établissements & revendications (itération 3 — DEC-018) ==========
router.get("/venues", getAdminVenues);
router.delete("/venues/:id", deleteVenue);
// Import OpenStreetMap (IDEA-027) — prévisualisation puis import sélectif.
router.post("/venues/osm/preview", osmPreview);
router.post("/venues/osm/import", osmImport);
router.get("/claims", getAdminClaims);
router.put("/claims/:id", handleClaim);

// ========== Offres d'abonnement (itération 4 — DEC-019) ==========
router.get("/plans", getAdminPlans);
router.post("/plans", createPlan);
router.put("/plans/:key", updatePlan);
router.delete("/plans/:key", deletePlan);

// ========== Formations DJ Academy (module 4 — DEC-024) ==========
router.get("/academy", getAdminCourses);
// Vidéos de leçons + parcours (IDEA-025) — avant /academy/:id.
router.post("/academy/videos", uploadLessonVideo.single("video"), uploadVideo);
router.route("/academy/paths").get(getAdminPaths).post(createPath);
router.route("/academy/paths/:id").put(updatePath).delete(deletePath);
router.post("/academy/:id/translate", translateCourseAdmin); // IDEA-026
router.get("/academy/:id", getAdminCourse);
router.post("/academy", createCourse);
router.put("/academy/:id", updateCourse);
router.delete("/academy/:id", deleteCourse);

// ========== Offres de prestations (module 5 — DEC-026) ==========
router.get("/gigs", getAdminGigs);
router.put("/gigs/:id/close", closeGig); // modération (DEC-085)
router.delete("/gigs/:id", deleteGig);

// ========== Paiements (DEC-027) ==========
router.get("/payments", getAdminPayments);
// Exports CSV (IDEA-046)
router.get("/export/users.csv", exportUsers);
router.get("/export/subscribers.csv", exportSubscribers);
router.get("/export/payments.csv", exportPayments);
// Codes promo (IDEA-023)
router.route("/promos").get(getPromos).post(createPromo);
router.route("/promos/:id").put(updatePromo).delete(deletePromo);

// ========== Music Discovery (module 6 — DEC-028) ==========
router.get("/discovery", getAdminResources);
router.post("/discovery", createResource);
router.put("/discovery/:id", updateResource);
router.delete("/discovery/:id", deleteResource);

// ========== Avis professionnels (DEC-034) ==========
router.get("/reviews", getAdminReviews);
router.put("/reviews/:id", moderateReview);

// ========== Newsletter (DEC-042, éditeur & historique DEC-052) ==========
router.get("/newsletter", getSubscribers);
router.get("/newsletter/campaigns", getCampaigns);
router.delete("/newsletter/:id", deleteSubscriber);
router.post("/newsletter/campaign", sendCampaign);
router.post("/newsletter/test", sendTest);

// ========== Concours de mix (DEC-050) ==========
router.get("/contests", getAdminContests);
router.post("/contests", createContest);
router.put("/contests/:id", updateContest);
router.delete("/contests/entries/:entryId", deleteEntry);

export default router;
