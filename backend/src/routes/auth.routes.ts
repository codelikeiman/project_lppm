import { Router } from "express";
import rateLimit from "express-rate-limit";
import { authController } from "../controllers/auth.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  loginSchema,
  registerDosenSchema,
  registerMahasiswaSchema,
  refreshTokenSchema,
  logoutSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators/user.validator";

// #4 — rate limit ketat khusus auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 10,
  message: {
    success: false,
    message: "Too many attempts, try again in 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 jam
  max: 5,
  message: { success: false, message: "Too many registrations from this IP." },
});

const router = Router();

router.post("/login", authLimiter, validate(loginSchema), authController.login);
router.post(
  "/refresh",
  validate(refreshTokenSchema),
  authController.refreshToken,
);
router.post("/logout", validate(logoutSchema), authController.logout);
router.post("/logout-all", authenticate, authController.logoutAll);
router.post(
  "/register/dosen",
  registerLimiter,
  validate(registerDosenSchema),
  authController.registerDosen,
);
router.post(
  "/register/mahasiswa",
  registerLimiter,
  validate(registerMahasiswaSchema),
  authController.registerMahasiswa,
);
router.post(
  "/forgot-password",
  authLimiter,
  validate(forgotPasswordSchema),
  authController.forgotPassword,
);
router.post(
  "/reset-password",
  authLimiter,
  validate(resetPasswordSchema),
  authController.resetPassword,
);
router.get("/me", authenticate, authController.me);

export default router;
