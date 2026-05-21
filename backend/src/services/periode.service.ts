import { JenisKegiatan } from "@prisma/client";
import { prisma } from "../config/prisma";

export const periodeService = {
  async findAll(params: { jenis?: JenisKegiatan; tahun?: number; isAktif?: boolean }) {
    const { jenis, tahun, isAktif } = params;
    return prisma.periode.findMany({
      where: {
        ...(jenis && { jenis }),
        ...(tahun && { tahun }),
        ...(isAktif !== undefined && { isAktif }),
      },
      orderBy: [{ tahun: "desc" }, { createdAt: "desc" }],
    });
  },

  async findById(id: number) {
    const p = await prisma.periode.findUnique({ where: { id } });
    if (!p) throw new Error("Periode tidak ditemukan");
    return p;
  },

  async create(data: {
    nama: string;
    tahun: number;
    jenis: JenisKegiatan;
    tanggalMulai: string;
    tanggalSelesai: string;
    isAktif?: boolean;
  }) {
    return prisma.periode.create({
      data: {
        ...data,
        tanggalMulai: new Date(data.tanggalMulai),
        tanggalSelesai: new Date(data.tanggalSelesai),
      },
    });
  },

  async update(
    id: number,
    data: Partial<{
      nama: string;
      tahun: number;
      jenis: JenisKegiatan;
      tanggalMulai: string;
      tanggalSelesai: string;
      isAktif: boolean;
    }>,
  ) {
    await prisma.periode.findUniqueOrThrow({ where: { id } });
    return prisma.periode.update({
      where: { id },
      data: {
        ...data,
        ...(data.tanggalMulai && { tanggalMulai: new Date(data.tanggalMulai) }),
        ...(data.tanggalSelesai && { tanggalSelesai: new Date(data.tanggalSelesai) }),
      },
    });
  },

  async delete(id: number) {
    await prisma.periode.findUniqueOrThrow({ where: { id } });
    await prisma.periode.delete({ where: { id } });
  },
};
