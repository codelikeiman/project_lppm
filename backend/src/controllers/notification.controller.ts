import { Response } from "express";
import { notificationService } from "../services/notification.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";

export const notificationController = {
  async getMy(req: AuthRequest, res: Response) {
    const { page = 1, limit = 20, onlyUnread } = req.query as any;
    const result = await notificationService.findByUser(req.user!.userId, {
      page: Number(page),
      limit: Number(limit),
      onlyUnread: onlyUnread === "true",
    });
    return sendSuccess(res, "Notifications fetched", result.notifications, 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  },

  async markRead(req: AuthRequest, res: Response) {
    await notificationService.markRead(Number(req.params.id), req.user!.userId);
    return sendSuccess(res, "Notification marked as read");
  },

  async markAllRead(req: AuthRequest, res: Response) {
    await notificationService.markAllRead(req.user!.userId);
    return sendSuccess(res, "All notifications marked as read");
  },

  async delete(req: AuthRequest, res: Response) {
    await notificationService.delete(Number(req.params.id), req.user!.userId);
    return sendSuccess(res, "Notification deleted");
  },
};
