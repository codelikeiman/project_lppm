import { useState, useRef } from 'react'
import api from '../../api/axios'

const JENIS_LAPORAN = [
    { value: 'kemajuan', label: 'Laporan Kemajuan' },
    { value: 'akhir', label: 'Laporan Akhir' },
    { value: 'keuangan', label: 'Laporan Keuangan' },
]

const ALLOWED_MIME = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]
const MAX_SIZE_MB = 10

function UploadLaporanForm({ proposalId, onSuccess, onCancel }) {
    const [form, setForm] = useState({ jenis: '', judul: '', keterangan: '' })
    const [file, setFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const fileInputRef = useRef(null)

    const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

    const handleFileChange = (e) => {
        const selected = e.target.files?.[0]
        if (!selected) return

        if (!ALLOWED_MIME.includes(selected.type)) {
            setError('Hanya file PDF atau DOCX yang diizinkan.')
            fileInputRef.current.value = ''
            return
        }
        if (selected.size > MAX_SIZE_MB * 1024 * 1024) {
            setError(`Ukuran file maksimal ${MAX_SIZE_MB} MB.`)
            fileInputRef.current.value = ''
            return
        }
        setError('')
        setFile(selected)
    }

    const handleRemoveFile = () => {
        setFile(null)
        if (fileInputRef.current) fileInputRef.current.value = ''
    }

    const formatSize = (bytes) => {
        if (bytes < 1024) return `${bytes} B`
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    }

    const handleSubmit = async () => {
        setError('')
        if (!form.jenis || !form.judul) {
            setError('Jenis dan judul laporan wajib diisi.')
            return
        }
        if (!file) {
            setError('File laporan wajib diunggah.')
            return
        }
        setLoading(true)
        try {
            const formData = new FormData()
            formData.append('jenis', form.jenis)
            formData.append('judul', form.judul)
            if (form.keterangan) formData.append('keterangan', form.keterangan)
            formData.append('file', file)

            await api.post(`/proposals/${proposalId}/laporan`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            })
            onSuccess()
        } catch (e) {
            setError(e.response?.data?.message || 'Gagal mengunggah laporan.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 space-y-3">
            <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Unggah Laporan Baru</p>

            {/* Jenis Laporan */}
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">
                    Jenis Laporan <span className="text-red-500">*</span>
                </label>
                <select
                    name="jenis"
                    value={form.jenis}
                    onChange={handleChange}
                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-colors"
                >
                    <option value="">-- Pilih jenis laporan --</option>
                    {JENIS_LAPORAN.map(j => (
                        <option key={j.value} value={j.value}>{j.label}</option>
                    ))}
                </select>
            </div>

            {/* Judul */}
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">
                    Judul Laporan <span className="text-red-500">*</span>
                </label>
                <input
                    type="text"
                    name="judul"
                    value={form.judul}
                    onChange={handleChange}
                    placeholder="contoh: Laporan Kemajuan Bulan ke-3"
                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-colors"
                />
            </div>

            {/* Upload File */}
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">
                    File Laporan <span className="text-red-500">*</span>
                </label>

                {!file ? (
                    <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-white hover:border-gray-400 hover:bg-gray-50 transition-colors">
                        <div className="flex flex-col items-center gap-1">
                            <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                            <span className="text-xs text-gray-500">Klik untuk pilih file</span>
                            <span className="text-xs text-gray-400">PDF atau DOCX, maks. {MAX_SIZE_MB} MB</span>
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            onChange={handleFileChange}
                            className="hidden"
                        />
                    </label>
                ) : (
                    <div className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                            <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-gray-900 truncate">{file.name}</p>
                            <p className="text-xs text-gray-400">{formatSize(file.size)}</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleRemoveFile}
                            className="text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                        >
                            Hapus
                        </button>
                    </div>
                )}
            </div>

            {/* Keterangan */}
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">Keterangan (opsional)</label>
                <textarea
                    name="keterangan"
                    value={form.keterangan}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Catatan tambahan mengenai laporan ini..."
                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-colors resize-none"
                />
            </div>

            {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                    <svg className="w-3.5 h-3.5 text-red-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                    </svg>
                    <p className="text-xs text-red-600">{error}</p>
                </div>
            )}

            {loading && (
                <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
                    <svg className="w-3.5 h-3.5 text-blue-500 shrink-0 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    <p className="text-xs text-blue-600">Mengunggah file, harap tunggu...</p>
                </div>
            )}

            <div className="flex items-center gap-2 pt-1">
                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="text-xs font-medium px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors"
                >
                    {loading ? 'Menyimpan...' : 'Simpan Laporan'}
                </button>
                <button
                    onClick={onCancel}
                    disabled={loading}
                    className="text-xs font-medium px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
                >
                    Batal
                </button>
            </div>
        </div>
    )
}

function LaporanCard({ laporan, canDelete, onDelete }) {
    const [deleting, setDeleting] = useState(false)
    const [downloading, setDownloading] = useState(false)

    const jenisLabel = JENIS_LAPORAN.find(j => j.value === laporan.jenis)?.label || laporan.jenis

    const handleDelete = async () => {
        if (!confirm(`Hapus laporan "${laporan.judul}"?`)) return
        setDeleting(true)
        try {
            await onDelete(laporan.id)
        } finally {
            setDeleting(false)
        }
    }

    // Download pakai axios agar token Authorization ikut terkirim
    const handleView = async () => {
        if (laporan.dokumenNama) {
            // File blob → fetch dengan token lalu buka sebagai blob URL
            setDownloading(true)
            try {
                const res = await api.get(`/proposals/laporan/${laporan.id}/download`, {
                    responseType: 'blob',
                })
                const url = URL.createObjectURL(res.data)
                window.open(url, '_blank')
                // Bersihkan object URL setelah tab terbuka
                setTimeout(() => URL.revokeObjectURL(url), 10000)
            } catch {
                alert('Gagal membuka file laporan.')
            } finally {
                setDownloading(false)
            }
        } else if (laporan.dokumenUrl) {
            // URL eksternal → bisa langsung dibuka
            window.open(laporan.dokumenUrl, '_blank')
        }
    }

    const hasFile = laporan.dokumenNama || laporan.dokumenUrl

    const formatSize = (bytes) => {
        if (!bytes) return null
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    }

    return (
        <div className="flex items-start gap-3 p-3 border border-gray-100 rounded-xl hover:border-gray-200 transition-colors group">
            {/* Icon */}
            <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0 mt-0.5">
                <svg className="w-4.5 h-4.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{laporan.judul}</p>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full font-medium">
                        {jenisLabel}
                    </span>
                    {laporan.dokumenNama && (
                        <span className="text-xs text-gray-500 truncate max-w-[140px]">{laporan.dokumenNama}</span>
                    )}
                    {laporan.dokumenUkuran && (
                        <span className="text-xs text-gray-400">{formatSize(laporan.dokumenUkuran)}</span>
                    )}
                    <span className="text-xs text-gray-400">
                        {new Date(laporan.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                </div>
                {laporan.keterangan && (
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{laporan.keterangan}</p>
                )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 shrink-0">
                {hasFile && (
                    <button
                        onClick={handleView}
                        disabled={downloading}
                        className="text-xs font-medium text-blue-600 hover:text-blue-800 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors disabled:opacity-50"
                    >
                        {downloading ? '...' : 'Lihat'}
                    </button>
                )}
                {canDelete && (
                    <button
                        onClick={handleDelete}
                        disabled={deleting}
                        className="text-xs font-medium text-red-500 hover:text-red-700 px-2 py-1.5 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                        {deleting ? '...' : 'Hapus'}
                    </button>
                )}
            </div>
        </div>
    )
}

// ── Main Tab Component ─────────────────────────────────────────────────────────

export function LaporanTab({ proposalId, laporan = [], status, onRefresh }) {
    const [showForm, setShowForm] = useState(false)

    const canUpload = status === 'disetujui'

    const handleDelete = async (id) => {
        await api.delete(`/proposals/laporan/${id}`)
        onRefresh?.()
    }

    const handleSuccess = () => {
        setShowForm(false)
        onRefresh?.()
    }

    return (
        <div className="space-y-3">
            {!canUpload && (
                <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5">
                    <svg className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-xs text-amber-700">
                        Laporan hanya dapat diunggah setelah proposal <strong>disetujui</strong> oleh PRPM.
                    </p>
                </div>
            )}

            {canUpload && !showForm && (
                <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 text-xs font-medium text-gray-700 border border-dashed border-gray-300 rounded-xl px-4 py-2.5 hover:border-gray-400 hover:bg-gray-50 transition-colors w-full"
                >
                    <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Unggah Laporan Baru
                </button>
            )}

            {showForm && (
                <UploadLaporanForm
                    proposalId={proposalId}
                    onSuccess={handleSuccess}
                    onCancel={() => setShowForm(false)}
                />
            )}

            {laporan.length === 0 ? (
                <p className="text-sm text-gray-400 py-6 text-center">Belum ada laporan diunggah.</p>
            ) : (
                <div className="space-y-2">
                    {laporan.map(l => (
                        <LaporanCard
                            key={l.id}
                            laporan={l}
                            canDelete={canUpload}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}