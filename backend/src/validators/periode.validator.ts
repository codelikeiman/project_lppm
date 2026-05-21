import { z } from "zod";

export const createPeriodeSchema = z.object({
  nama: z.string().min(3, "Nama minimal 3 karakter"),
  tahun: z.number().int().min(2000).max(2100),
  jenis: z.enum(["penelitian", "pengabdian"]),
  tanggalMulai: z.string().datetime({ offset: true }).or(z.string().date()),
  tanggalSelesai: z.string().datetime({ offset: true }).or(z.string().date()),
  isAktif: z.boolean().optional(),
});

export const updatePeriodeSchema = createPeriodeSchema.partial();
