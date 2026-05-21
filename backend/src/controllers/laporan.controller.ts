import { Response } from "express";
import { laporanService } from "../services/laporan.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";

export const laporanController = {
  async getByProposal(req: AuthRequest, res: Response) {
    const result = await laporanService.findByProposal(Number(req.params.proposalId));
    return sendSuccess(res, "Laporan fetched", result);
  },

  async create(req: AuthRequest, res: Response) {
    const file = (req as any).file as Express.Multer.File | undefined;

    const result = await laporanService.create(
      Number(req.params.proposalId),
      req.user!.userId,
      {
        jenis: req.body.jenis,
        judul: req.body.judul,
        dokumenUrl: req.body.dokumenUrl,
        keterangan: req.body.keterangan,
        file,
      },
    );
    return sendSuccess(res, "Laporan diunggah", result, 201);
  },

  async download(req: AuthRequest, res: Response) {
    const laporan = await laporanService.findById(Number(req.params.id));

    if (!laporan || !laporan.dokumenBlob) {
      res.status(404).json({ success: false, message: "File laporan tidak ditemukan." });
      return;
    }

    res.setHeader("Content-Type", laporan.dokumenMime || "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(laporan.dokumenNama || "laporan")}"`,
    );
    res.setHeader("Content-Length", laporan.dokumenUkuran ?? laporan.dokumenBlob.length);
    res.end(laporan.dokumenBlob);
  },

  async update(req: AuthRequest, res: Response) {
    const result = await laporanService.update(Number(req.params.id), req.user!.userId, req.body);
    return sendSuccess(res, "Laporan updated", result);
  },

  async delete(req: AuthRequest, res: Response) {
    await laporanService.delete(Number(req.params.id), req.user!.userId);
    return sendSuccess(res, "Laporan deleted");
  },
};
