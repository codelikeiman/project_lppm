import { useRef, useState } from 'react'
import api from '../../api/axios'

const MIME_ICON = {
    pdf: { bg: 'bg-red-50', color: 'text-red-500', label: 'PDF' },
    doc: { bg: 'bg-blue-50', color: 'text-blue-500', label: 'DOCX' },
    xls: { bg: 'bg-green-50', color: 'text-green-500', label: 'XLSX' },
    img: { bg: 'bg-purple-50', color: 'text-purple-500', label: 'IMG' },
    default: { bg: 'bg-gray-100', color: 'text-gray-400', label: 'FILE' },
}

function getFileType(name = '') {
    const ext = name.split('.').pop()?.toLowerCase()
    if (['pdf'].includes(ext)) return MIME_ICON.pdf
    if (['doc', 'docx'].includes(ext)) return MIME_ICON.doc
    if (['xls', 'xlsx'].includes(ext)) return MIME_ICON.xls
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) return MIME_ICON.img
    return MIME_ICON.default
}

function formatBytes(bytes) {
    if (!bytes) return null
    if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MB`
    return `${(bytes / 1024).toFixed(1)} KB`
}

function FileIcon({ name }) {
    const type = getFileType(name)
    return (
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${type.bg}`}>
            <svg className={`h-5 w-5 ${type.color}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
        </div>
    )
}

// ── Upload Form ────────────────────────────────────────────────────────────────
function UploadDokumenForm({ proposalId, onSuccess, onCancel }) {
    const [namaFile, setNamaFile] = useState('')
    const [selectedFile, setSelectedFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [dragOver, setDragOver] = useState(false)
    const fileInputRef = useRef(null)

    const ACCEPTED = ['application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel',
    ]
    const ACCEPTED_EXT = '.pdf,.doc,.docx,.xls,.xlsx'
    const MAX_SIZE = 10 * 1024 * 1024 // 10 MB

    const validateFile = (file) => {
        if (!file) return 'Pilih file terlebih dahulu.'
        if (!ACCEPTED.includes(file.type) && !file.name.match(/\.(pdf|doc|docx|xls|xlsx)$/i))
            return 'Format file tidak didukung. Gunakan PDF, DOCX, atau XLSX.'
        if (file.size > MAX_SIZE) return 'Ukuran file maksimal 10 MB.'
        return null
    }

    const handleFileChange = (file) => {
        const err = validateFile(file)
        if (err) { setError(err); return }
        setError('')
        setSelectedFile(file)
        if (!namaFile) setNamaFile(file.name)
    }

    const handleInputChange = (e) => {
        const file = e.target.files?.[0]
        if (file) handleFileChange(file)
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setDragOver(false)
        const file = e.dataTransfer.files?.[0]
        if (file) handleFileChange(file)
    }

    const handleSubmit = async () => {
        setError('')
        if (!namaFile.trim()) { setError('Nama file wajib diisi.'); return }
        if (!selectedFile) { setError('Pilih file untuk diunggah.'); return }

        setLoading(true)
        try {
            const formData = new FormData()
            formData.append('namaFile', namaFile.trim())
            formData.append('file', selectedFile)

            await api.post(`/proposals/${proposalId}/dokumen`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            })
            onSuccess()
        } catch (e) {
            setError(e.response?.data?.message || 'Gagal mengunggah dokumen.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="space-y-4 rounded-2xl border border-gray-200 bg-gray-50 p-5">
            <header className="space-y-1">
                <h3 className="text-base font-semibold text-gray-900">Tambah dokumen lampiran</h3>
                <p className="text-sm leading-relaxed text-gray-500">Unggah berkas pendukung proposal seperti surat izin, SK, atau dokumen pelengkap lainnya.</p>
            </header>

            <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-800">
                    Nama / Label Dokumen <span className="text-red-500">*</span>
                </label>
                <input
                    type="text"
                    value={namaFile}
                    onChange={e => setNamaFile(e.target.value)}
                    placeholder="Contoh: SK Penelitian 2025"
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-colors"
                />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-800">
                    File Dokumen <span className="text-red-500">*</span>
                </label>

                {selectedFile ? (
                    <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white px-4 py-4">
                        <FileIcon name={selectedFile.name} />
                        <div className="min-w-0 flex-1">
                            <p className="text-base font-semibold text-gray-900 truncate">{selectedFile.name}</p>
                            <p className="mt-1 text-sm text-gray-500">{formatBytes(selectedFile.size)}</p>
                        </div>
                        <button
                            onClick={() => { setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = '' }}
                            className="rounded-lg px-3 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                            Ganti file
                        </button>
                    </div>
                ) : (
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleDrop}
                        className={`cursor-pointer rounded-2xl border-2 border-dashed px-5 py-8 text-center transition-colors ${dragOver ? 'border-gray-400 bg-gray-100' : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50'}`}
                    >
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100">
                            <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                        </div>
                        <p className="mt-4 text-base font-semibold text-gray-700">Klik atau seret file ke area ini</p>
                        <p className="mt-1 text-sm leading-relaxed text-gray-500">Format yang didukung: PDF, DOCX, XLSX. Ukuran maksimal 10 MB.</p>
                    </div>
                )}

                <input
                    ref={fileInputRef}
                    type="file"
                    accept={ACCEPTED_EXT}
                    onChange={handleInputChange}
                    className="hidden"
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

            <footer className="flex flex-col gap-3 border-t border-gray-200 pt-4 md:flex-row">
                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="inline-flex items-center justify-center rounded-xl bg-gray-900 px-5 py-3 text-base font-medium text-white transition-colors hover:bg-gray-700 disabled:opacity-50"
                >
                    {loading ? 'Mengunggah dokumen...' : 'Unggah dokumen'}
                </button>
                <button
                    onClick={onCancel}
                    className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-3 text-base font-medium text-gray-600 transition-colors hover:bg-gray-50"
                >
                    Batal
                </button>
            </footer>
        </section>
    )
}

// ── Dokumen Card ──────────────────────────────────────────────────────────────
function DokumenCard({ dokumen, canDelete, onDelete }) {
    const [deleting, setDeleting] = useState(false)
    const [downloading, setDownloading] = useState(false)
    const fileType = getFileType(dokumen.fileNama || dokumen.namaFile)

    const handleDelete = async () => {
        if (!confirm(`Hapus dokumen "${dokumen.namaFile}"?`)) return
        setDeleting(true)
        try {
            await onDelete(dokumen.id)
        } finally {
            setDeleting(false)
        }
    }

    const handleDownload = async () => {
        if (dokumen.fileUrl) {
            window.open(dokumen.fileUrl, '_blank', 'noopener,noreferrer')
            return
        }

        setDownloading(true)
        try {
            const res = await api.get(`/proposals/dokumen/${dokumen.id}/download`, {
                responseType: 'blob',
            })
            const blobUrl = window.URL.createObjectURL(
                new Blob([res.data], { type: res.headers['content-type'] || 'application/octet-stream' })
            )
            const a = document.createElement('a')
            a.href = blobUrl
            a.download = dokumen.fileNama || dokumen.namaFile
            document.body.appendChild(a)
            a.click()
            a.remove()
            window.URL.revokeObjectURL(blobUrl)
        } catch {
            alert('Gagal mengunduh dokumen. Silakan coba lagi.')
        } finally {
            setDownloading(false)
        }
    }

    const canDownload = dokumen.fileUrl || dokumen.fileNama

    return (
        <article className="rounded-2xl border border-gray-200 bg-white p-4 transition-colors hover:border-gray-300">
            <div className="flex flex-col gap-4 md:flex-row md:items-start">
                <div className="flex items-start gap-4 min-w-0 flex-1">
                    <FileIcon name={dokumen.fileNama || dokumen.namaFile} />

                    <div className="min-w-0 flex-1">
                        <p className="text-base font-semibold text-gray-900">{dokumen.namaFile}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${fileType.bg} ${fileType.color}`}>
                                {fileType.label}
                            </span>
                            {dokumen.ukuran && (
                                <span className="text-sm text-gray-500">{formatBytes(dokumen.ukuran)}</span>
                            )}
                            <span className="text-sm text-gray-500">
                                {new Date(dokumen.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </span>
                            {dokumen.fileUrl ? (
                                <span className="text-sm italic text-gray-500">Link eksternal</span>
                            ) : (
                                <span className="text-sm font-medium text-green-600">Tersimpan di server</span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {canDownload ? (
                        <button
                            onClick={handleDownload}
                            disabled={downloading}
                            className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-100 hover:text-blue-800 disabled:opacity-50"
                        >
                            {downloading ? 'Mengunduh...' : 'Unduh dokumen'}
                        </button>
                    ) : (
                        <span className="px-3 py-2 text-sm text-gray-400">Tidak tersedia</span>
                    )}
                    {canDelete && (
                        <button
                            onClick={handleDelete}
                            disabled={deleting}
                            className="rounded-lg px-4 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                        >
                            {deleting ? 'Menghapus...' : 'Hapus dokumen'}
                        </button>
                    )}
                </div>
            </div>
        </article>
    )
}

// ── Main Tab Component ─────────────────────────────────────────────────────────
export function DokumenTab({ proposalId, dokumenLampiran = [], status, onRefresh }) {
    const [showForm, setShowForm] = useState(false)

    const canUpload = ['draft', 'revisi', 'diajukan', 'disetujui'].includes(status)

    const handleDelete = async (id) => {
        await api.delete(`/proposals/dokumen/${id}`)
        onRefresh?.()
    }

    const handleSuccess = () => {
        setShowForm(false)
        onRefresh?.()
    }

    return (
        <section className="space-y-4">
            <div className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-4">
                <p className="text-base font-semibold text-blue-700">Informasi dokumen lampiran</p>
                <p className="mt-1 text-sm leading-relaxed text-blue-700">
                    Dokumen lampiran adalah berkas pendukung proposal seperti SK, surat izin, atau referensi. Dokumen ini berbeda dari dokumen utama proposal.
                </p>
            </div>

            {canUpload && !showForm && (
                <button
                    onClick={() => setShowForm(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-gray-300 px-5 py-4 text-base font-medium text-gray-700 transition-colors hover:border-gray-400 hover:bg-gray-50"
                >
                    <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Tambah dokumen lampiran
                </button>
            )}

            {showForm && (
                <UploadDokumenForm
                    proposalId={proposalId}
                    onSuccess={handleSuccess}
                    onCancel={() => setShowForm(false)}
                />
            )}

            {!canUpload && (
                <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-4">
                    <p className="text-base font-semibold text-amber-700">Penambahan dokumen tidak tersedia</p>
                    <p className="mt-1 text-sm leading-relaxed text-amber-700">
                        Penambahan dokumen tidak tersedia karena proposal ini telah <strong>ditolak</strong>.
                    </p>
                </div>
            )}

            {dokumenLampiran.length === 0 ? (
                <div className="rounded-2xl border border-gray-200 bg-white px-5 py-8 text-center">
                    <p className="text-base font-medium text-gray-700">Belum ada dokumen lampiran</p>
                    <p className="mt-1 text-sm text-gray-500">Unggah dokumen pendukung agar informasi proposal lebih lengkap.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {dokumenLampiran.map(d => (
                        <DokumenCard
                            key={d.id}
                            dokumen={d}
                            canDelete={canUpload}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}
        </section>
    )
}