import { Response } from "express";
import { proposalService } from "../services/proposal.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";

export const proposalController = {
  async getAll(req: AuthRequest, res: Response) {
    const { page = 1, limit = 10, jenis, status, periodeId, programStudi, tahun, search } = req.query as any;
    const result = await proposalService.findAll({
      page: Number(page),
      limit: Number(limit),
      jenis,
      status,
      periodeId: periodeId ? Number(periodeId) : undefined,
      programStudi,
      tahun: tahun ? Number(tahun) : undefined,
      search,
    });
    return sendSuccess(res, "Proposals fetched", result.proposals, 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  },

  async getById(req: AuthRequest, res: Response) {
    const result = await proposalService.findById(Number(req.params.id));
    return sendSuccess(res, "Proposal fetched", result);
  },

  async getMy(req: AuthRequest, res: Response) {
    const { page = 1, limit = 10, jenis } = req.query as any;
    const result = await proposalService.findByPengusul(req.user!.userId, {
      page: Number(page),
      limit: Number(limit),
      jenis,
    });
    return sendSuccess(res, "My proposals fetched", result.proposals, 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  },

  async create(req: AuthRequest, res: Response) {
    const result = await proposalService.create({
      ...req.body,
      pengusulId: req.user!.userId,
    });
    return sendSuccess(res, "Proposal created", result, 201);
  },

  async update(req: AuthRequest, res: Response) {
    const result = await proposalService.update(Number(req.params.id), req.user!.userId, req.body);
    return sendSuccess(res, "Proposal updated", result);
  },

  async submit(req: AuthRequest, res: Response) {
    const result = await proposalService.submit(Number(req.params.id), req.user!.userId);
    return sendSuccess(res, "Proposal diajukan", result);
  },

  async updateStatus(req: AuthRequest, res: Response) {
    const { status, catatanRevisi } = req.body;
    const result = await proposalService.updateStatus(
      Number(req.params.id),
      req.user!.userId,
      status,
      catatanRevisi,
    );
    return sendSuccess(res, "Status proposal diperbarui", result);
  },

  async delete(req: AuthRequest, res: Response) {
    await proposalService.delete(Number(req.params.id), req.user!.userId);
    return sendSuccess(res, "Proposal deleted");
  },

  // ── Upload Dokumen Utama ──────────────────────────────────────────────────
  async uploadDokumen(req: AuthRequest, res: Response) {
    const proposalId = Number(req.params.id);
    const file = (req as any).file as Express.Multer.File | undefined;

    if (!file) {
      res.status(400).json({ success: false, message: "File tidak ditemukan dalam request." });
      return;
    }

    const allowed = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowed.includes(file.mimetype)) {
      res.status(400).json({ success: false, message: "Hanya file PDF atau DOCX yang diizinkan." });
      return;
    }

    const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
    if (file.size > MAX_SIZE) {
      res.status(400).json({ success: false, message: "Ukuran file maksimal 10 MB." });
      return;
    }

    const result = await proposalService.saveDokumen(proposalId, req.user!.userId, {
      buffer: file.buffer,
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
    });

    return sendSuccess(res, "Dokumen berhasil diunggah", result);
  },

  // ── Download / Serve Dokumen Utama ────────────────────────────────────────
  async downloadDokumen(req: AuthRequest, res: Response) {
    const proposalId = Number(req.params.id);
    const doc = await proposalService.getDokumen(proposalId);

    if (!doc || !doc.dokumenBlob) {
      res.status(404).json({ success: false, message: "Dokumen tidak ditemukan." });
      return;
    }

    res.setHeader("Content-Type", doc.dokumenMime || "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(doc.dokumenNama || "dokumen")}"`,
    );
    res.setHeader("Content-Length", doc.dokumenUkuran ?? doc.dokumenBlob.length);
    res.end(doc.dokumenBlob);
  },
};

