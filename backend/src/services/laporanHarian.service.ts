import { prisma } from "../config/prisma";

export const laporanHarianService = {
  /**
   * Ambil semua proposal di mana mahasiswa ini adalah anggota (statusUndangan = diterima)
   */
  async getMyProposals(userId: number) {
    const anggota = await prisma.proposalAnggota.findMany({
      where: {
        userId,
        statusUndangan: "diterima",
      },
      select: {
        id: true,
        peran: true,
        proposal: {
          select: {
            id: true,
            judul: true,
            jenis: true,
            status: true,
            pengusul: {
              select: { id: true, name: true, fullName: true },
            },
            periode: {
              select: { id: true, nama: true, tahun: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return anggota.map((a) => ({
      anggotaId: a.id,
      peran: a.peran,
      ...a.proposal,
    }));
  },

  /**
   * Ambil semua laporan harian untuk proposal tertentu oleh mahasiswa ini
   */
  async getByProposal(proposalId: number, userId: number) {
    // Verifikasi mahasiswa adalah anggota proposal
    const anggota = await prisma.proposalAnggota.findFirst({
      where: { proposalId, userId, statusUndangan: "diterima" },
    });
    if (!anggota) {
      throw Object.assign(new Error("Anda bukan anggota proposal ini"), {
        status: 403,
      });
    }

    return prisma.laporanHarian.findMany({
      where: { proposalId, userId },
      select: {
        id: true,
        tanggal: true,
        kegiatan: true,
        dokumenNama: true,
        dokumenMime: true,
        dokumenUkuran: true,
        linkGdrive: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { tanggal: "desc" },
    });
  },

  /**
   * Buat laporan harian baru
   */
  async create(
    proposalId: number,
    userId: number,
    data: {
      tanggal: Date;
      kegiatan: string;
      linkGdrive?: string;
      dokumenNama?: string;
      dokumenMime?: string;
      dokumenUkuran?: number;
      dokumenBlob?: Buffer;
    },
  ) {
    // Verifikasi mahasiswa adalah anggota proposal
    const anggota = await prisma.proposalAnggota.findFirst({
      where: { proposalId, userId, statusUndangan: "diterima" },
    });
    if (!anggota) {
      throw Object.assign(new Error("Anda bukan anggota proposal ini"), {
        status: 403,
      });
    }

    return prisma.laporanHarian.create({
      data: {
        proposalId,
        userId,
        ...data,
      },
      select: {
        id: true,
        tanggal: true,
        kegiatan: true,
        dokumenNama: true,
        dokumenMime: true,
        dokumenUkuran: true,
        linkGdrive: true,
        createdAt: true,
      },
    });
  },

  /**
   * Download dokumen laporan harian
   */
  async getDokumen(id: number, userId: number) {
    const laporan = await prisma.laporanHarian.findUnique({ where: { id } });
    if (!laporan) {
      throw Object.assign(new Error("Laporan tidak ditemukan"), { status: 404 });
    }
    if (laporan.userId !== userId) {
      throw Object.assign(new Error("Akses ditolak"), { status: 403 });
    }
    if (!laporan.dokumenBlob) {
      throw Object.assign(new Error("Dokumen tidak tersedia"), { status: 404 });
    }
    return laporan;
  },

  /**
   * Hapus laporan harian
   */
  async delete(id: number, userId: number) {
    const laporan = await prisma.laporanHarian.findUnique({ where: { id } });
    if (!laporan) {
      throw Object.assign(new Error("Laporan tidak ditemukan"), { status: 404 });
    }
    if (laporan.userId !== userId) {
      throw Object.assign(new Error("Akses ditolak"), { status: 403 });
    }
    await prisma.laporanHarian.delete({ where: { id } });
  },
};
