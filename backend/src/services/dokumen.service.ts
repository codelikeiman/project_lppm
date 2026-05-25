import { z } from "zod";
import { prisma } from "../config/prisma";
import { activityLogService } from "./activityLog.service";

type CreateDokumenInput = {
  namaFile: string;
  fileUrl?: string;
  ukuran?: number;
  file?: Express.Multer.File;
};

const createDokumenSchema = z
  .object({
    namaFile: z.string().min(1, "Nama file wajib diisi."),
    fileUrl: z.string().min(1).optional(),
    ukuran: z.number().int().nonnegative().optional(),
    file: z
      .object({
        buffer: z.instanceof(Buffer),
        size: z.number().int().nonnegative(),
        mimetype: z.string().min(1),
        originalname: z.string().min(1),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.file && !data.fileUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "File atau URL dokumen wajib diisi.",
        path: ["file"],
      });
    }
  });

const dokumenListSelect = {
  id: true,
  proposalId: true,
  namaFile: true,
  fileUrl: true,
  ukuran: true,
  fileMime: true,
  fileNama: true,
  createdAt: true,
} as const;

const dokumenCreateResponseSelect = {
  id: true,
  proposalId: true,
  namaFile: true,
  fileUrl: true,
  ukuran: true,
  fileMime: true,
  fileNama: true,
  createdAt: true,
} as const;

async function ensureProposalExists(proposalId: number): Promise<void> {
  await prisma.proposal.findUniqueOrThrow({
    where: { id: proposalId },
    select: { id: true },
  });
}

function validateCreateInput(data: CreateDokumenInput) {
  return createDokumenSchema.parse(data);
}

function buildCreatePayload(
  proposalId: number,
  data: ReturnType<typeof validateCreateInput>,
) {
  const uploadedFile = data.file;

  return {
    proposalId,
    namaFile: data.namaFile,
    fileUrl: uploadedFile ? null : data.fileUrl,
    ukuran: uploadedFile ? uploadedFile.size : data.ukuran,
    fileBlob: uploadedFile ? uploadedFile.buffer : null,
    fileMime: uploadedFile ? uploadedFile.mimetype : null,
    fileNama: uploadedFile ? uploadedFile.originalname : null,
  };
}

async function logDokumenUploaded(params: {
  userId: number;
  proposalId: number;
  namaFile: string;
}) {
  await activityLogService.log({
    userId: params.userId,
    action: "dokumen.upload",
    entityType: "proposal",
    entityId: params.proposalId,
    proposalId: params.proposalId,
    detail: `Dokumen "${params.namaFile}" diunggah`,
  });
}

async function logDokumenDeleted(params: {
  userId: number;
  proposalId: number;
  namaFile: string;
}) {
  await activityLogService.log({
    userId: params.userId,
    action: "dokumen.delete",
    entityType: "proposal",
    entityId: params.proposalId,
    proposalId: params.proposalId,
    detail: `Dokumen "${params.namaFile}" dihapus`,
  });
}

export const dokumenService = {
  async findByProposal(proposalId: number) {
    await ensureProposalExists(proposalId);

    return prisma.dokumenLampiran.findMany({
      where: { proposalId },
      orderBy: { createdAt: "desc" },
      select: dokumenListSelect,
    });
  },

  async findById(id: number) {
    return prisma.dokumenLampiran.findUniqueOrThrow({
      where: { id },
    });
  },

  async create(proposalId: number, userId: number, data: CreateDokumenInput) {
    await ensureProposalExists(proposalId);

    const validatedData = validateCreateInput(data);
    const createPayload = buildCreatePayload(proposalId, validatedData);

    const createdDokumen = await prisma.dokumenLampiran.create({
      data: createPayload,
      select: dokumenCreateResponseSelect,
    });

    await logDokumenUploaded({
      userId,
      proposalId,
      namaFile: validatedData.namaFile,
    });

    return createdDokumen;
  },

  async delete(id: number, userId: number) {
    const existingDokumen = await prisma.dokumenLampiran.findUniqueOrThrow({
      where: { id },
      select: {
        id: true,
        proposalId: true,
        namaFile: true,
      },
    });

    await prisma.dokumenLampiran.delete({
      where: { id },
    });

    await logDokumenDeleted({
      userId,
      proposalId: existingDokumen.proposalId,
      namaFile: existingDokumen.namaFile,
    });
  },
};
