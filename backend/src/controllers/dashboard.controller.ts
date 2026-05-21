import { Response } from "express";
import { dashboardService } from "../services/dashboard.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";

export const dashboardController = {
  async getStats(req: AuthRequest, res: Response) {
    const { tahun, jenis } = req.query as any;
    const result = await dashboardService.getStats({
      tahun: tahun ? Number(tahun) : undefined,
      jenis,
    });
    return sendSuccess(res, "Dashboard stats fetched", result);
  },
};
