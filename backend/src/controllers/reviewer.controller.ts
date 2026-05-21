import { Response } from "express";
import { reviewerService } from "../services/reviewer.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";

export const reviewerController = {
  async tugaskan(req: AuthRequest, res: Response) {
    const { reviewerIds } = req.body;
    const result = await reviewerService.tugaskan(
      Number(req.params.proposalId),
      reviewerIds,
      req.user!.userId,
    );
    return sendSuccess(res, "Reviewer ditugaskan", result);
  },

  async hapusTugasan(req: AuthRequest, res: Response) {
    await reviewerService.hapusTugasan(
      Number(req.params.proposalId),
      Number(req.params.reviewerId),
      req.user!.userId,
    );
    return sendSuccess(res, "Tugasan reviewer dihapus");
  },

  async submitReview(req: AuthRequest, res: Response) {
    const result = await reviewerService.submitReview(
      Number(req.params.proposalId),
      req.user!.userId,
      req.body,
    );
    return sendSuccess(res, "Review disimpan", result);
  },

  async finalizeReview(req: AuthRequest, res: Response) {
    const result = await reviewerService.finalizeReview(
      Number(req.params.proposalId),
      req.user!.userId,
    );
    return sendSuccess(res, "Review diselesaikan", result);
  },

  async getMyTugasan(req: AuthRequest, res: Response) {
    const { page = 1, limit = 10 } = req.query as any;
    const result = await reviewerService.getMyTugasan(req.user!.userId, {
      page: Number(page),
      limit: Number(limit),
    });
    return sendSuccess(res, "Tugasan review fetched", result.tugasan, 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  },

  async getReviewsByProposal(req: AuthRequest, res: Response) {
    const result = await reviewerService.getReviewsByProposal(Number(req.params.proposalId));
    return sendSuccess(res, "Reviews fetched", result);
  },
};
