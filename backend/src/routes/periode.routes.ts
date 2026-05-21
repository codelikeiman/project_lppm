import { Router } from "express";
import { periodeController } from "../controllers/periode.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  createPeriodeSchema,
  updatePeriodeSchema,
} from "../validators/periode.validator";

const router = Router();

router.use(authenticate);

router.get("/", periodeController.getAll);
router.get("/:id", periodeController.getById);
router.post(
  "/",
  authorize("admin", "ketua_prpm"),
  validate(createPeriodeSchema),
  periodeController.create,
);
router.patch(
  "/:id",
  authorize("admin", "ketua_prpm"),
  validate(updatePeriodeSchema),
  periodeController.update,
);
router.delete(
  "/:id",
  authorize("admin", "ketua_prpm"),
  periodeController.delete,
);

export default router;
