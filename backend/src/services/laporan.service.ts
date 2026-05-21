import { prisma } from "../config/prisma";
import { notificationService } from "./notification.service";
import { activityLogService } from "./activityLog.service";

export const laporanService = {
  async findByProposal(proposalId: number) {
    await prisma.proposal.findUniqueOrThrow({ where: { id: proposalId } });
    // Exclude blob dari list — hanya ambil metadata
    return prisma.laporanProposal.findMany({
      where: { proposalId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        proposalId: true,
        jenis: true,
        judul: true,
        dokumenUrl: true,
        dokumenNama: true,
        dokumenMime: true,
        dokumenUkuran: true,
        keterangan: true,
        createdAt: true,
        updatedAt: true,
        // dokumenBlob sengaja tidak di-select agar tidak membebani response list
      },
    });
  },

  async findById(id: number) {
    return prisma.laporanProposal.findUniqueOrThrow({ where: { id } });
  },

  async create(
    proposalId: number,
    userId: number,
    data: {
      jenis: string;
      judul: string;
      dokumenUrl?: string;
      keterangan?: string;
      file?: Express.Multer.File;
    },
  ) {
    const proposal = await prisma.proposal.findUniqueOrThrow({
      where: { id: proposalId },
    });

    if (!["disetujui"].includes(proposal.status)) {
      throw new Error("Laporan hanya bisa diunggah untuk proposal yang sudah disetujui");
    }

    if (!data.file && !data.dokumenUrl) {
      throw new Error("File atau URL dokumen wajib diisi.");
    }

    const laporan = await prisma.laporanProposal.create({
      data: {
        proposalId,
        jenis: data.jenis,
        judul: data.judul,
        keterangan: data.keterangan,
        dokumenUrl: data.file ? null : data.dokumenUrl,
        dokumenBlob: data.file ? data.file.buffer : null,
        dokumenNama: data.file ? data.file.originalname : null,
        dokumenMime: data.file ? data.file.mimetype : null,
        dokumenUkuran: data.file ? data.file.size : null,
      },
    });

    await notificationService.create({
      userId: proposal.pengusulId,
      type: "laporan_diunggah",
      judul: "Laporan Diunggah",
      pesan: `Laporan ${data.jenis} untuk "${proposal.judul}" telah diunggah`,
      refId: proposalId,
      refType: "proposal",
    });

    await activityLogService.log({
      userId,
      action: "laporan.upload",
      entityType: "proposal",
      entityId: proposalId,
      proposalId,
      detail: `Laporan ${data.jenis} diunggah`,
    });

    // Return tanpa blob
    const { dokumenBlob, ...result } = laporan as any;
    return result;
  },

  async update(
    id: number,
    userId: number,
    data: Partial<{ jenis: string; judul: string; dokumenUrl: string; keterangan: string }>,
  ) {
    await prisma.laporanProposal.findUniqueOrThrow({ where: { id } });
    return prisma.laporanProposal.update({ where: { id }, data });
  },

  async delete(id: number, userId: number) {
    const laporan = await prisma.laporanProposal.findUniqueOrThrow({ where: { id } });
    await prisma.laporanProposal.delete({ where: { id } });
    await activityLogService.log({
      userId,
      action: "laporan.delete",
      entityType: "proposal",
      entityId: laporan.proposalId,
      proposalId: laporan.proposalId,
    });
  },
};
