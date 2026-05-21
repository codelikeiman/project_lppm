import { Response } from "express";
import { activityLogService } from "../services/activityLog.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";

export const activityLogController = {
  async getMy(req: AuthRequest, res: Response) {
    const { page = 1, limit = 20 } = req.query as any;
    const result = await activityLogService.findByUser(req.user!.userId, {
      page: Number(page),
      limit: Number(limit),
    });
    return sendSuccess(res, "Activity logs fetched", result.logs, 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  },

  async getAll(req: AuthRequest, res: Response) {
    const { page = 1, limit = 20, userId, action } = req.query as any;
    const result = await activityLogService.findAll({
      page: Number(page),
      limit: Number(limit),
      userId: userId ? Number(userId) : undefined,
      action,
    });
    return sendSuccess(res, "Activity logs fetched", result.logs, 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  },
};
