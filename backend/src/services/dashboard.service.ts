import { JenisKegiatan } from "@prisma/client";
import { prisma } from "../config/prisma";

export const dashboardService = {
  async getStats(params?: { tahun?: number; jenis?: JenisKegiatan }) {
    const { tahun, jenis } = params || {};

    const periodeWhere = {
      ...(tahun && { tahun }),
      ...(jenis && { jenis }),
    };

    const proposalWhere: any = {
      ...(jenis && { jenis }),
      ...(tahun && { periode: { tahun } }),
    };

    const [
      totalProposal,
      perStatus,
      perJenis,
      perProdi,
      totalUser,
      totalDosen,
      totalReviewer,
      periodeAktif,
    ] = await Promise.all([
      prisma.proposal.count({ where: proposalWhere }),

      prisma.proposal.groupBy({
        by: ["status"],
        where: proposalWhere,
        _count: { id: true },
      }),

      prisma.proposal.groupBy({
        by: ["jenis"],
        _count: { id: true },
      }),

      prisma.proposal.findMany({
        where: proposalWhere,
        select: { pengusul: { select: { programStudi: true } } },
      }).then((rows) => {
        const map: Record<string, number> = {};
        rows.forEach((r) => {
          const prodi = r.pengusul.programStudi || "Tidak Diketahui";
          map[prodi] = (map[prodi] || 0) + 1;
        });
        return Object.entries(map).map(([programStudi, count]) => ({ programStudi, count }));
      }),

      prisma.user.count({ where: { status: "approved" } }),

      prisma.user.count({
        where: { status: "approved", roles: { some: { role: { name: "dosen" } } } },
      }),

      prisma.user.count({
        where: { status: "approved", roles: { some: { role: { name: "reviewer" } } } },
      }),

      prisma.periode.findMany({
        where: { isAktif: true },
        select: { id: true, nama: true, tahun: true, jenis: true },
      }),
    ]);

    // Statistik per tahun
    const perTahun = await prisma.proposal.findMany({
      include: { periode: { select: { tahun: true } } },
    }).then((rows) => {
      const map: Record<number, number> = {};
      rows.forEach((r) => {
        const t = r.periode?.tahun || new Date(r.createdAt).getFullYear();
        map[t] = (map[t] || 0) + 1;
      });
      return Object.entries(map)
        .map(([tahun, count]) => ({ tahun: Number(tahun), count }))
        .sort((a, b) => a.tahun - b.tahun);
    });

    return {
      totalProposal,
      perStatus: perStatus.map((s) => ({ status: s.status, count: s._count.id })),
      perJenis: perJenis.map((j) => ({ jenis: j.jenis, count: j._count.id })),
      perProdi,
      perTahun,
      users: { total: totalUser, dosen: totalDosen, reviewer: totalReviewer },
      periodeAktif,
    };
  },
};
