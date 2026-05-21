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
        <div className={`w-9 h-9 rounded-lg ${type.bg} flex items-center justify-center shrink-0`}>
            <svg className={`w-4.5 h-4.5 ${type.color}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
        // Auto-isi nama file dari nama file asli jika belum diisi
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
        <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 space-y-3">
            <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Tambah Dokumen Lampiran</p>

            {/* Nama File */}
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">
                    Nama / Label Dokumen <span className="text-red-500">*</span>
                </label>
                <input
                    type="text"
                    value={namaFile}
                    onChange={e => setNamaFile(e.target.value)}
                    placeholder="contoh: SK Penelitian 2025"
                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-colors"
                />
            </div>

            {/* Dropzone / File Picker */}
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">
                    File Dokumen <span className="text-red-500">*</span>
                </label>

                {selectedFile ? (
                    /* Preview file terpilih */
                    <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-3 py-2.5 bg-white">
                        <FileIcon name={selectedFile.name} />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-800 truncate">{selectedFile.name}</p>
                            <p className="text-xs text-gray-400">{formatBytes(selectedFile.size)}</p>
                        </div>
                        <button
                            onClick={() => { setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = '' }}
                            className="text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded-lg hover:bg-red-50 transition-colors shrink-0"
                        >
                            Ganti
                        </button>
                    </div>
                ) : (
                    /* Dropzone */
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-xl px-4 py-6 flex flex-col items-center gap-2 cursor-pointer transition-colors
                            ${dragOver ? 'border-gray-400 bg-gray-100' : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50'}`}
                    >
                        <svg className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <p className="text-sm text-gray-500 font-medium">Klik atau seret file ke sini</p>
                        <p className="text-xs text-gray-400">PDF, DOCX, XLSX — maks. 10 MB</p>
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
                <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                    <svg className="w-3.5 h-3.5 text-red-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                    </svg>
                    <p className="text-xs text-red-600">{error}</p>
                </div>
            )}

            <div className="flex items-center gap-2 pt-1">
                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="text-xs font-medium px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors"
                >
                    {loading ? 'Mengunggah...' : 'Unggah Dokumen'}
                </button>
                <button
                    onClick={onCancel}
                    className="text-xs font-medium px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
                >
                    Batal
                </button>
            </div>
        </div>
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

    // Gunakan fetch berautentikasi agar token dikirim — bukan <a href> langsung
    // yang tidak membawa Authorization header dan menyebabkan "Unauthorized".
    const handleDownload = async () => {
        // Jika dokumen berasal dari link eksternal, buka langsung di tab baru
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
        <div className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl hover:border-gray-200 transition-colors group">
            <FileIcon name={dokumen.fileNama || dokumen.namaFile} />

            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{dokumen.namaFile}</p>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${fileType.bg} ${fileType.color}`}>
                        {fileType.label}
                    </span>
                    {dokumen.ukuran && (
                        <span className="text-xs text-gray-400">{formatBytes(dokumen.ukuran)}</span>
                    )}
                    <span className="text-xs text-gray-400">
                        {new Date(dokumen.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                    {/* Badge: bedain upload vs link */}
                    {dokumen.fileUrl ? (
                        <span className="text-xs text-gray-400 italic">Link eksternal</span>
                    ) : (
                        <span className="text-xs text-green-600 font-medium">Tersimpan di server</span>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
                {canDownload ? (
                    <button
                        onClick={handleDownload}
                        disabled={downloading}
                        className="text-xs font-medium text-blue-600 hover:text-blue-800 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors disabled:opacity-50"
                    >
                        {downloading ? 'Mengunduh...' : 'Unduh'}
                    </button>
                ) : (
                    <span className="text-xs text-gray-400 px-3 py-1.5">Tidak tersedia</span>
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
        <div className="space-y-3">
            {/* Info banner */}
            <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2.5">
                <svg className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-xs text-blue-700">
                    Dokumen lampiran adalah berkas pendukung proposal seperti SK, surat izin, atau referensi. Berbeda dengan dokumen utama proposal.
                </p>
            </div>

            {/* Tombol tambah */}
            {canUpload && !showForm && (
                <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 text-xs font-medium text-gray-700 border border-dashed border-gray-300 rounded-xl px-4 py-2.5 hover:border-gray-400 hover:bg-gray-50 transition-colors w-full"
                >
                    <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Tambah Dokumen Lampiran
                </button>
            )}

            {/* Form Upload */}
            {showForm && (
                <UploadDokumenForm
                    proposalId={proposalId}
                    onSuccess={handleSuccess}
                    onCancel={() => setShowForm(false)}
                />
            )}

            {/* Blocked state */}
            {!canUpload && (
                <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5">
                    <svg className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636" />
                    </svg>
                    <p className="text-xs text-amber-700">
                        Penambahan dokumen tidak tersedia karena proposal ini telah <strong>ditolak</strong>.
                    </p>
                </div>
            )}

            {/* List dokumen */}
            {dokumenLampiran.length === 0 ? (
                <p className="text-sm text-gray-400 py-6 text-center">Belum ada dokumen lampiran.</p>
            ) : (
                <div className="space-y-2">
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
        </div>
    )
}