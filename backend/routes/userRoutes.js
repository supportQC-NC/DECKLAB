import express from "express";
import {
  getMyReferral,
  updateAvatar,
  getMyOverview,
  generateQuotePdf,
  addPressPhoto,
  removePressPhoto,
  updateCover,
  getDjDirectory,
  getPublicDjProfile,
  registerUser,
  verifyEmail,
  resendVerification,
  loginUser,
  logoutUser,
  getUserProfile,
  updateUserProfile,
  forgotPassword,
  resetPassword,
} from "../controllers/userController.js";
import {
  getSessions,
  revokeSession,
  setupTwoFactor,
  enableTwoFactor,
  disableTwoFactor,
  regenerateBackupCodes,
  exportMyData,
  deleteMyAccount,
} from "../controllers/accountSecurityController.js";
import { protect } from "../middleware/authMiddleware.js";
import { loginLimiter, emailLimiter } from "../middleware/rateLimiters.js";
import { uploadAvatar, uploadCover, uploadPressPhoto } from "../middleware/uploadMiddleware.js";
import verifyCaptcha from "../middleware/captchaMiddleware.js";

const router = express.Router();

router.route("/").post(emailLimiter, verifyCaptcha, registerUser);
router.post("/login", loginLimiter, loginUser);
router.post("/logout", logoutUser);
router.get("/djs", getDjDirectory); // annuaire public (IDEA-029)
router.get("/dj/:id", getPublicDjProfile); // profil public (opt-in)
router.get("/me/overview", protect, getMyOverview); // Mon espace (DEC-082)
router.post("/me/quote-pdf", protect, generateQuotePdf); // devis DJ (§6, DEC-087)
router.post("/profile/avatar", protect, uploadAvatar.single("image"), updateAvatar);
router.post("/profile/press-photos", protect, uploadPressPhoto.single("image"), addPressPhoto);
router.delete("/profile/press-photos", protect, removePressPhoto);
router.post("/profile/cover", protect, uploadCover.single("image"), updateCover);
// ===== RGPD & sécurité (IDEA-028) =====
router.get("/profile/sessions", protect, getSessions);
router.delete("/profile/sessions/:jti", protect, revokeSession);
router.post("/profile/2fa/setup", protect, setupTwoFactor);
router.post("/profile/2fa/verify", protect, enableTwoFactor);
router.post("/profile/2fa/disable", protect, disableTwoFactor);
router.post("/profile/2fa/backup-codes", protect, regenerateBackupCodes);
router.get("/profile/export", protect, exportMyData);
router.get("/profile/referral", protect, getMyReferral);
router
  .route("/profile")
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile)
  .delete(protect, deleteMyAccount);
router.put("/verify-email/:token", verifyEmail);
router.post("/resend-verification", emailLimiter, resendVerification);
router.post("/forgot-password", emailLimiter, verifyCaptcha, forgotPassword);
router.put("/reset-password/:token", resetPassword);

export default router;
