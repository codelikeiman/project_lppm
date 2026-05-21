import { useEffect, useState, useCallback } from 'react'
import { reviewerApi } from '../api/reviewer'
import { proposalApi } from '../api/proposal'

// ── Konstanta ─────────────────────────────────────────────────────────────────

const JENIS_LABEL = { penelitian: 'Penelitian', pengabdian: 'Pengabdian' }

const STATUS_LABEL = {
  draft: 'Draft', diajukan: 'Diajukan', review: 'Review',
  revisi: 'Revisi', disetujui: 'Disetujui', ditolak: 'Ditolak',
}

const STATUS_COLOR = {
  draft: 'bg-gray-100 text-gray-500',
  diajukan: 'bg-blue-50 text-blue-600',
  review: 'bg-purple-50 text-purple-600',
  revisi: 'bg-yellow-50 text-yellow-700',
  disetujui: 'bg-green-50 text-green-600',
  ditolak: 'bg-red-50 text-red-600',
}

const REKOMENDASI_OPTIONS = [
  { value: 'disetujui', label: 'Disetujui' },
  { value: 'revisi', label: 'Perlu Revisi' },
  { value: 'ditolak', label: 'Ditolak' },
]

// ── Komponen kecil ────────────────────────────────────────────────────────────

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
      <div className={`bg-white rounded-xl border border-gray-200 w-full shadow-lg flex flex-col max-h-[90vh] ${wide ? 'max-w-2xl' : 'max-w-md'}`}>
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

function NilaiInput({ label, value, onChange, disabled }) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-1">{label}</label>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        rows={3}
        placeholder={`Uraikan penilaian ${label.toLowerCase()}...`}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 disabled:bg-gray-50 disabled:text-gray-400 resize-none"
      />
    </div>
  )
}

function NilaiText({ label, nilai }) {
  if (!nilai) return null
  return (
    <div className="mb-3">
      <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
      <p className="text-xs text-gray-700 bg-gray-50 rounded p-2 leading-relaxed whitespace-pre-wrap">{nilai}</p>
    </div>
  )
}

// ── Modal Review ──────────────────────────────────────────────────────────────

function ReviewModal({ tugasan, onClose, onUpdated }) {
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [finalizing, setFinalizing] = useState(false)
  const [msg, setMsg] = useState({ text: '', ok: false })

  const r = tugasan.myReview
  const isDone = r?.isDone === true

  const [form, setForm] = useState({
    nilaiRelevansi: r?.nilaiRelevansi ?? '',
    nilaiMetodologi: r?.nilaiMetodologi ?? '',
    nilaiAnggaran: r?.nilaiAnggaran ?? '',
    nilaiLuaran: r?.nilaiLuaran ?? '',
    catatan: r?.catatan ?? '',
    rekomendasi: r?.rekomendasi ?? '',
  })

  useEffect(() => {
    proposalApi.getById(tugasan.proposalId)
      .then(res => setDetail(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [tugasan.proposalId])

  const set = (key) => (val) => setForm(f => ({ ...f, [key]: val }))

  const handleSave = async () => {
    setSaving(true)
    setMsg({ text: '', ok: false })
    try {
      const payload = {
        ...(form.nilaiRelevansi?.trim() && { nilaiRelevansi: form.nilaiRelevansi.trim() }),
        ...(form.nilaiMetodologi?.trim() && { nilaiMetodologi: form.nilaiMetodologi.trim() }),
        ...(form.nilaiAnggaran?.trim() && { nilaiAnggaran: form.nilaiAnggaran.trim() }),
        ...(form.nilaiLuaran?.trim() && { nilaiLuaran: form.nilaiLuaran.trim() }),
        ...(form.catatan && { catatan: form.catatan }),
        ...(form.rekomendasi && { rekomendasi: form.rekomendasi }),
      }
      await reviewerApi.submitReview(tugasan.proposalId, payload)
      setMsg({ text: 'Penilaian disimpan.', ok: true })
      onUpdated()
    } catch (e) {
      setMsg({ text: e.response?.data?.message || 'Gagal menyimpan.', ok: false })
    } finally {
      setSaving(false)
    }
  }

  const handleFinalize = async () => {
    if (!confirm('Tandai review ini sebagai selesai? Tindakan ini tidak dapat dibatalkan.')) return
    setFinalizing(true)
    setMsg({ text: '', ok: false })
    try {
      // Auto-simpan dulu sebelum finalize agar record pasti ada di DB
      const payload = {
        ...(form.nilaiRelevansi?.trim() && { nilaiRelevansi: form.nilaiRelevansi.trim() }),
        ...(form.nilaiMetodologi?.trim() && { nilaiMetodologi: form.nilaiMetodologi.trim() }),
        ...(form.nilaiAnggaran?.trim() && { nilaiAnggaran: form.nilaiAnggaran.trim() }),
        ...(form.nilaiLuaran?.trim() && { nilaiLuaran: form.nilaiLuaran.trim() }),
        ...(form.catatan && { catatan: form.catatan }),
        ...(form.rekomendasi && { rekomendasi: form.rekomendasi }),
      }
      await reviewerApi.submitReview(tugasan.proposalId, payload)
      await reviewerApi.finalizeReview(tugasan.proposalId)
      setMsg({ text: 'Review telah diselesaikan.', ok: true })
      onUpdated()
      setTimeout(onClose, 1200)
    } catch (e) {
      setMsg({ text: e.response?.data?.message || 'Gagal finalisasi.', ok: false })
    } finally {
      setFinalizing(false)
    }
  }

  return (
    <Modal title="Form Penilaian Proposal" onClose={onClose} wide>
      {loading ? (
        <p className="text-sm text-gray-400 text-center py-6">Memuat...</p>
      ) : (
        <div className="space-y-5">
          {/* Info proposal */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-1">
            <p className="text-sm font-semibold text-gray-900 leading-snug">
              {detail?.judul || `Proposal #${tugasan.proposalId}`}
            </p>
            <div className="flex items-center gap-2 flex-wrap mt-1">
              <Badge label={JENIS_LABEL[detail?.jenis] || detail?.jenis || '—'} className="bg-gray-100 text-gray-600" />
              <Badge
                label={STATUS_LABEL[detail?.status] || detail?.status || '—'}
                className={STATUS_COLOR[detail?.status] || 'bg-gray-100 text-gray-500'}
              />
            </div>
            {detail?.pengusul && (
              <p className="text-xs text-gray-400 mt-1">
                Pengusul: <span className="font-medium text-gray-600">{detail.pengusul.fullName || detail.pengusul.name}</span>
              </p>
            )}
            {detail?.abstrak && (
              <p className="text-xs text-gray-500 mt-2 line-clamp-3 leading-relaxed">{detail.abstrak}</p>
            )}
          </div>

          {isDone ? (
            /* Read-only mode jika sudah selesai */
            <div className="space-y-3">
              <p className="text-xs font-semibold text-green-600 uppercase tracking-wider flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Review Telah Diselesaikan
              </p>
              <NilaiText label="Relevansi" nilai={r?.nilaiRelevansi} />
              <NilaiText label="Metodologi" nilai={r?.nilaiMetodologi} />
              <NilaiText label="Anggaran" nilai={r?.nilaiAnggaran} />
              <NilaiText label="Luaran" nilai={r?.nilaiLuaran} />
              {r?.rekomendasi && (
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Rekomendasi</span>
                  <span className={`font-medium ${r.rekomendasi === 'disetujui' ? 'text-green-600' : r.rekomendasi === 'ditolak' ? 'text-red-600' : 'text-yellow-600'}`}>
                    {REKOMENDASI_OPTIONS.find(o => o.value === r.rekomendasi)?.label || r.rekomendasi}
                  </span>
                </div>
              )}
              {r?.catatan && (
                <div className="text-xs text-gray-500 bg-gray-50 rounded p-3 leading-relaxed">{r.catatan}</div>
              )}
            </div>
          ) : (
            /* Form input nilai */
            <div className="space-y-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Penilaian</p>
              <div className="grid grid-cols-1 gap-3">
                <NilaiInput label="Relevansi" value={form.nilaiRelevansi} onChange={set('nilaiRelevansi')} />
                <NilaiInput label="Metodologi" value={form.nilaiMetodologi} onChange={set('nilaiMetodologi')} />
                <NilaiInput label="Anggaran" value={form.nilaiAnggaran} onChange={set('nilaiAnggaran')} />
                <NilaiInput label="Luaran" value={form.nilaiLuaran} onChange={set('nilaiLuaran')} />
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">Rekomendasi</label>
                <select
                  value={form.rekomendasi}
                  onChange={e => set('rekomendasi')(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 bg-white"
                >
                  <option value="">-- Pilih Rekomendasi --</option>
                  {REKOMENDASI_OPTIONS.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">Catatan</label>
                <textarea
                  value={form.catatan}
                  onChange={e => set('catatan')(e.target.value)}
                  rows={3}
                  placeholder="Catatan untuk pengusul (opsional)..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 resize-none"
                />
              </div>

              {msg.text && (
                <p className={`text-xs ${msg.ok ? 'text-green-600' : 'text-red-600'}`}>{msg.text}</p>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="text-xs px-4 py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Draft'}
                </button>
                <button
                  onClick={handleFinalize}
                  disabled={finalizing || saving}
                  className="text-xs px-4 py-1.5 rounded-lg bg-gray-900 text-white hover:bg-gray-700 transition-colors font-medium disabled:opacity-50"
                >
                  {finalizing ? 'Memproses...' : 'Selesaikan Review'}
                </button>
              </div>
              <p className="text-xs text-gray-400">Simpan draft untuk menyimpan sementara. Klik "Selesaikan Review" jika sudah yakin — tidak dapat diubah.</p>
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}

// ── Kartu Tugasan ─────────────────────────────────────────────────────────────

function TugasanCard({ tugasan: t, onBuka }) {
  const r = t.myReview
  const isDone = r?.isDone === true
  const hasDraft = r && !isDone

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 transition-colors">
      <div className="flex">
        <div className={`w-1 shrink-0 ${isDone ? 'bg-green-400' : hasDraft ? 'bg-yellow-400' : 'bg-gray-200'}`} />
        <div className="flex-1 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                {isDone ? (
                  <Badge label="Selesai" className="bg-green-50 text-green-600" />
                ) : hasDraft ? (
                  <Badge label="Draft Tersimpan" className="bg-yellow-50 text-yellow-700" />
                ) : (
                  <Badge label="Belum Direview" className="bg-gray-100 text-gray-500" />
                )}
                <Badge label={JENIS_LABEL[t.proposal.jenis] || t.proposal.jenis} className="bg-gray-100 text-gray-500" />
                <Badge
                  label={STATUS_LABEL[t.proposal.status] || t.proposal.status}
                  className={STATUS_COLOR[t.proposal.status] || 'bg-gray-100 text-gray-500'}
                />
              </div>

              <p className="text-sm font-semibold text-gray-900 leading-snug">{t.proposal.judul}</p>

              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>Pengusul: <span className="font-medium text-gray-600">{t.proposal.pengusul?.fullName || t.proposal.pengusul?.name || '—'}</span></span>
              </div>

              {isDone && r?.rekomendasi && (
                <p className="text-xs text-gray-500">
                  Rekomendasi: <span className={`font-semibold ${r.rekomendasi === 'disetujui' ? 'text-green-600' : r.rekomendasi === 'ditolak' ? 'text-red-600' : 'text-yellow-600'}`}>
                    {REKOMENDASI_OPTIONS.find(o => o.value === r.rekomendasi)?.label || r.rekomendasi}
                  </span>
                </p>
              )}

              <p className="text-xs text-gray-400">
                Ditugaskan {new Date(t.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
              </p>
            </div>

            <button
              onClick={() => onBuka(t)}
              className={`shrink-0 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                isDone
                  ? 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                  : 'bg-gray-900 text-white hover:bg-gray-700'
              }`}
            >
              {isDone ? 'Lihat' : hasDraft ? 'Lanjutkan' : 'Mulai Review'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Halaman Utama ─────────────────────────────────────────────────────────────

export default function ReviewTugasanPage() {
  const [tugasan, setTugasan] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [selectedTugasan, setSelectedTugasan] = useState(null)
  const limit = 10

  const fetchTugasan = useCallback(async () => {
    setLoading(true)
    try {
      const res = await reviewerApi.getMyTugasan({ page, limit })
      setTugasan(res.data.data || [])
      setTotal(res.data.meta?.total || 0)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => { fetchTugasan() }, [fetchTugasan])

  const totalPages = Math.ceil(total / limit)
  const selesai = tugasan.filter(t => t.myReview?.isDone).length
  const belum = tugasan.filter(t => !t.myReview?.isDone).length

  return (
    <main className="flex-1 overflow-auto bg-gray-50">
      <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-gray-900">Penugasan Review</h1>
          <p className="text-sm text-gray-400 mt-0.5">Daftar proposal yang ditugaskan kepada Anda untuk direview.</p>
        </div>

        {/* Stats kecil */}
        {!loading && tugasan.length > 0 && (
          <div className="flex gap-3 mb-5">
            <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-center min-w-[80px]">
              <p className="text-xl font-bold text-gray-900">{total}</p>
              <p className="text-xs text-gray-400 mt-0.5">Total</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-center min-w-[80px]">
              <p className="text-xl font-bold text-yellow-600">{belum}</p>
              <p className="text-xs text-gray-400 mt-0.5">Belum selesai</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-center min-w-[80px]">
              <p className="text-xl font-bold text-green-600">{selesai}</p>
              <p className="text-xs text-gray-400 mt-0.5">Selesai</p>
            </div>
          </div>
        )}

        {/* List */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white border border-gray-100 rounded-xl p-4 animate-pulse">
                <div className="h-3 bg-gray-100 rounded w-1/4 mb-3" />
                <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : tugasan.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-600">Belum ada penugasan</p>
            <p className="text-xs text-gray-400 mt-1">Anda akan menerima notifikasi saat Ketua PRPM menugaskan Anda untuk mereview suatu proposal.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tugasan.map(t => (
              <TugasanCard key={t.id} tugasan={t} onBuka={setSelectedTugasan} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors"
            >
              ← Sebelumnya
            </button>
            <span className="text-xs text-gray-400">{page} / {totalPages}</span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors"
            >
              Selanjutnya →
            </button>
          </div>
        )}
      </div>

      {/* Modal review */}
      {selectedTugasan && (
        <ReviewModal
          tugasan={selectedTugasan}
          onClose={() => setSelectedTugasan(null)}
          onUpdated={fetchTugasan}
        />
      )}
    </main>
  )
}
