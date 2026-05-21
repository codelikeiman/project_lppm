// ── Konstanta Proposal Dosen ──────────────────────────────────────────────────

export const JENIS_LABEL = { penelitian: 'Penelitian', pengabdian: 'Pengabdian' }

export const STATUS_LABEL = {
    draft: 'Draft', diajukan: 'Diajukan', review: 'Review',
    revisi: 'Revisi', disetujui: 'Disetujui', ditolak: 'Ditolak',
}

export const STATUS_COLOR = {
    draft: 'bg-gray-100 text-gray-500',
    diajukan: 'bg-blue-50 text-blue-600',
    review: 'bg-purple-50 text-purple-600',
    revisi: 'bg-yellow-50 text-yellow-700',
    disetujui: 'bg-green-50 text-green-600',
    ditolak: 'bg-red-50 text-red-600',
}

export const UNDANGAN_COLOR = {
    pending: 'bg-yellow-50 text-yellow-700',
    diterima: 'bg-green-50 text-green-600',
    ditolak: 'bg-red-50 text-red-600',
}

export const PERAN_OPTIONS = ['anggota', 'co-investigator', 'peneliti', 'asisten']