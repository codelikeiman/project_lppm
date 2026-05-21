import { Response } from "express";
import { proposalDosenService } from "../services/Proposaldosen.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";

export const proposalDosenController = {
  async getMyProposals(req: AuthRequest, res: Response) {
    const { page = 1, limit = 10, jenis, status, search } = req.query as any;
    const result = await proposalDosenService.findMyProposals(
      req.user!.userId,
      { page: Number(page), limit: Number(limit), jenis, status, search },
    );
    return sendSuccess(res, "Proposals fetched", result.proposals, 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  },

  async getStats(req: AuthRequest, res: Response) {
    const stats = await proposalDosenService.getStats(req.user!.userId);
    return sendSuccess(res, "Stats fetched", stats);
  },

  async getById(req: AuthRequest, res: Response) {
    const result = await proposalDosenService.findMyProposalById(
      Number(req.params.id),
      req.user!.userId,
    );
    return sendSuccess(res, "Proposal fetched", result);
  },

  async create(req: AuthRequest, res: Response) {
    const result = await proposalDosenService.create({
      ...req.body,
      pengusulId: req.user!.userId,
    });
    return sendSuccess(res, "Proposal berhasil dibuat", result, 201);
  },

  async update(req: AuthRequest, res: Response) {
    const result = await proposalDosenService.update(
      Number(req.params.id),
      req.user!.userId,
      req.body,
    );
    return sendSuccess(res, "Proposal berhasil diperbarui", result);
  },

  async submit(req: AuthRequest, res: Response) {
    const result = await proposalDosenService.submit(
      Number(req.params.id),
      req.user!.userId,
    );
    return sendSuccess(res, "Proposal berhasil diajukan", result);
  },

  async delete(req: AuthRequest, res: Response) {
    await proposalDosenService.delete(Number(req.params.id), req.user!.userId);
    return sendSuccess(res, "Proposal berhasil dihapus");
  },

  async searchMembers(req: AuthRequest, res: Response) {
    const { q = "" } = req.query as any;
    // Bug 3 fix: return clear error when query is too short, instead of silent empty array
    if (!q || String(q).trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Ketik minimal 2 karakter untuk mencari pengguna",
      });
    }
    const users = await proposalDosenService.searchUsers(
      String(q),
      req.user!.userId,
    );
    return sendSuccess(res, "Users fetched", users);
  },

  async getMyInvitations(req: AuthRequest, res: Response) {
    const invitations = await proposalDosenService.getMyInvitations(
      req.user!.userId,
    );
    return sendSuccess(res, "Invitations fetched", invitations);
  },

  async respondInvitation(req: AuthRequest, res: Response) {
    const { status } = req.body;
    if (!["diterima", "ditolak"].includes(status)) {
      return res
        .status(400)
        .json({ message: "Status harus diterima atau ditolak" });
    }
    const result = await proposalDosenService.respondInvitation(
      Number(req.params.id),
      req.user!.userId,
      status,
    );
    return sendSuccess(res, `Undangan berhasil ${status}`, result);
  },
};
