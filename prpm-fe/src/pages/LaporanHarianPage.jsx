import { useEffect, useState, useCallback, useRef } from 'react'
import { laporanHarianApi } from '../api/laporanHarian'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

// ── Konstanta ──────────────────────────────────────────────────────────────

const JENIS_LABEL = { penelitian: 'Penelitian', pengabdian: 'Pengabdian' }
const STATUS_COLOR = {
  draft: 'bg-gray-100 text-gray-500',
  diajukan: 'bg-blue-50 text-blue-600',
  review: 'bg-purple-50 text-purple-600',
  revisi: 'bg-yellow-50 text-yellow-700',
  disetujui: 'bg-green-50 text-green-600',
  ditolak: 'bg-red-50 text-red-600',
}
const STATUS_LABEL = {
  draft: 'Draft', diajukan: 'Diajukan', review: 'Review',
  revisi: 'Revisi', disetujui: 'Disetujui', ditolak: 'Ditolak',
}

// ── Helpers ────────────────────────────────────────────────────────────────

function fmtDate(d) {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('id-ID', {
    day: '2-digit', month: 'long', year: 'numeric',
  })
}

function fmtSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// ── Sub-komponen ───────────────────────────────────────────────────────────

function Badge({ label, className }) {
  return (
    <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${className}`}>
      {label}
    </span>
  )
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-6 overflow-auto">
      <div className={`bg-white rounded-xl border border-gray-200 w-full shadow-lg flex flex-col max-h-[90vh] ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-5 py-4 overflow-auto">{children}</div>
      </div>
    </div>
  )
}

// ── Form Laporan Harian ────────────────────────────────────────────────────

function FormLaporan({ proposal, onClose, onSuccess }) {
  const [form, setForm] = useState({ tanggal: '', kegiatan: '', linkGdrive: '' })
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef()

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleFile = (e) => {
    const f = e.target.files[0]
    if (!f) { setFile(null); return }
    const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!allowed.includes(f.type)) {
      setError('Hanya file PDF atau DOCX yang diizinkan.')
      setFile(null)
      fileRef.current.value = ''
      return
    }
    if (f.size > 10 * 1024 * 1024) {
      setError('Ukuran file maksimal 10 MB.')
      setFile(null)
      fileRef.current.value = ''
      return
    }
    setError('')
    setFile(f)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.tanggal || !form.kegiatan.trim()) {
      setError('Tanggal dan kegiatan wajib diisi.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('tanggal', form.tanggal)
      fd.append('kegiatan', form.kegiatan.trim())
      if (form.linkGdrive.trim()) fd.append('linkGdrive', form.linkGdrive.trim())
      if (file) fd.append('file', file)
      await laporanHarianApi.create(proposal.id, fd)
      onSuccess()
      onClose()
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal menyimpan laporan.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title={`Input Laporan Harian — ${proposal.judul}`} onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-100 rounded-lg px-4 py-3 text-sm text-red-600">{error}</div>
        )}

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">
            Tanggal <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            name="tanggal"
            value={form.tanggal}
            onChange={handleChange}
            required
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">
            Kegiatan <span className="text-red-500">*</span>
          </label>
          <textarea
            name="kegiatan"
            value={form.kegiatan}
            onChange={handleChange}
            rows={4}
            required
            placeholder="Deskripsikan kegiatan yang dilakukan hari ini..."
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">
            Upload Laporan Harian (PDF / DOCX)
          </label>
          <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center hover:border-gray-300 transition-colors">
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFile}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              {file ? (
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm text-gray-700 font-medium">{file.name}</span>
                  <span className="text-xs text-gray-400">({fmtSize(file.size)})</span>
                </div>
              ) : (
                <div>
                  <svg className="w-8 h-8 text-gray-300 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="text-xs text-gray-500">Klik untuk upload atau drag & drop</p>
                  <p className="text-xs text-gray-400 mt-0.5">PDF, DOCX · Maks. 10 MB</p>
                </div>
              )}
            </label>
          </div>
          {file && (
            <button
              type="button"
              onClick={() => { setFile(null); fileRef.current.value = '' }}
              className="mt-1.5 text-xs text-red-500 hover:text-red-700"
            >
              Hapus file
            </button>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">
            Link Google Drive (Poster / Video)
          </label>
          <input
            type="url"
            name="linkGdrive"
            value={form.linkGdrive}
            onChange={handleChange}
            placeholder="https://drive.google.com/..."
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
          />
          <p className="text-xs text-gray-400 mt-1">Opsional — untuk upload poster atau video dari Google Drive</p>
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 border border-gray-200 text-gray-600 text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-gray-900 text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-gray-800 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Menyimpan...' : 'Simpan Laporan'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// ── Download Rekap CSV ─────────────────────────────────────────────────────

function downloadRekap(laporan, judulProposal) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const now = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })

  // ── Header ──
  doc.setFillColor(30, 30, 30)
  doc.rect(0, 0, pageW, 22, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.text('REKAP LAPORAN HARIAN', 14, 10)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.text(`Dicetak: ${now}`, pageW - 14, 10, { align: 'right' })

  // ── Judul proposal ──
  doc.setTextColor(30, 30, 30)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text('Proposal:', 14, 30)
  doc.setFont('helvetica', 'normal')
  const judulLines = doc.splitTextToSize(judulProposal, pageW - 50)
  doc.text(judulLines, 38, 30)

  doc.setFontSize(8)
  doc.text(`Total Entri: ${laporan.length}`, 14, 30 + judulLines.length * 5 + 2)

  // ── Tabel ──
  const startY = 30 + judulLines.length * 5 + 8
  autoTable(doc, {
    startY,
    head: [['No', 'Tanggal', 'Kegiatan', 'Dokumen', 'Ukuran', 'Link GDrive']],
    body: laporan.map((l, i) => [
      i + 1,
      fmtDate(l.tanggal),
      l.kegiatan || '-',
      l.dokumenNama || '-',
      l.dokumenUkuran ? fmtSize(l.dokumenUkuran) : '-',
      l.linkGdrive || '-',
    ]),
    styles: { fontSize: 8, cellPadding: 3, overflow: 'linebreak' },
    headStyles: { fillColor: [30, 30, 30], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 248, 248] },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 30 },
      2: { cellWidth: 80 },
      3: { cellWidth: 50 },
      4: { cellWidth: 20, halign: 'right' },
      5: { cellWidth: 60 },
    },
    margin: { left: 14, right: 14 },
    didDrawPage: (data) => {
      // Footer tiap halaman
      const pg = doc.internal.getCurrentPageInfo().pageNumber
      const total = doc.internal.getNumberOfPages()
      doc.setFontSize(7)
      doc.setTextColor(160, 160, 160)
      doc.text(`Halaman ${pg} dari ${total}`, pageW / 2, doc.internal.pageSize.getHeight() - 8, { align: 'center' })
      doc.text('PRPM — Rekap Laporan Harian', 14, doc.internal.pageSize.getHeight() - 8)
    },
  })

  doc.save(`Rekap Laporan Harian - ${judulProposal}.pdf`)
}

async function downloadDokumen(l) {
  const token = localStorage.getItem('accessToken')
  const base = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1')
  const res = await fetch(`${base}/mahasiswa/laporan-harian/dokumen/${l.id}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) { alert('Gagal mengunduh dokumen'); return }
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = l.dokumenNama || `laporan-${l.id}`
  a.click()
  URL.revokeObjectURL(url)
}

// ── Tabel Laporan ──────────────────────────────────────────────────────────

function TabelLaporan({ laporan, onDelete, deleting, judulProposal }) {
  const [downloading, setDownloading] = useState(null)

  if (laporan.length === 0) {
    return (
      <div className="text-center py-10">
        <svg className="w-10 h-10 text-gray-200 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-sm text-gray-400">Belum ada laporan harian</p>
      </div>
    )
  }

  const handleDownloadDokumen = async (l) => {
    setDownloading(l.id)
    try { await downloadDokumen(l) } finally { setDownloading(null) }
  }

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 pr-4">Tanggal</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 pr-4">Kegiatan</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 pr-4">Dokumen</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 pr-4">Link GDrive</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {laporan.map((l) => (
              <tr key={l.id} className="hover:bg-gray-50/50">
                <td className="py-3 pr-4 whitespace-nowrap text-gray-700 font-medium">
                  {fmtDate(l.tanggal)}
                </td>
                <td className="py-3 pr-4 max-w-xs">
                  <p className="text-gray-700 line-clamp-2">{l.kegiatan}</p>
                </td>
                <td className="py-3 pr-4">
                  {l.dokumenNama ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => laporanHarianApi.openDokumen(l.id)}
                        className="flex items-center gap-1.5 text-blue-600 hover:text-blue-800 transition-colors"
                        title="Buka dokumen"
                      >
                        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-xs truncate max-w-[100px]">{l.dokumenNama}</span>
                        {l.dokumenUkuran && (
                          <span className="text-xs text-gray-400">({fmtSize(l.dokumenUkuran)})</span>
                        )}
                      </button>
                      <button
                        onClick={() => handleDownloadDokumen(l)}
                        disabled={downloading === l.id}
                        className="ml-1 text-gray-400 hover:text-gray-700 transition-colors disabled:opacity-40 shrink-0"
                        title="Unduh dokumen"
                      >
                        {downloading === l.id ? (
                          <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                        ) : (
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                        )}
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-300">—</span>
                  )}
                </td>
                <td className="py-3 pr-4">
                  {l.linkGdrive ? (
                    <a
                      href={l.linkGdrive}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      <span className="text-xs">Buka</span>
                    </a>
                  ) : (
                    <span className="text-xs text-gray-300">—</span>
                  )}
                </td>
                <td className="py-3">
                  <button
                    onClick={() => onDelete(l.id)}
                    disabled={deleting === l.id}
                    className="text-red-400 hover:text-red-600 transition-colors disabled:opacity-40"
                    title="Hapus laporan"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tombol Download Rekap — di bawah tabel */}
      <div className="flex justify-end mt-4 pt-3 border-t border-gray-100">
        <button
          onClick={() => downloadRekap(laporan, judulProposal)}
          className="flex items-center gap-1.5 text-xs font-medium text-gray-600 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 px-3 py-1.5 rounded-lg transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Unduh Rekap (.pdf)
        </button>
      </div>
    </div>
  )
}

// ── Kartu Proposal ─────────────────────────────────────────────────────────

function ProposalCard({ proposal, onClick }) {
  return (
    <button
      onClick={() => onClick(proposal)}
      className="w-full text-left bg-white border border-gray-200 rounded-xl p-4 hover:border-gray-300 hover:shadow-sm transition-all group"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Badge
              label={STATUS_LABEL[proposal.status] || proposal.status}
              className={STATUS_COLOR[proposal.status] || 'bg-gray-100 text-gray-500'}
            />
            <Badge label={JENIS_LABEL[proposal.jenis] || proposal.jenis} className="bg-gray-100 text-gray-500" />
            {proposal.peran && (
              <Badge label={`Peran: ${proposal.peran}`} className="bg-blue-50 text-blue-600" />
            )}
          </div>
          <p className="text-sm font-semibold text-gray-900 leading-snug mb-1.5 group-hover:text-gray-700">
            {proposal.judul}
          </p>
          <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap">
            {proposal.pengusul && (
              <span className="flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                {proposal.pengusul.fullName || proposal.pengusul.name}
              </span>
            )}
            {proposal.periode && (
              <span>{proposal.periode.nama} {proposal.periode.tahun}</span>
            )}
          </div>
        </div>
        <svg className="w-4 h-4 text-gray-400 group-hover:text-gray-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </button>
  )
}

// ── Panel Detail Laporan Proposal ──────────────────────────────────────────

function ProposalDetail({ proposal, onBack }) {
  const [laporan, setLaporan] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [error, setError] = useState('')

  const fetchLaporan = useCallback(async () => {
    setLoading(true)
    try {
      const res = await laporanHarianApi.getByProposal(proposal.id)
      setLaporan(res.data.data || [])
    } catch {
      setError('Gagal memuat laporan harian.')
    } finally {
      setLoading(false)
    }
  }, [proposal.id])

  useEffect(() => { fetchLaporan() }, [fetchLaporan])

  const handleDelete = async (id) => {
    if (!confirm('Hapus laporan harian ini?')) return
    setDeleting(id)
    try {
      await laporanHarianApi.delete(id)
      setLaporan(prev => prev.filter(l => l.id !== id))
    } catch {
      alert('Gagal menghapus laporan.')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <main className="flex-1 overflow-auto">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
            </svg>
            Kembali
          </button>
          <span className="text-gray-300">/</span>
          <span className="text-sm text-gray-500 truncate">{proposal.judul}</span>
        </div>

        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900 mb-1">{proposal.judul}</h1>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                label={STATUS_LABEL[proposal.status] || proposal.status}
                className={STATUS_COLOR[proposal.status] || 'bg-gray-100 text-gray-500'}
              />
              <Badge label={JENIS_LABEL[proposal.jenis] || proposal.jenis} className="bg-gray-100 text-gray-500" />
              {proposal.pengusul && (
                <span className="text-xs text-gray-400">
                  oleh {proposal.pengusul.fullName || proposal.pengusul.name}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="shrink-0 flex items-center gap-2 bg-gray-900 text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
            </svg>
            Input Laporan Harian
          </button>
        </div>

        {/* Tabel */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">
              Riwayat Laporan Harian
              {laporan.length > 0 && (
                <span className="ml-2 text-xs font-normal text-gray-400">({laporan.length} entri)</span>
              )}
            </h2>
          </div>
          <div className="px-5 py-4">
            {error && (
              <p className="text-sm text-red-500 py-4">{error}</p>
            )}
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <div className="w-5 h-5 border-2 border-gray-200 border-t-gray-500 rounded-full animate-spin" />
              </div>
            ) : (
              <TabelLaporan laporan={laporan} onDelete={handleDelete} deleting={deleting} judulProposal={proposal.judul} />
            )}
          </div>
        </div>
      </div>

      {showForm && (
        <FormLaporan
          proposal={proposal}
          onClose={() => setShowForm(false)}
          onSuccess={fetchLaporan}
        />
      )}
    </main>
  )
}

// ── Page Utama ─────────────────────────────────────────────────────────────

export default function LaporanHarianPage() {
  const [proposals, setProposals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [search, setSearch] = useState('')

  const fetchProposals = useCallback(async () => {
    setLoading(true)
    try {
      const res = await laporanHarianApi.getMyProposals()
      setProposals(res.data.data || [])
    } catch {
      setError('Gagal memuat daftar proposal.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchProposals() }, [fetchProposals])

  if (selected) {
    return <ProposalDetail proposal={selected} onBack={() => setSelected(null)} />
  }

  const filtered = proposals.filter(p =>
    p.judul.toLowerCase().includes(search.toLowerCase()) ||
    (p.pengusul?.name || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <main className="flex-1 overflow-auto">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-gray-900 mb-0.5">Laporan Harian</h1>
          <p className="text-sm text-gray-400">
            Pilih proposal untuk mengisi atau melihat laporan harian Anda.
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-5">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Cari proposal..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 bg-white"
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-lg px-4 py-3 text-sm text-red-600 mb-4">{error}</div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-6 h-6 border-2 border-gray-200 border-t-gray-500 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-600">
              {search ? 'Tidak ada proposal ditemukan' : 'Anda belum menjadi anggota proposal'}
            </p>
            <p className="text-xs text-gray-400 mt-1 max-w-xs">
              {search
                ? 'Coba kata kunci lain.'
                : 'Anda akan muncul di sini setelah menerima undangan tim dari dosen.'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(p => (
              <ProposalCard key={p.id} proposal={p} onClick={setSelected} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}