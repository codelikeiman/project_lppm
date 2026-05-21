import { JenisKegiatan, ProposalStatus } from "@prisma/client";
import { prisma } from "../config/prisma";
import { activityLogService } from "./activityLog.service";

const proposalDosenSelect = {
  id: true,
  judul: true,
  abstrak: true,
  jenis: true,
  status: true,
  anggaran: true,
  catatanRevisi: true,
  dokumenUrl: true,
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
      nidn: true,
      programStudi: true,
    },
  },
  periode: { select: { id: true, nama: true, tahun: true, jenis: true } },
  anggota: {
    select: {
      id: true,
      peran: true,
      statusUndangan: true,
      user: { select: { id: true, name: true, fullName: true, email: true } },
    },
  },
  reviewerTugasan: {
    select: {
      id: true,
      reviewer: { select: { id: true, name: true, fullName: true } },
      createdAt: true,
    },
  },
};

export const proposalDosenService = {
  async findMyProposals(
    pengusulId: number,
    params: {
      page: number;
      limit: number;
      jenis?: JenisKegiatan;
      status?: ProposalStatus;
      search?: string;
    },
  ) {
    const { page, limit, jenis, status, search } = params;
    const skip = (page - 1) * limit;
    const where: any = {
      pengusulId,
      ...(jenis && { jenis }),
      ...(status && { status }),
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
        select: proposalDosenSelect,
      }),
      prisma.proposal.count({ where }),
    ]);
    return { proposals, total, page, limit };
  },

  async findMyProposalById(id: number, pengusulId: number) {
    const proposal = await prisma.proposal.findUnique({
      where: { id },
      select: {
        ...proposalDosenSelect,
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
            reviewer: { select: { id: true, name: true, fullName: true } },
            createdAt: true,
          },
        },
        laporan: true,
        dokumenLampiran: true,
      },
    });
    if (!proposal) throw new Error("Proposal tidak ditemukan");
    if (proposal.pengusul.id !== pengusulId)
      throw new Error("Anda tidak memiliki akses ke proposal ini");
    return proposal;
  },

  async searchUsers(query: string, currentUserId: number) {
    if (!query || query.trim().length < 2) return [];
    return prisma.user.findMany({
      where: {
        id: { not: currentUserId },
        status: "approved", // Bug 1 fix: was "active", valid values are pending|approved|rejected
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { fullName: { contains: query, mode: "insensitive" } },
          { email: { contains: query, mode: "insensitive" } },
          { nidn: { contains: query, mode: "insensitive" } },
          { nim: { contains: query, mode: "insensitive" } },
        ],
        roles: { some: { role: { name: { in: ["dosen", "mahasiswa"] } } } }, // Bug 2 fix: was { some: { name: ... } }, must go through relation role.name
      },
      select: {
        id: true,
        name: true,
        fullName: true,
        email: true,
        nidn: true,
        nim: true,
        programStudi: true,
        prodi: true,
        roles: { select: { role: { select: { name: true } } } },
      }, // Bug 3 fix: roles.select must go through role relation
      take: 10,
    });
  },

  async create(data: {
    judul: string;
    abstrak: string;
    jenis: JenisKegiatan;
    anggaran?: number;
    periodeId?: number;
    dokumenUrl?: string;
    anggotaIds?: { userId: number; peran: string }[];
    pengusulId: number;
  }) {
    const { anggotaIds, ...rest } = data;
    const proposal = await prisma.proposal.create({
      data: {
        ...rest,
        status: ProposalStatus.draft,
        ...(anggotaIds && anggotaIds.length > 0
          ? {
              anggota: {
                create: anggotaIds.map((a) => ({
                  ...a,
                  statusUndangan: "pending",
                })),
              },
            }
          : {}),
      },
      select: proposalDosenSelect,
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
    pengusulId: number,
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
    if (proposal.pengusulId !== pengusulId)
      throw new Error("Anda tidak memiliki akses ke proposal ini");
    if (!["draft", "revisi"].includes(proposal.status))
      throw new Error(
        "Proposal hanya bisa diedit saat status draft atau revisi",
      );
    const { anggotaIds, ...rest } = data;
    const updated = await prisma.proposal.update({
      where: { id },
      data: {
        ...rest,
        ...(anggotaIds
          ? {
              anggota: {
                deleteMany: {},
                create: anggotaIds.map((a) => ({
                  ...a,
                  statusUndangan: "pending",
                })),
              },
            }
          : {}),
      },
      select: proposalDosenSelect,
    });
    await activityLogService.log({
      userId: pengusulId,
      action: "proposal.update",
      entityType: "proposal",
      entityId: id,
      proposalId: id,
      detail: `Proposal "${updated.judul}" diperbarui`,
    });
    return updated;
  },

  async submit(id: number, pengusulId: number) {
    const proposal = await prisma.proposal.findUniqueOrThrow({ where: { id } });
    if (proposal.pengusulId !== pengusulId)
      throw new Error("Anda tidak memiliki akses ke proposal ini");
    if (
      proposal.status !== ProposalStatus.draft &&
      proposal.status !== ProposalStatus.revisi
    )
      throw new Error(
        "Hanya proposal berstatus draft atau revisi yang bisa diajukan",
      );

    // Cek apakah semua anggota sudah menyetujui undangan
    const anggotaBelumSetuju = await prisma.proposalAnggota.findMany({
      where: {
        proposalId: id,
        statusUndangan: { in: ["pending", "ditolak"] },
      },
    });
    if (anggotaBelumSetuju.length > 0) {
      const pending = anggotaBelumSetuju.filter(
        (a) => a.statusUndangan === "pending",
      ).length;
      const ditolak = anggotaBelumSetuju.filter(
        (a) => a.statusUndangan === "ditolak",
      ).length;
      const msgs = [];
      if (pending > 0) msgs.push(`${pending} anggota belum merespons undangan`);
      if (ditolak > 0) msgs.push(`${ditolak} anggota menolak undangan`);
      throw new Error(
        `Proposal tidak dapat diajukan: ${msgs.join(", ")}. Semua anggota harus menyetujui undangan terlebih dahulu.`,
      );
    }
    const updated = await prisma.proposal.update({
      where: { id },
      data: { status: ProposalStatus.diajukan, submittedAt: new Date() },
      select: proposalDosenSelect,
    });
    await activityLogService.log({
      userId: pengusulId,
      action: "proposal.submit",
      entityType: "proposal",
      entityId: id,
      proposalId: id,
      detail: `Proposal "${updated.judul}" diajukan`,
    });
    return updated;
  },

  async delete(id: number, pengusulId: number) {
    const proposal = await prisma.proposal.findUniqueOrThrow({ where: { id } });
    if (proposal.pengusulId !== pengusulId)
      throw new Error("Anda tidak memiliki akses ke proposal ini");
    if (proposal.status !== ProposalStatus.draft)
      throw new Error("Hanya proposal berstatus draft yang bisa dihapus");
    await prisma.proposal.delete({ where: { id } });
    await activityLogService.log({
      userId: pengusulId,
      action: "proposal.delete",
      entityType: "proposal",
      entityId: id,
      detail: `Proposal "${proposal.judul}" dihapus`,
    });
  },

  async getStats(pengusulId: number) {
    const [total, draft, diajukan, disetujui, revisi, ditolak] =
      await Promise.all([
        prisma.proposal.count({ where: { pengusulId } }),
        prisma.proposal.count({ where: { pengusulId, status: "draft" } }),
        prisma.proposal.count({ where: { pengusulId, status: "diajukan" } }),
        prisma.proposal.count({ where: { pengusulId, status: "disetujui" } }),
        prisma.proposal.count({ where: { pengusulId, status: "revisi" } }),
        prisma.proposal.count({ where: { pengusulId, status: "ditolak" } }),
      ]);
    return { total, draft, diajukan, disetujui, revisi, ditolak };
  },

  async getMyInvitations(userId: number) {
    return prisma.proposalAnggota.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        peran: true,
        statusUndangan: true,
        createdAt: true,
        proposal: {
          select: {
            id: true,
            judul: true,
            jenis: true,
            status: true,
            anggaran: true,
            pengusul: {
              select: { id: true, name: true, fullName: true, email: true },
            },
            periode: { select: { id: true, nama: true, tahun: true } },
          },
        },
      },
    });
  },

  async respondInvitation(
    anggotaId: number,
    userId: number,
    status: "diterima" | "ditolak",
  ) {
    const anggota = await prisma.proposalAnggota.findUnique({
      where: { id: anggotaId },
      include: { proposal: true },
    });
    if (!anggota) throw new Error("Undangan tidak ditemukan");
    if (anggota.userId !== userId)
      throw new Error("Anda tidak memiliki akses ke undangan ini");
    if (anggota.statusUndangan !== "pending")
      throw new Error("Undangan sudah direspon sebelumnya");
    const updated = await prisma.proposalAnggota.update({
      where: { id: anggotaId },
      data: { statusUndangan: status },
      select: {
        id: true,
        peran: true,
        statusUndangan: true,
        proposal: { select: { id: true, judul: true } },
      },
    });
    await activityLogService.log({
      userId,
      action: `proposal.anggota.${status}`,
      entityType: "proposal",
      entityId: anggota.proposalId,
      proposalId: anggota.proposalId,
      detail: `Undangan anggota proposal "${anggota.proposal.judul}" ${status}`,
    });
    return updated;
  },
};
