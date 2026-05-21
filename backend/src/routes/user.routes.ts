import { Router } from "express";
import { userController } from "../controllers/user.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  updateUserStatusSchema,
  assignRoleSchema,
  paginationSchema,
} from "../validators/user.validator";

const router = Router();

router.use(authenticate);

// ── Semua user authenticated: search user untuk dropdown anggota ──────────────
// Hanya return id, name, email, programStudi — tidak ada data sensitif
router.get("/search", userController.search);

// ── Own profile (harus sebelum /:id agar tidak tertangkap sebagai param) ──────
router.patch("/profile/me", userController.updateProfile);
router.patch("/profile/password", userController.changePassword);

// ── Admin & Ketua PRPM ────────────────────────────────────────────────────────
router.get(
  "/",
  authorize("admin", "ketua_prpm"),
  validate(paginationSchema, "query"),
  userController.getAll,
);
router.get("/:id", authorize("admin", "ketua_prpm"), userController.getById);
router.patch(
  "/:id/status",
  authorize("admin"),
  validate(updateUserStatusSchema),
  userController.updateStatus,
);
router.patch(
  "/:id/roles",
  authorize("admin"),
  validate(assignRoleSchema),
  userController.assignRoles,
);
router.delete("/:id", authorize("admin"), userController.deleteUser);

export default router;
