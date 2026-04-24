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

// All routes require authentication
router.use(authenticate);

// Admin only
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

// Own profile (any authenticated user)
router.patch("/profile/me", userController.updateProfile);
router.patch("/profile/password", userController.changePassword);

export default router;
