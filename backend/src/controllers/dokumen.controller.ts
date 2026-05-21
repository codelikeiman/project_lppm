import { Response } from "express";
import { dokumenService } from "../services/dokumen.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";

export const dokumenController = {
  async getByProposal(req: AuthRequest, res: Response) {
    const result = await dokumenService.findByProposal(Number(req.params.proposalId));
    return sendSuccess(res, "Dokumen fetched", result);
  },

  async create(req: AuthRequest, res: Response) {
    const file = (req as any).file as Express.Multer.File | undefined;

    const result = await dokumenService.create(
      Number(req.params.proposalId),
      req.user!.userId,
      {
        namaFile: req.body.namaFile,
        fileUrl: req.body.fileUrl,
        ukuran: req.body.ukuran ? Number(req.body.ukuran) : undefined,
        file,
      },
    );
    return sendSuccess(res, "Dokumen uploaded", result, 201);
  },

  async download(req: AuthRequest, res: Response) {
    const dok = await dokumenService.findById(Number(req.params.id));

    if (!dok || !dok.fileBlob) {
      res.status(404).json({ success: false, message: "File dokumen tidak ditemukan." });
      return;
    }

    res.setHeader("Content-Type", dok.fileMime || "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(dok.fileNama || dok.namaFile)}"`,
    );
    res.setHeader("Content-Length", dok.ukuran ?? (dok.fileBlob as Buffer).length);
    res.end(dok.fileBlob);
  },

  async delete(req: AuthRequest, res: Response) {
    await dokumenService.delete(Number(req.params.id), req.user!.userId);
    return sendSuccess(res, "Dokumen deleted");
  },
};
