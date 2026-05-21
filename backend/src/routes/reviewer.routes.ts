import { Router } from "express";
import { reviewerController } from "../controllers/reviewer.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";

const router = Router();

router.use(authenticate);

// Reviewer lihat tugasan sendiri (dosen/mahasiswa bisa juga ditugaskan sebagai reviewer)
router.get("/my-tugasan", authorize("reviewer", "dosen", "mahasiswa"), reviewerController.getMyTugasan);

export default router;
