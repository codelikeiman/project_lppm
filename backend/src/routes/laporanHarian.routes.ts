import { Router } from "express";
import multer from "multer";
import { laporanHarianController } from "../controllers/laporanHarian.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Hanya file PDF atau DOCX yang diizinkan."));
    }
  },
});

router.use(authenticate);
router.use(authorize("mahasiswa"));

// List proposal di mana user ini adalah anggota
router.get("/proposals", laporanHarianController.getMyProposals);

// Download dokumen (static route sebelum :proposalId)
router.get("/dokumen/:id", laporanHarianController.getDokumen);

// List & create laporan harian per proposal
router.get("/:proposalId", laporanHarianController.getByProposal);
router.post(
  "/:proposalId",
  upload.single("file"),
  laporanHarianController.create,
);

// Hapus laporan
router.delete("/:id", laporanHarianController.delete);

export default router;
