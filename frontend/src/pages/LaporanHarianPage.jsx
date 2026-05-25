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
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${className}`}>
      {label}
    </span>
  )
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-black/30 px-4 py-6">
      <div className="flex min-h-full items-center justify-center">
        <section
          aria-modal="true"
          role="dialog"
          className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg ${wide ? 'max-w-4xl' : 'max-w-xl'}`}
        >
          <header className="flex items-center justify-between border-b border-gray-100 px-6 py-5 shrink-0">
            <div className="pr-4">
              <h3 className="text-lg font-semibold text-gray-900 leading-snug">{title}</h3>
              <p className="mt-1 text-sm text-gray-500">
                Lengkapi data laporan harian secara sistematis.
              </p>
            </div>
            <button
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Tutup
            </button>
          </header>
          <div className="overflow-auto px-6 py-6">{children}</div>
        </section>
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
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-base leading-relaxed text-red-600">
            {error}
          </div>
        )}

        {/* Layout form dibuat dua tingkat: informasi inti lebih dulu, lampiran sesudahnya */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <article className="lg:col-span-2 space-y-6">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h4 className="text-base font-semibold text-gray-900">Informasi Kegiatan</h4>
              <p className="mt-1 text-sm text-gray-500 leading-relaxed">
                Isi tanggal pelaksanaan dan uraian kegiatan harian dengan jelas.
              </p>

              <div className="mt-5 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Tanggal <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="tanggal"
                    value={form.tanggal}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-base text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Kegiatan <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="kegiatan"
                    value={form.kegiatan}
                    onChange={handleChange}
                    rows={6}
                    required
                    placeholder="Deskripsikan kegiatan yang dilakukan hari ini..."
                    className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-base leading-relaxed text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h4 className="text-base font-semibold text-gray-900">Dokumentasi Tambahan</h4>
              <p className="mt-1 text-sm text-gray-500 leading-relaxed">
                Lampirkan dokumen pendukung atau tautan Google Drive bila tersedia.
              </p>

              <div className="mt-5 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Upload Laporan Harian (PDF / DOCX)
                  </label>
                  <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50/50 p-6">
                    <input
                      ref={fileRef}
                      type="file"
                      accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleFile}
                      className="hidden"
                      id="file-upload"
                    />

                    {file ? (
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-green-600">
                            <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="truncate text-base font-medium text-gray-800">{file.name}</p>
                          </div>
                          <p className="mt-1 text-sm text-gray-500">
                            Ukuran file: {fmtSize(file.size)}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                          <label
                            htmlFor="file-upload"
                            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            Ganti File
                          </label>
                          <button
                            type="button"
                            onClick={() => { setFile(null); fileRef.current.value = '' }}
                            className="inline-flex min-h-[44px] items-center rounded-lg text-sm font-medium text-red-500 hover:text-red-700 transition-colors"
                          >
                            Hapus File
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center">
                        <svg className="mx-auto mb-3 h-10 w-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <p className="text-base font-medium text-gray-700">
                          Pilih dokumen laporan harian
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          Klik area ini untuk upload atau drag & drop file.
                        </p>
                        <p className="mt-2 text-sm text-gray-400">
                          Format PDF atau DOCX, ukuran maksimal 10 MB.
                        </p>
                        <label
                          htmlFor="file-upload"
                          className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          Pilih File
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Link Google Drive (Poster / Video)
                  </label>
                  <input
                    type="url"
                    name="linkGdrive"
                    value={form.linkGdrive}
                    onChange={handleChange}
                    placeholder="https://drive.google.com/..."
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-base text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
                  />
                  <p className="mt-2 text-sm text-gray-500 leading-relaxed">
                    Opsional, gunakan untuk melampirkan poster atau video pendukung.
                  </p>
                </div>
              </div>
            </div>
          </article>

          <aside className="space-y-6">
            <div className="rounded-xl border border-gray-200 bg-gray-50/60 p-5">
              <h4 className="text-base font-semibold text-gray-900">Ringkasan Proposal</h4>
              <dl className="mt-4 space-y-4 text-base">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Judul Proposal</dt>
                  <dd className="mt-1 text-gray-800 leading-relaxed">{proposal.judul}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Jenis</dt>
                  <dd className="mt-1 text-gray-800">{JENIS_LABEL[proposal.jenis] || proposal.jenis}</dd>
                </div>
                {proposal.pengusul && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Pengusul</dt>
                    <dd className="mt-1 text-gray-800">
                      {proposal.pengusul.fullName || proposal.pengusul.name}
                    </dd>
                  </div>
                )}
                {proposal.peran && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Peran Anda</dt>
                    <dd className="mt-1 text-gray-800">{proposal.peran}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h4 className="text-base font-semibold text-gray-900">Panduan Singkat</h4>
              <ul className="mt-4 space-y-3 text-sm text-gray-600 leading-relaxed">
                <li>Isi laporan sesuai tanggal kegiatan yang benar.</li>
                <li>Gunakan uraian kegiatan yang singkat namun jelas.</li>
                <li>Lampirkan dokumen bila dibutuhkan untuk evaluasi.</li>
              </ul>
            </div>
          </aside>
        </section>

        <footer className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-gray-200 px-5 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gray-900 px-5 py-3 text-base font-medium text-white hover:bg-gray-800 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Menyimpan...' : 'Simpan Laporan'}
          </button>
        </footer>
      </form>
    </Modal>
  )
}

// ── Download Rekap CSV ─────────────────────────────────────────────────────

function downloadRekap(laporan, judulProposal) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const now = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })

  doc.setFillColor(30, 30, 30)
  doc.rect(0, 0, pageW, 22, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.text('REKAP LAPORAN HARIAN', 14, 10)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.text(`Dicetak: ${now}`, pageW - 14, 10, { align: 'right' })

  doc.setTextColor(30, 30, 30)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text('Proposal:', 14, 30)
  doc.setFont('helvetica', 'normal')
  const judulLines = doc.splitTextToSize(judulProposal, pageW - 50)
  doc.text(judulLines, 38, 30)

  doc.setFontSize(8)
  doc.text(`Total Entri: ${laporan.length}`, 14, 30 + judulLines.length * 5 + 2)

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
    didDrawPage: () => {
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
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/50 px-6 py-14 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white border border-gray-200">
          <svg className="h-7 w-7 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <p className="text-base font-medium text-gray-700">Belum ada laporan harian</p>
        <p className="mt-2 max-w-md text-sm text-gray-500 leading-relaxed">
          Laporan yang telah Anda input akan ditampilkan pada bagian ini untuk kebutuhan evaluasi dan rekap.
        </p>
      </div>
    )
  }

  const handleDownloadDokumen = async (l) => {
    setDownloading(l.id)
    try { await downloadDokumen(l) } finally { setDownloading(null) }
  }

  return (
    <section className="space-y-4">
      <div className="hidden overflow-hidden rounded-xl border border-gray-200 lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-full">
            <thead className="bg-gray-50">
              <tr className="border-b border-gray-200">
                <th className="px-4 py-4 text-left text-sm font-semibold text-gray-700">Tanggal</th>
                <th className="px-4 py-4 text-left text-sm font-semibold text-gray-700">Kegiatan</th>
                <th className="px-4 py-4 text-left text-sm font-semibold text-gray-700">Dokumen</th>
                <th className="px-4 py-4 text-left text-sm font-semibold text-gray-700">Link GDrive</th>
                <th className="px-4 py-4 text-left text-sm font-semibold text-gray-700">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {laporan.map((l) => (
                <tr key={l.id} className="align-top hover:bg-gray-50/70 transition-colors">
                  <td className="px-4 py-4 text-base font-medium text-gray-800 whitespace-nowrap">
                    {fmtDate(l.tanggal)}
                  </td>
                  <td className="px-4 py-4">
                    <p className="max-w-xl text-base leading-relaxed text-gray-700">
                      {l.kegiatan}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    {l.dokumenNama ? (
                      <div className="space-y-2">
                        <button
                          onClick={() => laporanHarianApi.openDokumen(l.id)}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-blue-50 px-3 py-2 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors"
                          title="Buka dokumen"
                        >
                          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <span className="max-w-[220px] truncate">{l.dokumenNama}</span>
                        </button>
                        {l.dokumenUkuran && (
                          <p className="text-sm text-gray-500">Ukuran: {fmtSize(l.dokumenUkuran)}</p>
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">Tidak ada dokumen</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    {l.linkGdrive ? (
                      <a
                        href={l.linkGdrive}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-blue-50 px-3 py-2 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors"
                      >
                        <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        Lihat Dokumen
                      </a>
                    ) : (
                      <span className="text-sm text-gray-400">Tidak ada tautan</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      {l.dokumenNama && (
                        <button
                          onClick={() => handleDownloadDokumen(l)}
                          disabled={downloading === l.id}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-40"
                          title="Unduh dokumen"
                        >
                          {downloading === l.id ? (
                            <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                          ) : (
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                          )}
                          Unduh Dokumen
                        </button>
                      )}

                      <button
                        onClick={() => onDelete(l.id)}
                        disabled={deleting === l.id}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg text-sm font-medium text-red-500 hover:text-red-600 transition-colors disabled:opacity-40"
                        title="Hapus laporan"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Hapus Laporan
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tampilan mobile dipecah per kartu agar lebih mudah dipindai */}
      <div className="space-y-4 lg:hidden">
        {laporan.map((l) => (
          <article key={l.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-gray-500">Tanggal</p>
                <p className="mt-1 text-base font-semibold text-gray-800">{fmtDate(l.tanggal)}</p>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-sm font-medium text-gray-500">Kegiatan</p>
              <p className="mt-1 text-base leading-relaxed text-gray-700">{l.kegiatan}</p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Dokumen</p>
                {l.dokumenNama ? (
                  <div className="mt-2 space-y-2">
                    <button
                      onClick={() => laporanHarianApi.openDokumen(l.id)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-blue-50 px-3 py-2 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors"
                    >
                      <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Buka Dokumen
                    </button>
                    <p className="text-sm text-gray-600 break-words">{l.dokumenNama}</p>
                    {l.dokumenUkuran && (
                      <p className="text-sm text-gray-500">Ukuran: {fmtSize(l.dokumenUkuran)}</p>
                    )}
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-gray-400">Tidak ada dokumen</p>
                )}
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Link GDrive</p>
                {l.linkGdrive ? (
                  <a
                    href={l.linkGdrive}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-blue-50 px-3 py-2 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors"
                  >
                    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    Lihat Dokumen
                  </a>
                ) : (
                  <p className="mt-1 text-sm text-gray-400">Tidak ada tautan</p>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              {l.dokumenNama && (
                <button
                  onClick={() => handleDownloadDokumen(l)}
                  disabled={downloading === l.id}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-40"
                >
                  {downloading === l.id ? (
                    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  )}
                  Unduh Dokumen
                </button>
              )}

              <button
                onClick={() => onDelete(l.id)}
                disabled={deleting === l.id}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-red-500 hover:text-red-600 transition-colors disabled:opacity-40"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Hapus Laporan
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="flex justify-end border-t border-gray-100 pt-4">
        <button
          onClick={() => downloadRekap(laporan, judulProposal)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:border-gray-300 hover:bg-gray-50 transition-colors"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Unduh Rekap (.pdf)
        </button>
      </div>
    </section>
  )
}

// ── Kartu Proposal ─────────────────────────────────────────────────────────

function ProposalCard({ proposal, onClick }) {
  return (
    <button
      onClick={() => onClick(proposal)}
      className="group w-full rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm hover:border-gray-300 hover:shadow-md transition-all"
    >
      <article className="space-y-4">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-2">
              <Badge
                label={STATUS_LABEL[proposal.status] || proposal.status}
                className={STATUS_COLOR[proposal.status] || 'bg-gray-100 text-gray-500'}
              />
              <Badge
                label={JENIS_LABEL[proposal.jenis] || proposal.jenis}
                className="bg-gray-100 text-gray-600"
              />
              {proposal.peran && (
                <Badge label={`Peran: ${proposal.peran}`} className="bg-blue-50 text-blue-600" />
              )}
            </div>

            <h3 className="mt-4 text-lg font-semibold text-gray-900 leading-relaxed group-hover:text-gray-700">
              {proposal.judul}
            </h3>
          </div>

          <div className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 group-hover:bg-gray-50 group-hover:text-gray-800 transition-colors">
            Lihat Detail
            <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </header>

        <dl className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-2">
          {proposal.pengusul && (
            <div>
              <dt className="text-sm font-medium text-gray-500">Pengusul</dt>
              <dd className="mt-1 text-base text-gray-700">
                {proposal.pengusul.fullName || proposal.pengusul.name}
              </dd>
            </div>
          )}
          {proposal.periode && (
            <div>
              <dt className="text-sm font-medium text-gray-500">Periode</dt>
              <dd className="mt-1 text-base text-gray-700">
                {proposal.periode.nama} {proposal.periode.tahun}
              </dd>
            </div>
          )}
        </dl>
      </article>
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
    <main className="flex-1 overflow-auto bg-gray-50/40">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <header className="mb-6 space-y-4">
          <button
            onClick={onBack}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
            </svg>
            Kembali ke Daftar Proposal
          </button>

          {/* Ringkasan utama proposal untuk memberi konteks sebelum melihat tabel */}
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-500">Detail Proposal</p>
                <h1 className="mt-2 text-2xl font-semibold text-gray-900 leading-relaxed">
                  {proposal.judul}
                </h1>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge
                    label={STATUS_LABEL[proposal.status] || proposal.status}
                    className={STATUS_COLOR[proposal.status] || 'bg-gray-100 text-gray-500'}
                  />
                  <Badge
                    label={JENIS_LABEL[proposal.jenis] || proposal.jenis}
                    className="bg-gray-100 text-gray-600"
                  />
                  {proposal.peran && (
                    <Badge label={`Peran: ${proposal.peran}`} className="bg-blue-50 text-blue-600" />
                  )}
                </div>
              </div>

              <div className="xl:pl-6">
                <button
                  onClick={() => setShowForm(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gray-900 px-5 py-3 text-base font-medium text-white hover:bg-gray-800 transition-colors"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                  </svg>
                  Input Laporan Harian
                </button>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2 xl:grid-cols-4">
              {proposal.pengusul && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Pengusul</dt>
                  <dd className="mt-1 text-base text-gray-800">
                    {proposal.pengusul.fullName || proposal.pengusul.name}
                  </dd>
                </div>
              )}
              {proposal.periode && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Periode</dt>
                  <dd className="mt-1 text-base text-gray-800">
                    {proposal.periode.nama} {proposal.periode.tahun}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-sm font-medium text-gray-500">Status Proposal</dt>
                <dd className="mt-1 text-base text-gray-800">
                  {STATUS_LABEL[proposal.status] || proposal.status}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Jumlah Laporan</dt>
                <dd className="mt-1 text-base text-gray-800">{laporan.length} entri</dd>
              </div>
            </dl>
          </section>
        </header>

        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <header className="flex flex-col gap-3 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Riwayat Laporan Harian</h2>
              <p className="mt-1 text-sm text-gray-500 leading-relaxed">
                Daftar laporan yang telah diinput untuk proposal ini.
              </p>
            </div>
            <div className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-600">
              Total entri: <span className="font-semibold text-gray-800">{laporan.length}</span>
            </div>
          </header>

          <div className="px-6 py-6">
            {error && (
              <div className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-base text-red-600">
                {error}
              </div>
            )}

            {loading ? (
              <div className="flex min-h-[240px] items-center justify-center">
                <div className="flex items-center gap-3 text-base text-gray-500">
                  <div className="h-6 w-6 rounded-full border-2 border-gray-200 border-t-gray-500 animate-spin" />
                  Memuat riwayat laporan...
                </div>
              </div>
            ) : (
              <TabelLaporan
                laporan={laporan}
                onDelete={handleDelete}
                deleting={deleting}
                judulProposal={proposal.judul}
              />
            )}
          </div>
        </section>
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
    <main className="flex-1 overflow-auto bg-gray-50/40">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <header className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr] xl:items-end">
            <div>
              <p className="text-sm font-medium text-gray-500">Modul Pelaporan</p>
              <h1 className="mt-2 text-2xl font-semibold text-gray-900">Laporan Harian</h1>
              <p className="mt-2 max-w-3xl text-base leading-relaxed text-gray-600">
                Pilih proposal untuk mengisi, meninjau, dan mengelola laporan harian secara terstruktur.
              </p>
            </div>

            <aside className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
              <p className="text-sm font-medium text-gray-500">Ringkasan</p>
              <dl className="mt-3 grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm text-gray-500">Total Proposal</dt>
                  <dd className="mt-1 text-xl font-semibold text-gray-900">{proposals.length}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Hasil Pencarian</dt>
                  <dd className="mt-1 text-xl font-semibold text-gray-900">{filtered.length}</dd>
                </div>
              </dl>
            </aside>
          </div>
        </header>

        <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Cari Proposal
              </label>
              <div className="relative">
                <svg className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Cari judul proposal atau nama pengusul..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 text-base text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
                />
              </div>
            </div>

            <div className="text-sm text-gray-500">
              Gunakan kata kunci yang spesifik agar proposal lebih mudah ditemukan.
            </div>
          </div>
        </section>

        {error && (
          <div className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-base text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 text-base text-gray-500">
              <div className="h-6 w-6 rounded-full border-2 border-gray-200 border-t-gray-500 animate-spin" />
              Memuat daftar proposal...
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <section className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center shadow-sm">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100">
              <svg className="h-7 w-7 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-gray-800">
              {search ? 'Tidak ada proposal ditemukan' : 'Anda belum menjadi anggota proposal'}
            </h2>
            <p className="mt-2 max-w-lg text-base leading-relaxed text-gray-500">
              {search
                ? 'Coba gunakan kata kunci lain yang lebih sesuai dengan judul proposal atau nama pengusul.'
                : 'Daftar proposal akan muncul di halaman ini setelah Anda menerima undangan tim dari dosen.'
              }
            </p>
          </section>
        ) : (
          <section className="space-y-4">
            {filtered.map(p => (
              <ProposalCard key={p.id} proposal={p} onClick={setSelected} />
            ))}
          </section>
        )}
      </div>
    </main>
  )
}