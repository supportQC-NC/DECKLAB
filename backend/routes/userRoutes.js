import express from "express";
import {
  updateAvatar,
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
import { protect } from "../middleware/authMiddleware.js";
import { loginLimiter, emailLimiter } from "../middleware/rateLimiters.js";
import { uploadAvatar } from "../middleware/uploadMiddleware.js";
import verifyCaptcha from "../middleware/captchaMiddleware.js";

const router = express.Router();

router.route("/").post(emailLimiter, verifyCaptcha, registerUser);
router.post("/login", loginLimiter, loginUser);
router.post("/logout", logoutUser);
router.get("/dj/:id", getPublicDjProfile); // profil public (opt-in)
router.post("/profile/avatar", protect, uploadAvatar.single("image"), updateAvatar);
router
  .route("/profile")
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);
router.put("/verify-email/:token", verifyEmail);
router.post("/resend-verification", emailLimiter, resendVerification);
router.post("/forgot-password", emailLimiter, verifyCaptcha, forgotPassword);
router.put("/reset-password/:token", resetPassword);

export default router;
