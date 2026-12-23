import express from "express";
import {
  getDashboardStats,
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
  uploadCover,
  createCategory,
  deleteCategory,
} from "../controllers/blogController.js";
import {
  getAdminVenues,
  deleteVenue,
  getAdminClaims,
  handleClaim,
} from "../controllers/venueController.js";
import { getAdminPlans, updatePlan } from "../controllers/planController.js";
import {
  getAdminCourses,
  getAdminCourse,
  createCourse,
  updateCourse,
  deleteCourse,
} from "../controllers/academyController.js";
import { getAdminGigs, deleteGig } from "../controllers/bookingController.js";
import { getAdminPayments } from "../controllers/paymentController.js";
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
router.post("/blog/upload", uploadBlogImage.single("image"), uploadCover);
router.post("/blog/categories", createCategory);
router.delete("/blog/categories/:id", deleteCategory);

// ========== Établissements & revendications (itération 3 — DEC-018) ==========
router.get("/venues", getAdminVenues);
router.delete("/venues/:id", deleteVenue);
router.get("/claims", getAdminClaims);
router.put("/claims/:id", handleClaim);

// ========== Offres d'abonnement (itération 4 — DEC-019) ==========
router.get("/plans", getAdminPlans);
router.put("/plans/:key", updatePlan);

// ========== Formations DJ Academy (module 4 — DEC-024) ==========
router.get("/academy", getAdminCourses);
router.get("/academy/:id", getAdminCourse);
router.post("/academy", createCourse);
router.put("/academy/:id", updateCourse);
router.delete("/academy/:id", deleteCourse);

// ========== Offres de prestations (module 5 — DEC-026) ==========
router.get("/gigs", getAdminGigs);
router.delete("/gigs/:id", deleteGig);

// ========== Paiements (DEC-027) ==========
router.get("/payments", getAdminPayments);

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
