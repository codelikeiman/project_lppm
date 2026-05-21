import { prisma } from "../config/prisma";
import { activityLogService } from "./activityLog.service";

export const dokumenService = {
  async findByProposal(proposalId: number) {
    await prisma.proposal.findUniqueOrThrow({ where: { id: proposalId } });
    return prisma.dokumenLampiran.findMany({
      where: { proposalId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        proposalId: true,
        namaFile: true,
        fileUrl: true,
        ukuran: true,
        fileMime: true,
        fileNama: true,
        createdAt: true,
        // fileBlob sengaja tidak di-select agar tidak membebani response list
      },
    });
  },

  async findById(id: number) {
    return prisma.dokumenLampiran.findUniqueOrThrow({ where: { id } });
  },

  async create(
    proposalId: number,
    userId: number,
    data: {
      namaFile: string;
      fileUrl?: string;
      ukuran?: number;
      file?: Express.Multer.File;
    },
  ) {
    await prisma.proposal.findUniqueOrThrow({ where: { id: proposalId } });

    if (!data.file && !data.fileUrl) {
      throw new Error("File atau URL dokumen wajib diisi.");
    }

    const dok = await prisma.dokumenLampiran.create({
      data: {
        proposalId,
        namaFile: data.namaFile,
        fileUrl: data.file ? null : data.fileUrl,
        ukuran: data.file ? data.file.size : data.ukuran,
        fileBlob: data.file ? data.file.buffer : null,
        fileMime: data.file ? data.file.mimetype : null,
        fileNama: data.file ? data.file.originalname : null,
      },
    });

    await activityLogService.log({
      userId,
      action: "dokumen.upload",
      entityType: "proposal",
      entityId: proposalId,
      proposalId,
      detail: `Dokumen "${data.namaFile}" diunggah`,
    });

    const { fileBlob, ...result } = dok as any;
    return result;
  },

  async delete(id: number, userId: number) {
    const dok = await prisma.dokumenLampiran.findUniqueOrThrow({ where: { id } });
    await prisma.dokumenLampiran.delete({ where: { id } });

    await activityLogService.log({
      userId,
      action: "dokumen.delete",
      entityType: "proposal",
      entityId: dok.proposalId,
      proposalId: dok.proposalId,
      detail: `Dokumen "${dok.namaFile}" dihapus`,
    });
  },
};
