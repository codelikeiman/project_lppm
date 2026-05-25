// ─── Helper ───────────────────────────────────────────────────────────────────

export const openDokumenWithAuth = async (proposalId) => {
    const token = localStorage.getItem('accessToken')
    const base = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1'
    const res = await fetch(`${base}/proposals/${proposalId}/dokumen-utama`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) { alert('Gagal membuka dokumen'); return }
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
}

export function getRoleNames(roles) {
    if (!roles || roles.length === 0) return []
    if (typeof roles[0] === 'string') return roles
    return roles.map((r) => r.role?.name || r.name || '')
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const JENIS_LABEL = { penelitian: 'Penelitian', pengabdian: 'Pengabdian' }

export const STATUS_LABEL = {
    draft: 'Draft',
    diajukan: 'Diajukan',
    review: 'Review',
    revisi: 'Revisi',
    disetujui: 'Disetujui',
    ditolak: 'Ditolak',
}

export const STATUS_COLOR = {
    draft: 'bg-gray-100 text-gray-500',
    diajukan: 'bg-blue-50 text-blue-600',
    review: 'bg-purple-50 text-purple-600',
    revisi: 'bg-yellow-50 text-yellow-700',
    disetujui: 'bg-green-50 text-green-600',
    ditolak: 'bg-red-50 text-red-600',
}

export const EMPTY_FORM = {
    nama: '', tahun: new Date().getFullYear(),
    jenis: 'penelitian', tanggalMulai: '', tanggalSelesai: '', isAktif: true,
}