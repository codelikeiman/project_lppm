import { Router } from "express";
import { dashboardController } from "../controllers/dashboard.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";

const router = Router();

router.use(authenticate);

router.get("/stats", authorize("admin", "ketua_prpm"), dashboardController.getStats);

export default router;
