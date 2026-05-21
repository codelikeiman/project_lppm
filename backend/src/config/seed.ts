import "dotenv/config";
import bcrypt from "bcryptjs";
import {
  PrismaClient,
  RoleName,
  JenisKegiatan,
  NotifType,
} from "@prisma/client";

const prisma = new PrismaClient();

// ─── Helpers ──────────────────────────────────────────────────────────────────

function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function daysFromNow(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

// NIDN unik: prefix 2 digit + 8 digit index, total 10 digit
function makeNidn(prefix: string, i: number): string {
  return `${prefix}${String(i).padStart(8, "0")}`;
}

/**
 * Buat placeholder PDF minimal (~400 bytes) yang valid secara struktur.
 * Berguna untuk test endpoint download tanpa perlu file fisik nyata.
 */
function makeFakePdfBlob(label: string): Buffer {
  const content = `Laporan Harian - ${label}\nIni adalah dokumen placeholder untuk keperluan seeding.\nDibuat otomatis oleh seeder.`;
  const body = `BT /F1 12 Tf 50 750 Td (${content.replace(/\n/g, ") Tj T* (")}) Tj ET`;
  const pdf = [
    "%PDF-1.4",
    "1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj",
    "2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj",
    `3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>>>>>>>endobj`,
    `4 0 obj<</Length ${body.length}>>stream\n${body}\nendstream endobj`,
    "xref",
    "0 5",
    "0000000000 65535 f ",
    "trailer<</Size 5/Root 1 0 R>>",
    "startxref",
    "0",
    "%%EOF",
  ].join("\n");
  return Buffer.from(pdf, "utf-8");
}

// Nama file dummy untuk laporan harian berdasarkan indeks
const NAMA_FILE_LAPORAN = [
  "catatan_kegiatan.pdf",
  "progress_report.pdf",
  "dokumentasi_riset.pdf",
  "laporan_mingguan.pdf",
  "hasil_eksperimen.pdf",
];

// ─── Data Fixtures ────────────────────────────────────────────────────────────

const PRODI_DOSEN = [
  "Teknik Informatika",
  "Sistem Informasi",
  "Sistem Komputer",
  "Teknik Elektro",
  "Manajemen Informatika",
];

const PRODI_MAHASISWA = [
  "Teknik Informatika",
  "Sistem Informasi",
  "Sistem Komputer",
  "Manajemen Informatika",
];

const JUDUL_PENELITIAN = [
  "Implementasi Machine Learning untuk Deteksi Penyakit Tanaman Berbasis Citra Digital",
  "Pengembangan Sistem Rekomendasi Wisata Berbasis Collaborative Filtering",
  "Analisis Sentimen Media Sosial Menggunakan Transformer Model",
  "Optimasi Algoritma Pencarian Rute Terpendek pada Graf Berbobot",
  "Rancang Bangun Sistem Monitoring IoT untuk Smart Greenhouse",
  "Klasifikasi Teks Bahasa Indonesia Menggunakan BERT",
  "Sistem Deteksi Intrusi Jaringan Berbasis Deep Learning",
  "Pengembangan Aplikasi Mobile Kesehatan Berbasis Flutter",
  "Implementasi Blockchain untuk Keamanan Data Rekam Medis",
  "Prediksi Harga Saham Menggunakan LSTM Neural Network",
  "Analisis Kualitas Udara Berbasis Sensor IoT dan Big Data",
  "Penerapan Computer Vision untuk Sistem Absensi Wajah",
];

const JUDUL_PENGABDIAN = [
  "Pelatihan Literasi Digital untuk Masyarakat Desa Terpencil",
  "Pendampingan UMKM dalam Pemanfaatan Platform E-Commerce",
  "Sosialisasi Keamanan Siber untuk Siswa SMA di Kabupaten Deli Serdang",
  "Pemberdayaan Petani Melalui Aplikasi Pertanian Cerdas",
  "Workshop Desain Grafis dan Multimedia untuk Pengusaha Muda",
  "Program Coding untuk Anak-Anak di Panti Asuhan",
];

const ABSTRAK_TEMPLATE = (judul: string, jenis: string) =>
  `Penelitian ini berjudul "${judul}". Latar belakang ${jenis} ini didasarkan pada kebutuhan yang semakin mendesak akan solusi teknologi informasi yang inovatif. Tujuan utama adalah menghasilkan sistem yang dapat meningkatkan efisiensi dan efektivitas proses yang ada. Metode yang digunakan meliputi studi literatur, perancangan sistem, implementasi, dan pengujian menggunakan pendekatan agile development. Hasil yang diharapkan berupa prototipe fungsional yang telah diuji dan terdokumentasi dengan baik. Luaran penelitian ini mencakup publikasi ilmiah pada jurnal terindeks dan HKI.`;

const CATATAN_REVIEW = [
  "Metodologi penelitian sudah cukup baik, namun perlu diperjelas pada bagian pengumpulan data.",
  "Topik sangat relevan dengan kebutuhan industri saat ini. Anggaran perlu direvisi lebih detail.",
  "Abstrak perlu diperbaiki, terutama pada bagian tujuan dan luaran yang masih kurang spesifik.",
  "Penelitian ini memiliki potensi besar. Referensi literatur perlu diperbarui dengan artikel terbaru.",
  "Secara keseluruhan proposal sudah baik. Perlu ditambahkan timeline yang lebih rinci.",
];

const CATATAN_REVISI = [
  "Mohon perjelas metodologi penelitian dan tambahkan referensi literatur terbaru (5 tahun terakhir).",
  "Anggaran perlu direvisi — beberapa pos tidak sesuai dengan standar institusi.",
  "Abstrak perlu diperbaiki: tambahkan novelty, tujuan spesifik, dan luaran yang terukur.",
];

// ─── Laporan Harian Fixtures ──────────────────────────────────────────────────

const KEGIATAN_LAPORAN = [
  "Melakukan studi literatur terkait topik penelitian dan mencatat referensi yang relevan.",
  "Menyusun bab I (Pendahuluan) termasuk latar belakang, rumusan masalah, dan tujuan penelitian.",
  "Melakukan pengumpulan dataset dari sumber terbuka untuk keperluan eksperimen.",
  "Preprocessing data: membersihkan missing value, normalisasi, dan encoding fitur kategorikal.",
  "Implementasi model baseline menggunakan algoritma yang sudah ditentukan pada metodologi.",
  "Evaluasi model awal dan analisis hasil dengan confusion matrix serta metrik akurasi.",
  "Melakukan tuning hyperparameter untuk meningkatkan performa model.",
  "Dokumentasi kode dan penulisan laporan kemajuan minggu ini.",
  "Diskusi dengan ketua peneliti mengenai perkembangan riset dan kendala yang dihadapi.",
  "Menyusun draft bab II (Tinjauan Pustaka) berdasarkan literatur yang sudah dikumpulkan.",
  "Implementasi antarmuka pengguna untuk demonstrasi hasil penelitian.",
  "Uji coba sistem dengan data baru dan analisis performa pada skenario yang berbeda.",
  "Perbaikan bug pada implementasi berdasarkan hasil pengujian sebelumnya.",
  "Menyusun tabel perbandingan hasil eksperimen dengan metode yang sudah ada.",
  "Finalisasi laporan dan persiapan presentasi hasil penelitian.",
];

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("🌱 Memulai seeding lengkap...\n");

  // ── 1. Roles ──────────────────────────────────────────────────────────────
  console.log("📋 Membuat roles...");
  const roleNames: RoleName[] = [
    "admin",
    "ketua_prpm",
    "dosen",
    "reviewer",
    "mahasiswa",
  ];
  const roles: Record<string, { id: number }> = {};
  for (const name of roleNames) {
    const role = await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    roles[name] = role;
    console.log(`  ✔ Role: ${name}`);
  }

  // ── 2. Helper ─────────────────────────────────────────────────────────────
  const createUser = async (
    email: string,
    name: string,
    password: string,
    extra: Record<string, unknown>,
    userRoles: RoleName[],
    status: "approved" | "pending" | "rejected" = "approved",
  ) => {
    const hashed = await bcrypt.hash(password, 10);
    return prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        name,
        fullName: name,
        password: hashed,
        status,
        ...extra,
        roles: {
          create: userRoles.map((r) => ({ roleId: roles[r].id })),
        },
      },
    });
  };

  // ── 3. Admin ──────────────────────────────────────────────────────────────
  console.log("\n👤 Membuat users...");
  const admin = await createUser(
    "admin@prpm.dev",
    "Admin PRPM",
    "admin123456",
    { institusi: "Universitas PRPM" },
    ["admin"],
  );
  console.log("  ✔ admin@prpm.dev");

  // ── 4. Ketua PRPM ─────────────────────────────────────────────────────────
  const ketuaPrpm = await createUser(
    "ketua@prpm.dev",
    "Dr. Ketua PRPM, M.Kom",
    "ketua123456",
    {
      nidn: makeNidn("99", 1),
      institusi: "Universitas PRPM",
      programStudi: "Teknik Informatika",
    },
    ["ketua_prpm"],
  );
  console.log("  ✔ ketua@prpm.dev");

  // ── 5. Reviewer khusus (prefix "88") ─────────────────────────────────────
  const reviewers = [];
  for (let i = 1; i <= 4; i++) {
    const r = await createUser(
      `reviewer${i}@prpm.dev`,
      `Dr. Reviewer ${i}, M.T`,
      "reviewer123",
      {
        nidn: makeNidn("88", i),
        institusi: "Universitas PRPM",
        programStudi: PRODI_DOSEN[(i - 1) % PRODI_DOSEN.length],
      },
      ["reviewer"],
    );
    reviewers.push(r);
    console.log(`  ✔ reviewer${i}@prpm.dev`);
  }

  // ── 6. Dosen (prefix "01", i=1..12) ─────────────────────────────────────
  const dosens = [];
  for (let i = 1; i <= 12; i++) {
    const isAlsoReviewer = i <= 3;
    const d = await createUser(
      `dosen${i}@prpm.dev`,
      `${i % 3 === 0 ? "Prof. " : "Dr. "}Dosen ${i}${i % 2 === 0 ? ", M.Kom" : ", M.T"}`,
      "dosen123456",
      {
        nidn: makeNidn("01", i),
        institusi: "Universitas PRPM",
        programStudi: PRODI_DOSEN[(i - 1) % PRODI_DOSEN.length],
        alamat: `Jl. Akademik No. ${i * 3}, Medan`,
        kontak: `0812000${String(i).padStart(5, "0")}`,
      },
      isAlsoReviewer ? ["dosen", "reviewer"] : ["dosen"],
    );
    dosens.push(d);
    console.log(
      `  ✔ dosen${i}@prpm.dev${isAlsoReviewer ? " (+reviewer)" : ""}`,
    );
  }

  // ── 7. Mahasiswa ─────────────────────────────────────────────────────────
  const mahasiswas = [];
  for (let i = 1; i <= 8; i++) {
    const m = await createUser(
      `mahasiswa${i}@prpm.dev`,
      `Mahasiswa ${i}`,
      "mhs1234567",
      {
        nim: `2021${String(i).padStart(6, "0")}`,
        prodi: PRODI_MAHASISWA[(i - 1) % PRODI_MAHASISWA.length],
        noHp: `0813000${String(i).padStart(5, "0")}`,
      },
      ["mahasiswa"],
    );
    mahasiswas.push(m);
    console.log(`  ✔ mahasiswa${i}@prpm.dev`);
  }

  // ── 8. Pending & rejected ─────────────────────────────────────────────────
  await createUser(
    "pending.dosen@prpm.dev",
    "Calon Dosen Baru",
    "pending123",
    {
      nidn: makeNidn("77", 1),
      institusi: "Universitas PRPM",
      programStudi: "Teknik Informatika",
    },
    ["dosen"],
    "pending",
  );
  await createUser(
    "rejected.mhs@prpm.dev",
    "Mahasiswa Ditolak",
    "rejected123",
    { nim: "2021999999", prodi: "Sistem Informasi" },
    ["mahasiswa"],
    "rejected",
  );
  console.log("  ✔ pending.dosen@prpm.dev (status: pending)");
  console.log("  ✔ rejected.mhs@prpm.dev  (status: rejected)");

  // ── 9. Periode ────────────────────────────────────────────────────────────
  console.log("\n📅 Membuat periode...");
  const periodeData = [
    {
      nama: "Penelitian Semester Ganjil 2024",
      tahun: 2024,
      jenis: "penelitian" as JenisKegiatan,
      tanggalMulai: new Date("2024-08-01"),
      tanggalSelesai: new Date("2024-12-31"),
      isAktif: false,
    },
    {
      nama: "Pengabdian Semester Ganjil 2024",
      tahun: 2024,
      jenis: "pengabdian" as JenisKegiatan,
      tanggalMulai: new Date("2024-08-01"),
      tanggalSelesai: new Date("2024-12-31"),
      isAktif: false,
    },
    {
      nama: "Penelitian Semester Genap 2025",
      tahun: 2025,
      jenis: "penelitian" as JenisKegiatan,
      tanggalMulai: new Date("2025-02-01"),
      tanggalSelesai: new Date("2025-07-31"),
      isAktif: false,
    },
    {
      nama: "Pengabdian Semester Genap 2025",
      tahun: 2025,
      jenis: "pengabdian" as JenisKegiatan,
      tanggalMulai: new Date("2025-02-01"),
      tanggalSelesai: new Date("2025-07-31"),
      isAktif: false,
    },
    {
      nama: "Penelitian Semester Ganjil 2025",
      tahun: 2025,
      jenis: "penelitian" as JenisKegiatan,
      tanggalMulai: daysAgo(30),
      tanggalSelesai: daysFromNow(150),
      isAktif: true,
    },
    {
      nama: "Pengabdian Semester Ganjil 2025",
      tahun: 2025,
      jenis: "pengabdian" as JenisKegiatan,
      tanggalMulai: daysAgo(30),
      tanggalSelesai: daysFromNow(150),
      isAktif: true,
    },
  ];
  const periodes = [];
  for (const pd of periodeData) {
    const p = await prisma.periode.create({ data: pd });
    periodes.push(p);
    console.log(`  ✔ ${pd.nama} (aktif: ${pd.isAktif})`);
  }
  const periodeAktifPenelitian = periodes[4];
  const periodeAktifPengabdian = periodes[5];
  const periodeLama = periodes[0];

  // ── Helpers: log & notif ──────────────────────────────────────────────────
  const logActivity = async (
    userId: number,
    action: string,
    proposalId?: number,
    detail?: string,
  ) => {
    await prisma.activityLog.create({
      data: {
        userId,
        action,
        entityType: proposalId ? "proposal" : undefined,
        entityId: proposalId,
        proposalId,
        detail,
      },
    });
  };

  const notify = async (
    userId: number,
    type: NotifType,
    judul: string,
    pesan: string,
    refId?: number,
    isRead = false,
  ) => {
    await prisma.notification.create({
      data: {
        userId,
        type,
        judul,
        pesan,
        isRead,
        refId,
        refType: refId ? "proposal" : null,
      },
    });
  };

  // ── 10. Proposals ─────────────────────────────────────────────────────────
  console.log("\n📄 Membuat proposals...");

  // ── DRAFT ─────────────────────────────────────────────────────────────────
  const draftProposals = [];
  for (let i = 0; i < 3; i++) {
    const pengusul = i < 2 ? dosens[i + 9] : mahasiswas[6];
    const jenis: JenisKegiatan = i % 2 === 0 ? "penelitian" : "pengabdian";
    const judul =
      jenis === "penelitian"
        ? JUDUL_PENELITIAN[i + 9]
        : JUDUL_PENGABDIAN[i + 3];
    const p = await prisma.proposal.create({
      data: {
        judul,
        abstrak: ABSTRAK_TEMPLATE(judul, jenis),
        jenis,
        status: "draft",
        anggaran: randomBetween(5, 25) * 1_000_000,
        pengusulId: pengusul.id,
        periodeId:
          jenis === "penelitian"
            ? periodeAktifPenelitian.id
            : periodeAktifPengabdian.id,
        dokumenUrl: `https://drive.google.com/file/d/draft_${i + 1}/view`,
      },
    });
    draftProposals.push(p);
    await logActivity(
      pengusul.id,
      "CREATE_PROPOSAL",
      p.id,
      `Membuat proposal draft`,
    );
    console.log(`  ✔ [draft] ${judul.slice(0, 55)}...`);
  }

  // ── DIAJUKAN ──────────────────────────────────────────────────────────────
  // statusUndangan: pending — undangan belum direspon mahasiswa
  const diajukanProposals = [];
  for (let i = 0; i < 3; i++) {
    const pengusul = dosens[i + 5];
    const jenis: JenisKegiatan = i % 2 === 0 ? "penelitian" : "pengabdian";
    const judul =
      jenis === "penelitian" ? JUDUL_PENELITIAN[i + 6] : JUDUL_PENGABDIAN[i];
    const p = await prisma.proposal.create({
      data: {
        judul,
        abstrak: ABSTRAK_TEMPLATE(judul, jenis),
        jenis,
        status: "diajukan",
        anggaran: randomBetween(10, 50) * 1_000_000,
        pengusulId: pengusul.id,
        periodeId:
          jenis === "penelitian"
            ? periodeAktifPenelitian.id
            : periodeAktifPengabdian.id,
        dokumenUrl: `https://drive.google.com/file/d/diajukan_${i + 1}/view`,
        submittedAt: daysAgo(randomBetween(1, 5)),
        anggota: {
          // statusUndangan default = pending (belum direspon)
          create: [
            {
              userId: mahasiswas[i].id,
              peran: "anggota",
              statusUndangan: "pending",
            },
            {
              userId: mahasiswas[i + 1].id,
              peran: "anggota",
              statusUndangan: "pending",
            },
          ],
        },
      },
    });
    diajukanProposals.push(p);
    await logActivity(
      pengusul.id,
      "SUBMIT_PROPOSAL",
      p.id,
      `Mengajukan proposal`,
    );
    await notify(
      ketuaPrpm.id,
      "proposal_diajukan",
      "Proposal Baru Diajukan",
      `${pengusul.name} mengajukan proposal: "${judul.slice(0, 60)}..."`,
      p.id,
    );
    console.log(`  ✔ [diajukan] ${judul.slice(0, 55)}...`);
  }

  // ── REVIEW ────────────────────────────────────────────────────────────────
  // statusUndangan: mix pending dan diterima — beberapa mahasiswa sudah merespon
  const reviewProposals = [];
  for (let i = 0; i < 4; i++) {
    const pengusul = i < 3 ? dosens[i] : mahasiswas[0];
    const jenis: JenisKegiatan = i % 2 === 0 ? "penelitian" : "pengabdian";
    const judul =
      jenis === "penelitian"
        ? JUDUL_PENELITIAN[i + 3]
        : JUDUL_PENGABDIAN[i % JUDUL_PENGABDIAN.length];
    const rv1 = reviewers[i % reviewers.length];
    const rv2 = dosens[i % 3]; // dosen yang juga reviewer
    const p = await prisma.proposal.create({
      data: {
        judul,
        abstrak: ABSTRAK_TEMPLATE(judul, jenis),
        jenis,
        status: "review",
        anggaran: randomBetween(15, 75) * 1_000_000,
        pengusulId: pengusul.id,
        periodeId:
          jenis === "penelitian"
            ? periodeAktifPenelitian.id
            : periodeAktifPengabdian.id,
        dokumenUrl: `https://drive.google.com/file/d/review_${i + 1}/view`,
        submittedAt: daysAgo(randomBetween(7, 14)),
        anggota: {
          create: [
            {
              userId: mahasiswas[(i + 2) % mahasiswas.length].id,
              peran: "anggota",
              // i=0,2 → diterima; i=1,3 → pending (masih menunggu)
              statusUndangan: i % 2 === 0 ? "diterima" : "pending",
            },
          ],
        },
        reviewerTugasan: {
          create: [{ reviewerId: rv1.id }, { reviewerId: rv2.id }],
        },
        dokumenLampiran: {
          create: [
            {
              namaFile: "SK_Dekan.pdf",
              fileUrl: `https://storage.prpm.dev/sk_dekan_${i + 1}.pdf`,
              ukuran: randomBetween(100, 500) * 1024,
            },
            {
              namaFile: "Surat_Tugas.pdf",
              fileUrl: `https://storage.prpm.dev/surat_tugas_${i + 1}.pdf`,
              ukuran: randomBetween(50, 200) * 1024,
            },
          ],
        },
      },
    });
    reviewProposals.push(p);
    for (const rv of [rv1, rv2]) {
      await notify(
        rv.id,
        "reviewer_ditugaskan",
        "Anda Ditugaskan sebagai Reviewer",
        `Anda ditugaskan me-review: "${judul.slice(0, 60)}..."`,
        p.id,
      );
      await logActivity(
        ketuaPrpm.id,
        "ASSIGN_REVIEWER",
        p.id,
        `Menugaskan ${rv.name}`,
      );
    }
    console.log(`  ✔ [review] ${judul.slice(0, 55)}...`);
  }

  // ── Draft review untuk beberapa proposal review ───────────────────────────
  for (let i = 0; i < 2; i++) {
    const proposal = reviewProposals[i];
    const rv = reviewers[i % reviewers.length];
    const existing = await prisma.proposalReview.findUnique({
      where: {
        proposalId_reviewerId: { proposalId: proposal.id, reviewerId: rv.id },
      },
    });
    if (!existing) {
      await prisma.proposalReview.create({
        data: {
          proposalId: proposal.id,
          reviewerId: rv.id,
          nilaiRelevansi: String(randomBetween(3, 5)),
          nilaiMetodologi: String(randomBetween(3, 5)),
          catatan: "Sedang dalam proses review...",
          isDone: false,
        },
      });
    }
  }

  // ── REVISI ────────────────────────────────────────────────────────────────
  // statusUndangan: diterima — anggota sudah bergabung dan tahu revisi harus dilakukan
  const revisiProposals = [];
  for (let i = 0; i < 2; i++) {
    const pengusul = dosens[i + 3];
    const judul = JUDUL_PENELITIAN[i + 1];
    const p = await prisma.proposal.create({
      data: {
        judul,
        abstrak: ABSTRAK_TEMPLATE(judul, "penelitian"),
        jenis: "penelitian",
        status: "revisi",
        anggaran: randomBetween(20, 60) * 1_000_000,
        catatanRevisi: CATATAN_REVISI[i],
        pengusulId: pengusul.id,
        periodeId: periodeAktifPenelitian.id,
        dokumenUrl: `https://drive.google.com/file/d/revisi_${i + 1}/view`,
        submittedAt: daysAgo(randomBetween(14, 21)),
        anggota: {
          create: [
            {
              userId: mahasiswas[(i + 3) % mahasiswas.length].id,
              peran: "anggota",
              statusUndangan: "diterima", // sudah bergabung, ikut perbaiki revisi
            },
          ],
        },
      },
    });
    revisiProposals.push(p);
    await notify(
      pengusul.id,
      "proposal_revisi",
      "Proposal Perlu Direvisi",
      `Proposal Anda perlu direvisi. ${CATATAN_REVISI[i]}`,
      p.id,
    );
    await logActivity(
      ketuaPrpm.id,
      "UPDATE_PROPOSAL_STATUS",
      p.id,
      `Status diubah ke revisi`,
    );
    console.log(`  ✔ [revisi] ${judul.slice(0, 55)}...`);
  }

  // ── DISETUJUI ─────────────────────────────────────────────────────────────
  // statusUndangan: diterima — semua anggota sudah bergabung, penelitian berjalan
  const disetujuiProposals = [];
  for (let i = 0; i < 4; i++) {
    const pengusul = dosens[i];
    const jenis: JenisKegiatan = i % 2 === 0 ? "penelitian" : "pengabdian";
    const judul =
      jenis === "penelitian"
        ? JUDUL_PENELITIAN[i]
        : JUDUL_PENGABDIAN[i % JUDUL_PENGABDIAN.length];
    const rv = reviewers[i % reviewers.length];
    const nr = String(randomBetween(3, 5));
    const nm = String(randomBetween(3, 5));
    const na = String(randomBetween(3, 5));
    const nl = String(randomBetween(3, 5));
    const p = await prisma.proposal.create({
      data: {
        judul,
        abstrak: ABSTRAK_TEMPLATE(judul, jenis),
        jenis,
        status: "disetujui",
        anggaran: randomBetween(20, 100) * 1_000_000,
        pengusulId: pengusul.id,
        periodeId: jenis === "penelitian" ? periodeLama.id : periodes[1].id,
        dokumenUrl: `https://drive.google.com/file/d/disetujui_${i + 1}/view`,
        submittedAt: daysAgo(randomBetween(60, 90)),
        approvedAt: daysAgo(randomBetween(30, 60)),
        anggota: {
          create: [
            {
              userId: mahasiswas[i % mahasiswas.length].id,
              peran: "anggota",
              statusUndangan: "diterima", // anggota aktif, bisa kirim laporan harian
            },
            {
              userId: mahasiswas[(i + 1) % mahasiswas.length].id,
              peran: "anggota",
              statusUndangan: "diterima", // anggota aktif
            },
          ],
        },
        reviewerTugasan: { create: [{ reviewerId: rv.id }] },
        reviews: {
          create: [
            {
              reviewerId: rv.id,
              nilaiRelevansi: nr,
              nilaiMetodologi: nm,
              nilaiAnggaran: na,
              nilaiLuaran: nl,
              catatan: CATATAN_REVIEW[i % CATATAN_REVIEW.length],
              rekomendasi: "disetujui",
              isDone: true,
            },
          ],
        },
        laporan: {
          create: [
            {
              jenis: "kemajuan",
              judul: `Laporan Kemajuan: ${judul.slice(0, 40)}`,
              dokumenUrl: `https://storage.prpm.dev/lap_kemajuan_${i + 1}.pdf`,
              keterangan: "Laporan kemajuan 50%",
            },
            ...(i < 2
              ? [
                  {
                    jenis: "akhir",
                    judul: `Laporan Akhir: ${judul.slice(0, 40)}`,
                    dokumenUrl: `https://storage.prpm.dev/lap_akhir_${i + 1}.pdf`,
                    keterangan: "Laporan akhir pelaksanaan",
                  },
                ]
              : []),
          ],
        },
        dokumenLampiran: {
          create: [
            {
              namaFile: "SK_Penelitian.pdf",
              fileUrl: `https://storage.prpm.dev/sk_${i + 1}.pdf`,
              ukuran: randomBetween(100, 500) * 1024,
            },
          ],
        },
      },
    });
    disetujuiProposals.push(p);
    await notify(
      pengusul.id,
      "proposal_disetujui",
      "Proposal Disetujui! 🎉",
      `Selamat! Proposal "${judul.slice(0, 60)}..." telah disetujui.`,
      p.id,
      true,
    );
    await logActivity(
      ketuaPrpm.id,
      "UPDATE_PROPOSAL_STATUS",
      p.id,
      `Proposal disetujui`,
    );
    await logActivity(
      pengusul.id,
      "UPLOAD_LAPORAN",
      p.id,
      `Upload laporan kemajuan`,
    );
    console.log(`  ✔ [disetujui] ${judul.slice(0, 55)}...`);
  }

  // ── DITOLAK ───────────────────────────────────────────────────────────────
  const ditolakProposals = [];
  for (let i = 0; i < 2; i++) {
    const pengusul = mahasiswas[i + 4];
    const judul = JUDUL_PENELITIAN[i + 7];
    const rv = reviewers[(i + 2) % reviewers.length];
    const nr = String(randomBetween(1, 2));
    const nm = String(randomBetween(1, 2));
    const na = String(randomBetween(1, 3));
    const nl = String(randomBetween(1, 2));
    const p = await prisma.proposal.create({
      data: {
        judul,
        abstrak: ABSTRAK_TEMPLATE(judul, "penelitian"),
        jenis: "penelitian",
        status: "ditolak",
        anggaran: randomBetween(5, 15) * 1_000_000,
        catatanRevisi: "Proposal tidak memenuhi kriteria minimum penilaian.",
        pengusulId: pengusul.id,
        periodeId: periodes[2].id,
        dokumenUrl: `https://drive.google.com/file/d/ditolak_${i + 1}/view`,
        submittedAt: daysAgo(randomBetween(45, 60)),
        reviewerTugasan: { create: [{ reviewerId: rv.id }] },
        reviews: {
          create: [
            {
              reviewerId: rv.id,
              nilaiRelevansi: nr,
              nilaiMetodologi: nm,
              nilaiAnggaran: na,
              nilaiLuaran: nl,
              catatan:
                "Metodologi tidak jelas dan anggaran tidak proporsional.",
              rekomendasi: "ditolak",
              isDone: true,
            },
          ],
        },
      },
    });
    ditolakProposals.push(p);
    await notify(
      pengusul.id,
      "proposal_ditolak",
      "Proposal Tidak Disetujui",
      `Mohon maaf, proposal "${judul.slice(0, 60)}..." tidak dapat disetujui.`,
      p.id,
      true,
    );
    await logActivity(
      ketuaPrpm.id,
      "UPDATE_PROPOSAL_STATUS",
      p.id,
      `Proposal ditolak`,
    );
    console.log(`  ✔ [ditolak] ${judul.slice(0, 55)}...`);
  }

  // ── 11. Laporan Harian ────────────────────────────────────────────────────
  // Hanya mahasiswa dengan statusUndangan = "diterima" yang bisa mengisi laporan harian.
  // Target: proposal disetujui (semua anggota = diterima) + proposal revisi + review (yg diterima)
  console.log("\n📝 Membuat laporan harian...");

  let totalLaporanHarian = 0;

  /**
   * Helper: buat satu LaporanHarian dengan distribusi dokumen realistis.
   *
   * Mode berdasarkan (globalIndex % 3):
   *   0 → linkGdrive saja          — mahasiswa simpan di Google Drive, tidak upload file
   *   1 → blob + metadata           — mahasiswa upload file langsung ke sistem
   *   2 → blob + metadata + Gdrive  — upload file DAN cantumkan link Gdrive (paling lengkap)
   */
  const buatLaporanHarian = async (
    proposalId: number,
    userId: number,
    hariLalu: number,
    globalIndex: number,
    mhsName: string,
  ) => {
    const mode = globalIndex % 3;
    const namaFile = NAMA_FILE_LAPORAN[globalIndex % NAMA_FILE_LAPORAN.length];
    const fakeBlob = makeFakePdfBlob(
      `${mhsName} - proposal #${proposalId} - entri ${globalIndex}`,
    );
    const gdrive = `https://drive.google.com/drive/folders/laporan_${proposalId}_${userId}_${globalIndex}`;

    await prisma.laporanHarian.create({
      data: {
        proposalId,
        userId,
        tanggal: daysAgo(hariLalu),
        kegiatan: pickRandom(KEGIATAN_LAPORAN),

        // mode 0: hanya link Gdrive, tidak ada file upload
        linkGdrive: mode === 0 ? gdrive : mode === 2 ? gdrive : null,

        // mode 1 & 2: ada file yang di-upload (blob + metadata)
        dokumenNama: mode !== 0 ? namaFile : null,
        dokumenMime: mode !== 0 ? "application/pdf" : null,
        dokumenUkuran: mode !== 0 ? fakeBlob.length : null,
        dokumenBlob: mode !== 0 ? fakeBlob : null,
      },
    });
  };

  let globalIdx = 0;

  // ── Laporan harian: proposal DISETUJUI (data paling lengkap, 3–5 per mahasiswa) ──
  for (let pi = 0; pi < disetujuiProposals.length; pi++) {
    const proposal = disetujuiProposals[pi];
    const anggotaList = [
      mahasiswas[pi % mahasiswas.length],
      mahasiswas[(pi + 1) % mahasiswas.length],
    ];

    for (const mhs of anggotaList) {
      const jumlahLaporan = randomBetween(3, 5);
      for (let k = 0; k < jumlahLaporan; k++) {
        await buatLaporanHarian(
          proposal.id,
          mhs.id,
          randomBetween(2, 28),
          globalIdx++,
          mhs.name,
        );
        totalLaporanHarian++;
      }
      await notify(
        ketuaPrpm.id,
        "laporan_diunggah",
        "Laporan Harian Baru",
        `${mhs.name} mengunggah laporan harian untuk proposal "${proposal.judul.slice(0, 50)}..."`,
        proposal.id,
      );
      await logActivity(
        mhs.id,
        "UPLOAD_LAPORAN_HARIAN",
        proposal.id,
        `Mengunggah laporan harian`,
      );
    }
    console.log(`  ✔ Laporan harian [disetujui] #${proposal.id}`);
  }

  // ── Laporan harian: proposal REVISI (1–3 per mahasiswa) ──────────────────
  for (let pi = 0; pi < revisiProposals.length; pi++) {
    const proposal = revisiProposals[pi];
    const mhs = mahasiswas[(pi + 3) % mahasiswas.length];
    const jumlahLaporan = randomBetween(1, 3);
    for (let k = 0; k < jumlahLaporan; k++) {
      await buatLaporanHarian(
        proposal.id,
        mhs.id,
        randomBetween(1, 15),
        globalIdx++,
        mhs.name,
      );
      totalLaporanHarian++;
    }
    await logActivity(
      mhs.id,
      "UPLOAD_LAPORAN_HARIAN",
      proposal.id,
      `Mengunggah laporan harian`,
    );
    console.log(`  ✔ Laporan harian [revisi] #${proposal.id}`);
  }

  // ── Laporan harian: proposal REVIEW (hanya anggota statusUndangan=diterima: i=0,2) ─
  for (let pi = 0; pi < reviewProposals.length; pi++) {
    if (pi % 2 !== 0) continue; // skip yang pending
    const proposal = reviewProposals[pi];
    const mhs = mahasiswas[(pi + 2) % mahasiswas.length];
    const jumlahLaporan = randomBetween(1, 2);
    for (let k = 0; k < jumlahLaporan; k++) {
      await buatLaporanHarian(
        proposal.id,
        mhs.id,
        randomBetween(3, 10),
        globalIdx++,
        mhs.name,
      );
      totalLaporanHarian++;
    }
    await logActivity(
      mhs.id,
      "UPLOAD_LAPORAN_HARIAN",
      proposal.id,
      `Mengunggah laporan harian`,
    );
    console.log(`  ✔ Laporan harian [review] #${proposal.id}`);
  }

  // ── 12. Notifikasi & log tambahan ─────────────────────────────────────────
  console.log("\n🔔 Notifikasi & activity log tambahan...");
  for (let i = 0; i < 3; i++) {
    await notify(
      dosens[i].id,
      "proposal_diajukan",
      "Info: Periode Baru Dibuka",
      "Periode penelitian semester ganjil 2025 telah dibuka. Segera ajukan proposal Anda.",
    );
  }
  await logActivity(admin.id, "LOGIN", undefined, "Login berhasil");
  await logActivity(ketuaPrpm.id, "LOGIN", undefined, "Login berhasil");
  await logActivity(
    ketuaPrpm.id,
    "CREATE_PERIODE",
    undefined,
    "Membuat periode baru",
  );
  for (const d of dosens.slice(0, 4)) {
    await logActivity(d.id, "LOGIN", undefined, "Login berhasil");
  }
  console.log("  ✔ Selesai");

  // ── Summary ───────────────────────────────────────────────────────────────
  const totalProposal =
    draftProposals.length +
    diajukanProposals.length +
    reviewProposals.length +
    revisiProposals.length +
    disetujuiProposals.length +
    ditolakProposals.length;

  console.log("\n" + "═".repeat(60));
  console.log("✅  SEEDING SELESAI");
  console.log("═".repeat(60));
  console.log(`\n📊 Ringkasan:`);
  console.log(`  👤 Users         : 28 total`);
  console.log(`     - admin@prpm.dev         / admin123456`);
  console.log(`     - ketua@prpm.dev         / ketua123456`);
  console.log(`     - reviewer1-4@prpm.dev   / reviewer123`);
  console.log(`     - dosen1-12@prpm.dev     / dosen123456`);
  console.log(`     - mahasiswa1-8@prpm.dev  / mhs1234567`);
  console.log(`     - pending.dosen@prpm.dev / pending123 (pending)`);
  console.log(`     - rejected.mhs@prpm.dev  / rejected123 (rejected)`);
  console.log(`\n  📅 Periode       : 6 (2 aktif)`);
  console.log(`\n  📄 Proposals     : ${totalProposal} total`);
  console.log(
    `     draft=${draftProposals.length} diajukan=${diajukanProposals.length} review=${reviewProposals.length} revisi=${revisiProposals.length} disetujui=${disetujuiProposals.length} ditolak=${ditolakProposals.length}`,
  );
  console.log(
    `\n  ⭐ Reviews       : ${disetujuiProposals.length + ditolakProposals.length} selesai, 2 draft`,
  );
  console.log(`  📋 Laporan       : ${disetujuiProposals.length + 2} file`);
  console.log(`  📝 Laporan Harian: ~${totalLaporanHarian} entri`);
  console.log(`     Mode distribusi dokumen (per globalIndex % 3):`);
  console.log(`       0 → linkGdrive saja       (tidak upload file)`);
  console.log(`       1 → blob PDF + metadata   (upload ke sistem)`);
  console.log(`       2 → blob PDF + Gdrive     (upload + link Gdrive)`);
  console.log(
    `     - statusUndangan "diterima" : disetujui (all), revisi (all), review (sebagian)`,
  );
  console.log(
    `     - statusUndangan "pending"  : diajukan (all), review (sebagian)`,
  );
  console.log(`  🔔 Notifikasi    : dibuat per event`);
  console.log(`  📝 Activity Logs : dibuat per aksi`);
  console.log("\n" + "═".repeat(60));
}

main()
  .catch((e) => {
    console.error("❌ Seeding gagal:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
