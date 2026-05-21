import { z } from "zod";

export const createProposalSchema = z.object({
  judul: z.string().min(5, "Judul minimal 5 karakter"),
  abstrak: z.string().min(20, "Abstrak minimal 20 karakter"),
  jenis: z.enum(["penelitian", "pengabdian"]),
  anggaran: z.number().positive().optional(),
  periodeId: z.number().int().positive().optional(),
  dokumenUrl: z.string().url("URL dokumen tidak valid").optional(),
  anggotaIds: z
    .array(
      z.object({
        userId: z.number().int().positive(),
        peran: z.string().default("anggota"),
      }),
    )
    .optional(),
});

export const updateProposalSchema = createProposalSchema.partial();

export const updateStatusProposalSchema = z.object({
  status: z.enum(["review", "revisi", "disetujui", "ditolak"]),
  catatanRevisi: z.string().optional(),
});

export const tugaskanReviewerSchema = z.object({
  reviewerIds: z.array(z.number().int().positive()).min(1, "Minimal 1 reviewer"),
});

export const submitReviewSchema = z.object({
  nilaiRelevansi: z.string().optional(),
  nilaiMetodologi: z.string().optional(),
  nilaiAnggaran: z.string().optional(),
  nilaiLuaran: z.string().optional(),
  catatan: z.string().optional(),
  rekomendasi: z.enum(["disetujui", "revisi", "ditolak"]).optional(),
});

export const createLaporanSchema = z.object({
  jenis: z.enum(["kemajuan", "akhir"]),
  judul: z.string().min(3, "Judul minimal 3 karakter"),
  dokumenUrl: z.string().url("URL dokumen tidak valid"),
  keterangan: z.string().optional(),
});

export const updateLaporanSchema = createLaporanSchema.partial();

export const createDokumenSchema = z.object({
  namaFile: z.string().min(1, "Nama file wajib diisi"),
  fileUrl: z.string().url("URL file tidak valid").optional(), // optional jika pakai upload langsung
  ukuran: z.number().int().positive().optional(),
});
