import { Router } from "express";
import { proposalDosenController } from "../controllers/Proposaldosen.controller ";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { createProposalSchema, updateProposalSchema } from "../validators/proposal.validator";

const router = Router();

router.use(authenticate);
router.use(authorize("dosen", "mahasiswa"));

// Static routes first (before /:id)
router.get("/stats", proposalDosenController.getStats);
router.get("/members/search", proposalDosenController.searchMembers);
router.get("/invitations", proposalDosenController.getMyInvitations);
router.patch("/invitations/:id", proposalDosenController.respondInvitation);

// List & Create
router.get("/", proposalDosenController.getMyProposals);
router.post("/", validate(createProposalSchema), proposalDosenController.create);

// Single proposal
router.get("/:id", proposalDosenController.getById);
router.patch("/:id", validate(updateProposalSchema), proposalDosenController.update);
router.post("/:id/submit", proposalDosenController.submit);
router.delete("/:id", proposalDosenController.delete);

export default router;
