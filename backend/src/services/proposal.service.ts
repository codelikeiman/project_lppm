import { JenisKegiatan, ProposalStatus } from "@prisma/client";
import { prisma } from "../config/prisma";
import { notificationService } from "./notification.service";
import { activityLogService } from "./activityLog.service";

const proposalSelect = {
  id: true,
  judul: true,
  abstrak: true,
  jenis: true,
  status: true,
  anggaran: true,
  catatanRevisi: true,
  dokumenUrl: true,
  dokumenNama: true,
  dokumenMime: true,
  dokumenUkuran: true,
  // dokumenBlob TIDAK disertakan di sini — terlalu besar, ambil via endpoint khusus
  submittedAt: true,
  approvedAt: true,
  createdAt: true,
  updatedAt: true,
  pengusul: {
    select: {
      id: true,
      name: true,
      fullName: true,
      email: true,
      programStudi: true,
      nidn: true,
    },
  },
  periode: { select: { id: true, nama: true, tahun: true } },
  anggota: {
    select: {
      id: true,
      peran: true,
      user: { select: { id: true, name: true, fullName: true, email: true } },
    },
  },
  reviewerTugasan: {
    select: {
      id: true,
      reviewerId: true,
      reviewer: { select: { id: true, name: true, fullName: true } },
      createdAt: true,
    },
  },
};

export const proposalService = {
  async findAll(params: {
    page: number;
    limit: number;
    jenis?: JenisKegiatan;
    status?: ProposalStatus;
    periodeId?: number;
    pengusulId?: number;
    programStudi?: string;
    tahun?: number;
    search?: string;
  }) {
    const {
      page,
      limit,
      jenis,
      status,
      periodeId,
      pengusulId,
      programStudi,
      tahun,
      search,
    } = params;
    const skip = (page - 1) * limit;

    const where: any = {
      ...(jenis && { jenis }),
      ...(status && { status }),
      ...(periodeId && { periodeId }),
      ...(pengusulId && { pengusulId }),
      ...(programStudi && { pengusul: { programStudi } }),
      ...(tahun && { periode: { tahun } }),
      ...(search && {
        OR: [
          { judul: { contains: search, mode: "insensitive" as const } },
          { abstrak: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    };

    const [proposals, total] = await Promise.all([
      prisma.proposal.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: proposalSelect,
      }),
      prisma.proposal.count({ where }),
    ]);

    return { proposals, total, page, limit };
  },

  async findById(id: number) {
    const p = await prisma.proposal.findUnique({
      where: { id },
      select: {
        ...proposalSelect,
        reviewerTugasan: {
          select: {
            id: true,
            reviewer: {
              select: { id: true, name: true, fullName: true, email: true },
            },
            createdAt: true,
          },
        },
        reviews: {
          select: {
            id: true,
            nilaiRelevansi: true,
            nilaiMetodologi: true,
            nilaiAnggaran: true,
            nilaiLuaran: true,
            catatan: true,
            rekomendasi: true,
            isDone: true,
            reviewer: { select: { id: true, name: true } },
            createdAt: true,
          },
        },
        laporan: true,
        dokumenLampiran: true,
      },
    });
    if (!p) throw new Error("Proposal tidak ditemukan");
    return p;
  },

  async findByPengusul(
    pengusulId: number,
    params: { page: number; limit: number; jenis?: JenisKegiatan },
  ) {
    return this.findAll({ ...params, pengusulId });
  },

  async create(data: {
    judul: string;
    abstrak: string;
    jenis: JenisKegiatan;
    anggaran?: number;
    periodeId: number;
    dokumenUrl?: string;
    anggotaIds?: { userId: number; peran: string }[];
    pengusulId: number;
  }) {
    if (!data.periodeId) {
      throw new Error("Periode harus dipilih");
    }
    const periode = await prisma.periode.findUnique({ where: { id: data.periodeId } });
    if (!periode) {
      throw new Error("Periode tidak ditemukan");
    }
    if (periode.jenis !== data.jenis) {
      throw new Error(`Jenis proposal (${data.jenis}) tidak sesuai dengan jenis periode (${periode.jenis})`);
    }
    const { anggotaIds, ...rest } = data;
    const proposal = await prisma.proposal.create({
      data: {
        ...rest,
        status: ProposalStatus.draft,
        ...(anggotaIds && anggotaIds.length > 0
          ? { anggota: { create: anggotaIds } }
          : {}),
      },
      select: proposalSelect,
    });

    await activityLogService.log({
      userId: data.pengusulId,
      action: "proposal.create",
      entityType: "proposal",
      entityId: proposal.id,
      proposalId: proposal.id,
      detail: `Proposal "${proposal.judul}" dibuat sebagai draft`,
    });

    return proposal;
  },

  async update(
    id: number,
    userId: number,
    data: Partial<{
      judul: string;
      abstrak: string;
      anggaran: number;
      periodeId: number;
      dokumenUrl: string;
      anggotaIds: { userId: number; peran: string }[];
    }>,
  ) {
    const proposal = await prisma.proposal.findUniqueOrThrow({ where: { id } });
    if (!["draft", "revisi"].includes(proposal.status)) {
      throw new Error(
        "Proposal hanya bisa diedit saat status draft atau revisi",
      );
    }

    const { anggotaIds, ...rest } = data;

    const updated = await prisma.proposal.update({
      where: { id },
      data: {
        ...rest,
        ...(anggotaIds
          ? {
              anggota: {
                deleteMany: {},
                create: anggotaIds,
              },
            }
          : {}),
      },
      select: proposalSelect,
    });

    await activityLogService.log({
      userId,
      action: "proposal.update",
      entityType: "proposal",
      entityId: id,
      proposalId: id,
      detail: `Proposal "${updated.judul}" diperbarui`,
    });

    return updated;
  },

  async submit(id: number, userId: number) {
    const proposal = await prisma.proposal.findUniqueOrThrow({ where: { id } });
    if (
      proposal.status !== ProposalStatus.draft &&
      proposal.status !== ProposalStatus.revisi
    ) {
      throw new Error(
        "Hanya proposal berstatus draft atau revisi yang bisa diajukan",
      );
    }

    const updated = await prisma.proposal.update({
      where: { id },
      data: { status: ProposalStatus.diajukan, submittedAt: new Date() },
      select: proposalSelect,
    });

    await activityLogService.log({
      userId,
      action: "proposal.submit",
      entityType: "proposal",
      entityId: id,
      proposalId: id,
      detail: `Proposal "${updated.judul}" diajukan`,
    });

    return updated;
  },

  async updateStatus(
    id: number,
    ketua_userId: number,
    status: ProposalStatus,
    catatanRevisi?: string,
  ) {
    const proposal = await prisma.proposal.findUniqueOrThrow({
      where: { id },
      include: { pengusul: true },
    });

    const updated = await prisma.proposal.update({
      where: { id },
      data: {
        status,
        ...(catatanRevisi !== undefined && { catatanRevisi }),
        ...(status === ProposalStatus.disetujui && { approvedAt: new Date() }),
        ...(status === ProposalStatus.review && { catatanRevisi: null }),
      },
      select: proposalSelect,
    });

    // Notifikasi ke pengusul
    const notifTypeMap: Record<string, any> = {
      disetujui: "proposal_disetujui",
      ditolak: "proposal_ditolak",
      revisi: "proposal_revisi",
      review: "reviewer_ditugaskan",
    };
    if (notifTypeMap[status]) {
      await notificationService.create({
        userId: proposal.pengusulId,
        type: notifTypeMap[status],
        judul: `Proposal ${status}`,
        pesan: `Proposal "${proposal.judul}" telah ${status}${catatanRevisi ? ". Catatan: " + catatanRevisi : ""}`,
        refId: id,
        refType: "proposal",
      });
    }

    await activityLogService.log({
      userId: ketua_userId,
      action: `proposal.status.${status}`,
      entityType: "proposal",
      entityId: id,
      proposalId: id,
      detail: `Status proposal "${updated.judul}" diubah menjadi ${status}`,
    });

    return updated;
  },

  async delete(id: number, userId: number) {
    const proposal = await prisma.proposal.findUniqueOrThrow({ where: { id } });
    if (proposal.status !== ProposalStatus.draft) {
      throw new Error("Hanya proposal berstatus draft yang bisa dihapus");
    }
    await prisma.proposal.delete({ where: { id } });
    await activityLogService.log({
      userId,
      action: "proposal.delete",
      entityType: "proposal",
      entityId: id,
      detail: `Proposal "${proposal.judul}" dihapus`,
    });
  },

  // ── Upload dokumen utama (PDF/DOCX) ke MySQL BLOB ─────────────────────────
  async saveDokumen(
    proposalId: number,
    userId: number,
    file: { buffer: Buffer; originalname: string; mimetype: string; size: number },
  ) {
    const proposal = await prisma.proposal.findUniqueOrThrow({ where: { id: proposalId } });

    const updated = await prisma.proposal.update({
      where: { id: proposalId },
      data: {
        dokumenBlob: file.buffer,
        dokumenNama: file.originalname,
        dokumenMime: file.mimetype,
        dokumenUkuran: file.size,
        dokumenUrl: null, // hapus URL lama jika ada
      },
      select: {
        id: true,
        dokumenNama: true,
        dokumenMime: true,
        dokumenUkuran: true,
      },
    });

    await activityLogService.log({
      userId,
      action: "proposal.dokumen.upload",
      entityType: "proposal",
      entityId: proposalId,
      proposalId,
      detail: `Dokumen "${file.originalname}" diunggah untuk proposal "${proposal.judul}"`,
    });

    return updated;
  },

  // ── Ambil blob dokumen untuk di-stream ke client ──────────────────────────
  async getDokumen(proposalId: number) {
    return prisma.proposal.findUnique({
      where: { id: proposalId },
      select: {
        dokumenBlob: true,
        dokumenNama: true,
        dokumenMime: true,
        dokumenUkuran: true,
      },
    });
  },
};

// ── Dokumen Utama (file blob di MySQL) ────────────────────────────────────────
// Tambahkan dua method ini di dalam object proposalService (di luar export const agar bisa jadi method tambahan)
