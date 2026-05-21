import { Router } from "express";
import { activityLogController } from "../controllers/activityLog.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";

const router = Router();

router.use(authenticate);

// User lihat riwayat aktivitas sendiri
router.get("/my", activityLogController.getMy);

// Admin lihat semua riwayat
router.get("/", authorize("admin", "ketua_prpm"), activityLogController.getAll);

export default router;
