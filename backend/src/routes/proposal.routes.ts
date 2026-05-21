import { Router } from "express";
import multer from "multer";
import { proposalController } from "../controllers/proposal.controller";
import { reviewerController } from "../controllers/reviewer.controller";
import { laporanController } from "../controllers/laporan.controller";
import { dokumenController } from "../controllers/dokumen.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  createProposalSchema,
  updateProposalSchema,
  updateStatusProposalSchema,
  tugaskanReviewerSchema,
  submitReviewSchema,
  createLaporanSchema,
  updateLaporanSchema,
  createDokumenSchema,
} from "../validators/proposal.validator";

const router = Router();

// multer: simpan di memory (buffer), bukan disk — nanti dikirim ke MySQL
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

// Semua route butuh autentikasi
router.use(authenticate);

// ── Proposal CRUD ─────────────────────────────────
router.get(
  "/",
  authorize("admin", "ketua_prpm", "reviewer"),
  proposalController.getAll,
);
router.get("/my", proposalController.getMy);
router.get("/:id", proposalController.getById);
router.post(
  "/",
  authorize("dosen", "mahasiswa"),
  validate(createProposalSchema),
  proposalController.create,
);
router.patch(
  "/:id",
  authorize("dosen", "mahasiswa"),
  validate(updateProposalSchema),
  proposalController.update,
);
router.post(
  "/:id/submit",
  authorize("dosen", "mahasiswa"),
  proposalController.submit,
);
router.patch(
  "/:id/status",
  authorize("ketua_prpm", "admin"),
  validate(updateStatusProposalSchema),
  proposalController.updateStatus,
);
router.delete(
  "/:id",
  authorize("dosen", "mahasiswa", "admin"),
  proposalController.delete,
);

// ── Dokumen Utama (PDF/DOCX upload ke MySQL) ──────────────────────────────
router.post(
  "/:id/dokumen-utama",
  authorize("dosen", "mahasiswa"),
  upload.single("file"),
  proposalController.uploadDokumen,
);
router.get("/:id/dokumen-utama", proposalController.downloadDokumen);

// ── Reviewer Tugasan ──────────────────────────────
router.post(
  "/:proposalId/reviewers",
  authorize("ketua_prpm", "admin"),
  validate(tugaskanReviewerSchema),
  reviewerController.tugaskan,
);
router.delete(
  "/:proposalId/reviewers/:reviewerId",
  authorize("ketua_prpm", "admin"),
  reviewerController.hapusTugasan,
);
router.get(
  "/:proposalId/reviews",
  authorize("ketua_prpm", "admin", "reviewer"),
  reviewerController.getReviewsByProposal,
);
router.post(
  "/:proposalId/reviews",
  authorize("reviewer"),
  validate(submitReviewSchema),
  reviewerController.submitReview,
);
router.post(
  "/:proposalId/reviews/finalize",
  authorize("reviewer"),
  reviewerController.finalizeReview,
);

// ── Laporan ───────────────────────────────────────
router.get("/:proposalId/laporan", laporanController.getByProposal);
router.post(
  "/:proposalId/laporan",
  authorize("dosen", "mahasiswa"),
  upload.single("file"),           // terima file upload (opsional — bisa tetap pakai URL)
  laporanController.create,
);
router.get("/laporan/:id/download", laporanController.download);
router.patch(
  "/laporan/:id",
  authorize("dosen", "mahasiswa", "admin"),
  validate(updateLaporanSchema),
  laporanController.update,
);
router.delete(
  "/laporan/:id",
  authorize("dosen", "mahasiswa", "admin"),
  laporanController.delete,
);

// ── Dokumen Lampiran ──────────────────────────────
router.get("/:proposalId/dokumen", dokumenController.getByProposal);
router.post(
  "/:proposalId/dokumen",
  authorize("dosen", "mahasiswa"),
  upload.single("file"),          // terima file upload (opsional — bisa tetap pakai URL)
  dokumenController.create,
);
router.get("/dokumen/:id/download", dokumenController.download);
router.delete(
  "/dokumen/:id",
  authorize("dosen", "mahasiswa", "admin"),
  dokumenController.delete,
);

export default router;
