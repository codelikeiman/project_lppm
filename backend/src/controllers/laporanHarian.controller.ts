import { Response } from "express";
import { laporanHarianService } from "../services/laporanHarian.service";
import { sendSuccess, sendError } from "../utils/response";
import { AuthRequest } from "../types";

export const laporanHarianController = {
  /**
   * GET /mahasiswa/laporan-harian/proposals
   * Daftar proposal di mana user ini adalah anggota (statusUndangan=diterima)
   */
  async getMyProposals(req: AuthRequest, res: Response) {
    const result = await laporanHarianService.getMyProposals(req.user!.userId);
    return sendSuccess(res, "Proposals fetched", result);
  },

  /**
   * GET /mahasiswa/laporan-harian/:proposalId
   * List laporan harian untuk proposal tertentu
   */
  async getByProposal(req: AuthRequest, res: Response) {
    const result = await laporanHarianService.getByProposal(
      Number(req.params.proposalId),
      req.user!.userId,
    );
    return sendSuccess(res, "Laporan harian fetched", result);
  },

  /**
   * POST /mahasiswa/laporan-harian/:proposalId
   * Buat laporan harian (support file upload)
   */
  async create(req: AuthRequest, res: Response) {
    const { tanggal, kegiatan, linkGdrive } = req.body;

    if (!tanggal || !kegiatan) {
      return sendError(res, "Tanggal dan kegiatan wajib diisi", 400);
    }

    const file = (req as any).file as Express.Multer.File | undefined;

    const result = await laporanHarianService.create(
      Number(req.params.proposalId),
      req.user!.userId,
      {
        tanggal: new Date(tanggal),
        kegiatan,
        linkGdrive: linkGdrive || undefined,
        ...(file && {
          dokumenNama: file.originalname,
          dokumenMime: file.mimetype,
          dokumenUkuran: file.size,
          dokumenBlob: file.buffer,
        }),
      },
    );
    return sendSuccess(res, "Laporan harian berhasil dibuat", result, 201);
  },

  /**
   * GET /mahasiswa/laporan-harian/dokumen/:id
   * Download file dokumen laporan harian
   */
  async getDokumen(req: AuthRequest, res: Response) {
    const laporan = await laporanHarianService.getDokumen(
      Number(req.params.id),
      req.user!.userId,
    );
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${laporan.dokumenNama}"`,
    );
    res.setHeader("Content-Type", laporan.dokumenMime!);
    res.send(laporan.dokumenBlob);
  },

  /**
   * DELETE /mahasiswa/laporan-harian/:id
   */
  async delete(req: AuthRequest, res: Response) {
    await laporanHarianService.delete(
      Number(req.params.id),
      req.user!.userId,
    );
    return sendSuccess(res, "Laporan harian berhasil dihapus");
  },
};
