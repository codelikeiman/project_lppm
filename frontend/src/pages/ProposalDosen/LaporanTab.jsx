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
        <section className="space-y-4 rounded-2xl border border-gray-200 bg-gray-50 p-5">
            <header className="space-y-1">
                <h3 className="text-base font-semibold text-gray-900">Unggah laporan baru</h3>
                <p className="text-sm leading-relaxed text-gray-500">Isi informasi laporan secara lengkap sebelum mengunggah berkas pendukung.</p>
            </header>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-800">
                        Jenis Laporan <span className="text-red-500">*</span>
                    </label>
                    <select
                        name="jenis"
                        value={form.jenis}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-colors"
                    >
                        <option value="">-- Pilih jenis laporan --</option>
                        {JENIS_LAPORAN.map(j => (
                            <option key={j.value} value={j.value}>{j.label}</option>
                        ))}
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-800">
                        Judul Laporan <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        name="judul"
                        value={form.judul}
                        onChange={handleChange}
                        placeholder="Contoh: Laporan Kemajuan Bulan ke-3"
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-colors"
                    />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-800">
                    File Laporan <span className="text-red-500">*</span>
                </label>

                {!file ? (
                    <label className="flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-white px-4 py-6 text-center transition-colors hover:border-gray-400 hover:bg-gray-50">
                        <div className="flex flex-col items-center gap-2">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100">
                                <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                </svg>
                            </div>
                            <span className="text-base font-semibold text-gray-700">Klik untuk memilih file laporan</span>
                            <span className="text-sm text-gray-500">Format PDF atau DOCX, ukuran maksimal {MAX_SIZE_MB} MB</span>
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
                    <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                            <svg className="h-5 w-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-base font-semibold text-gray-900 truncate">{file.name}</p>
                            <p className="mt-1 text-sm text-gray-500">{formatSize(file.size)}</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleRemoveFile}
                            className="rounded-lg px-3 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                            Hapus file
                        </button>
                    </div>
                )}
            </div>

            <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-800">Keterangan (opsional)</label>
                <textarea
                    name="keterangan"
                    value={form.keterangan}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Catatan tambahan mengenai laporan ini..."
                    className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-colors"
                />
            </div>

            {error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3">
                    <svg className="mt-0.5 h-4 w-4 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                    </svg>
                    <p className="text-sm leading-relaxed text-red-600">{error}</p>
                </div>
            )}

            {loading && (
                <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
                    <svg className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-blue-500" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    <p className="text-sm text-blue-600">Mengunggah file, harap tunggu...</p>
                </div>
            )}

            <footer className="flex flex-col gap-3 border-t border-gray-200 pt-4 md:flex-row">
                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="inline-flex items-center justify-center rounded-xl bg-gray-900 px-5 py-3 text-base font-medium text-white transition-colors hover:bg-gray-700 disabled:opacity-50"
                >
                    {loading ? 'Menyimpan laporan...' : 'Simpan laporan'}
                </button>
                <button
                    onClick={onCancel}
                    disabled={loading}
                    className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-3 text-base font-medium text-gray-600 transition-colors hover:bg-gray-50"
                >
                    Batal
                </button>
            </footer>
        </section>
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

    const handleView = async () => {
        if (laporan.dokumenNama) {
            setDownloading(true)
            try {
                const res = await api.get(`/proposals/laporan/${laporan.id}/download`, {
                    responseType: 'blob',
                })
                const url = URL.createObjectURL(res.data)
                window.open(url, '_blank')
                setTimeout(() => URL.revokeObjectURL(url), 10000)
            } catch {
                alert('Gagal membuka file laporan.')
            } finally {
                setDownloading(false)
            }
        } else if (laporan.dokumenUrl) {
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
        <article className="rounded-2xl border border-gray-200 bg-white p-4 transition-colors hover:border-gray-300">
            <div className="flex flex-col gap-4 md:flex-row md:items-start">
                <div className="flex items-start gap-4 min-w-0 flex-1">
                    <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                        <svg className="h-5 w-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-base font-semibold text-gray-900">{laporan.judul}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-600">
                                {jenisLabel}
                            </span>
                            {laporan.dokumenNama && (
                                <span className="max-w-[180px] truncate text-sm text-gray-500">{laporan.dokumenNama}</span>
                            )}
                            {laporan.dokumenUkuran && (
                                <span className="text-sm text-gray-500">{formatSize(laporan.dokumenUkuran)}</span>
                            )}
                            <span className="text-sm text-gray-500">
                                {new Date(laporan.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </span>
                        </div>
                        {laporan.keterangan && (
                            <p className="mt-3 text-sm leading-relaxed text-gray-600">{laporan.keterangan}</p>
                        )}
                    </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {hasFile && (
                        <button
                            onClick={handleView}
                            disabled={downloading}
                            className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-100 hover:text-blue-800 disabled:opacity-50"
                        >
                            {downloading ? 'Membuka file...' : 'Lihat laporan'}
                        </button>
                    )}
                    {canDelete && (
                        <button
                            onClick={handleDelete}
                            disabled={deleting}
                            className="rounded-lg px-4 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                        >
                            {deleting ? 'Menghapus...' : 'Hapus laporan'}
                        </button>
                    )}
                </div>
            </div>
        </article>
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
        <section className="space-y-4">
            {!canUpload && (
                <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-4">
                    <p className="text-base font-semibold text-amber-700">Unggah laporan belum tersedia</p>
                    <p className="mt-1 text-sm leading-relaxed text-amber-700">
                        Laporan hanya dapat diunggah setelah proposal <strong>disetujui</strong> oleh PRPM.
                    </p>
                </div>
            )}

            {canUpload && !showForm && (
                <button
                    onClick={() => setShowForm(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-gray-300 px-5 py-4 text-base font-medium text-gray-700 transition-colors hover:border-gray-400 hover:bg-gray-50"
                >
                    <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Unggah laporan baru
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
                <div className="rounded-2xl border border-gray-200 bg-white px-5 py-8 text-center">
                    <p className="text-base font-medium text-gray-700">Belum ada laporan yang diunggah</p>
                    <p className="mt-1 text-sm text-gray-500">Laporan kemajuan, akhir, atau keuangan akan tampil di bagian ini.</p>
                </div>
            ) : (
                <div className="space-y-3">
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
        </section>
    )
}