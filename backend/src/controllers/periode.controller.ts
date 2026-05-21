import { Response } from "express";
import { periodeService } from "../services/periode.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";

export const periodeController = {
  async getAll(req: AuthRequest, res: Response) {
    const { jenis, tahun, isAktif } = req.query as any;
    const result = await periodeService.findAll({
      jenis,
      tahun: tahun ? Number(tahun) : undefined,
      isAktif: isAktif !== undefined ? isAktif === "true" : undefined,
    });
    return sendSuccess(res, "Periode fetched", result);
  },

  async getById(req: AuthRequest, res: Response) {
    const result = await periodeService.findById(Number(req.params.id));
    return sendSuccess(res, "Periode fetched", result);
  },

  async create(req: AuthRequest, res: Response) {
    const result = await periodeService.create(req.body);
    return sendSuccess(res, "Periode created", result, 201);
  },

  async update(req: AuthRequest, res: Response) {
    const result = await periodeService.update(Number(req.params.id), req.body);
    return sendSuccess(res, "Periode updated", result);
  },

  async delete(req: AuthRequest, res: Response) {
    await periodeService.delete(Number(req.params.id));
    return sendSuccess(res, "Periode deleted");
  },
};
