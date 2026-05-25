import { Response } from "express";
import { laporanService } from "../services/laporan.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";

type LaporanByIdParams = {
  id: string;
};

type LaporanByProposalParams = {
  proposalId: string;
};

type TypedAuthRequest<TParams = Record<string, string>> = AuthRequest & {
  params: TParams;
};

function parseRequiredNumberParam(
  value: string | undefined,
  paramName: string,
): number {
  const parsedValue = Number(value);

  if (!value || Number.isNaN(parsedValue)) {
    const error = new Error(`Parameter ${paramName} tidak valid.`);
    (error as any).statusCode = 400;
    throw error;
  }

  return parsedValue;
}

function getAuthenticatedUserId(req: AuthRequest): number {
  const userId = req.user?.userId;

  if (!userId) {
    const error = new Error("Unauthorized");
    (error as any).statusCode = 401;
    throw error;
  }

  return userId;
}

function getUploadedFile(req: AuthRequest): Express.Multer.File | undefined {
  return (req as AuthRequest & { file?: Express.Multer.File }).file;
}

function sendLaporanFile(
  res: Response,
  laporan: {
    dokumenBlob: Buffer | Uint8Array | null;
    dokumenMime?: string | null;
    dokumenNama?: string | null;
    dokumenUkuran?: number | null;
  },
) {
  res.setHeader(
    "Content-Type",
    laporan.dokumenMime || "application/octet-stream",
  );
  res.setHeader(
    "Content-Disposition",
    `inline; filename="${encodeURIComponent(laporan.dokumenNama || "laporan")}"`,
  );
  res.setHeader(
    "Content-Length",
    laporan.dokumenUkuran ?? laporan.dokumenBlob!.length,
  );
  res.end(laporan.dokumenBlob);
}

export const laporanController = {
  async getByProposal(
    req: TypedAuthRequest<LaporanByProposalParams>,
    res: Response,
  ) {
    const proposalId = parseRequiredNumberParam(
      req.params.proposalId,
      "proposalId",
    );
    const result = await laporanService.findByProposal(proposalId);

    return sendSuccess(res, "Laporan fetched", result);
  },

  async create(req: TypedAuthRequest<LaporanByProposalParams>, res: Response) {
    const proposalId = parseRequiredNumberParam(
      req.params.proposalId,
      "proposalId",
    );
    const userId = getAuthenticatedUserId(req);
    const file = getUploadedFile(req);

    const result = await laporanService.create(proposalId, userId, {
      jenis: req.body.jenis,
      judul: req.body.judul,
      dokumenUrl: req.body.dokumenUrl,
      keterangan: req.body.keterangan,
      file,
    });

    return sendSuccess(res, "Laporan diunggah", result, 201);
  },

  async download(req: TypedAuthRequest<LaporanByIdParams>, res: Response) {
    const laporanId = parseRequiredNumberParam(req.params.id, "id");
    const laporan = await laporanService.findById(laporanId);

    if (!laporan || !laporan.dokumenBlob) {
      res
        .status(404)
        .json({ success: false, message: "File laporan tidak ditemukan." });
      return;
    }

    sendLaporanFile(res, laporan);
  },

  async update(req: TypedAuthRequest<LaporanByIdParams>, res: Response) {
    const laporanId = parseRequiredNumberParam(req.params.id, "id");
    const userId = getAuthenticatedUserId(req);
    const result = await laporanService.update(laporanId, userId, req.body);

    return sendSuccess(res, "Laporan updated", result);
  },

  async delete(req: TypedAuthRequest<LaporanByIdParams>, res: Response) {
    const laporanId = parseRequiredNumberParam(req.params.id, "id");
    const userId = getAuthenticatedUserId(req);

    await laporanService.delete(laporanId, userId);

    return sendSuccess(res, "Laporan deleted");
  },
};
