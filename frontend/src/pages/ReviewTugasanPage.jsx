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
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${className}`}>
      {label}
    </span>
  )
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/30 px-4 py-6 sm:px-6">
      <div className="flex min-h-full items-center justify-center">
        <div className={`w-full rounded-2xl border border-gray-200 bg-white shadow-lg ${wide ? 'max-w-5xl' : 'max-w-md'}`}>
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 sm:px-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
              <p className="mt-1 text-sm text-gray-500">Silakan tinjau proposal dan lengkapi penilaian sesuai bidang evaluasi.</p>
            </div>

            <button
              onClick={onClose}
              aria-label="Tutup dialog"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-800"
            >
              Tutup
            </button>
          </div>

          <div className="max-h-[calc(100vh-8rem)] overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

function NilaiInput({ label, value, onChange, disabled }) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        rows={4}
        placeholder={`Uraikan penilaian ${label.toLowerCase()}...`}
        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-base leading-relaxed text-gray-800 focus:outline-none focus:ring-1 focus:ring-gray-300 disabled:bg-gray-50 disabled:text-gray-400 resize-none"
      />
    </div>
  )
}

function NilaiText({ label, nilai }) {
  if (!nilai) return null
  return (
    <div className="space-y-2 rounded-xl border border-gray-200 bg-gray-50 p-4">
      <p className="text-sm font-semibold text-gray-700">{label}</p>
      <p className="text-base leading-relaxed whitespace-pre-wrap text-gray-800">{nilai}</p>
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
      .catch(() => { })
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
        <div className="py-12 text-center">
          <p className="text-base text-gray-500">Memuat data proposal...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Ringkasan proposal */}
          <section className="rounded-2xl border border-gray-200 bg-gray-50 p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 space-y-3">
                <div className="space-y-2">
                  <p className="text-sm font-medium uppercase tracking-wide text-gray-500">Informasi Proposal</p>
                  <h2 className="text-xl font-semibold leading-snug text-gray-900">
                    {detail?.judul || `Proposal #${tugasan.proposalId}`}
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge
                    label={JENIS_LABEL[detail?.jenis] || detail?.jenis || '—'}
                    className="bg-gray-100 text-gray-700"
                  />
                  <Badge
                    label={STATUS_LABEL[detail?.status] || detail?.status || '—'}
                    className={STATUS_COLOR[detail?.status] || 'bg-gray-100 text-gray-500'}
                  />
                  {isDone ? (
                    <Badge label="Review Selesai" className="bg-green-50 text-green-600" />
                  ) : (
                    <Badge label="Masih Dalam Proses" className="bg-yellow-50 text-yellow-700" />
                  )}
                </div>
              </div>

              <aside className="rounded-xl border border-gray-200 bg-white p-4 lg:w-80">
                <p className="text-sm font-semibold text-gray-700">Identitas Pengusul</p>
                <div className="mt-3 space-y-2 text-base text-gray-700">
                  <p>
                    <span className="font-medium text-gray-500">Nama:</span>{' '}
                    <span className="text-gray-800">{detail?.pengusul?.fullName || detail?.pengusul?.name || '—'}</span>
                  </p>
                  <p>
                    <span className="font-medium text-gray-500">ID Proposal:</span>{' '}
                    <span className="text-gray-800">#{tugasan.proposalId}</span>
                  </p>
                </div>
              </aside>
            </div>

            {detail?.abstrak && (
              <div className="mt-5 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
                <p className="mb-2 text-sm font-semibold text-gray-700">Abstrak Singkat</p>
                <p className="text-base leading-relaxed text-gray-700 whitespace-pre-wrap">
                  {detail.abstrak}
                </p>
              </div>
            )}
          </section>

          {isDone ? (
            <section className="space-y-4">
              <header className="flex flex-col gap-2 rounded-2xl border border-green-100 bg-green-50 p-5">
                <div className="flex items-center gap-2">
                  <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <h3 className="text-lg font-semibold text-green-700">Review telah diselesaikan</h3>
                </div>
                <p className="text-base leading-relaxed text-green-700">
                  Seluruh hasil penilaian ditampilkan dalam mode baca agar dokumentasi evaluasi tetap konsisten.
                </p>
              </header>

              {/* Hasil evaluasi */}
              <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <NilaiText label="Relevansi" nilai={r?.nilaiRelevansi} />
                <NilaiText label="Metodologi" nilai={r?.nilaiMetodologi} />
                <NilaiText label="Anggaran" nilai={r?.nilaiAnggaran} />
                <NilaiText label="Luaran" nilai={r?.nilaiLuaran} />
              </section>

              {(r?.rekomendasi || r?.catatan) && (
                <section className="rounded-2xl border border-gray-200 bg-white p-5">
                  <h4 className="text-lg font-semibold text-gray-900">Ringkasan Keputusan</h4>

                  {r?.rekomendasi && (
                    <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-base font-medium text-gray-600">Rekomendasi Reviewer</p>
                      <span className={`text-base font-semibold ${r.rekomendasi === 'disetujui'
                        ? 'text-green-600'
                        : r.rekomendasi === 'ditolak'
                          ? 'text-red-600'
                          : 'text-yellow-700'
                        }`}>
                        {REKOMENDASI_OPTIONS.find(o => o.value === r.rekomendasi)?.label || r.rekomendasi}
                      </span>
                    </div>
                  )}

                  {r?.catatan && (
                    <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
                      <p className="mb-2 text-sm font-semibold text-gray-700">Catatan Reviewer</p>
                      <p className="text-base leading-relaxed whitespace-pre-wrap text-gray-800">{r.catatan}</p>
                    </div>
                  )}
                </section>
              )}
            </section>
          ) : (
            <section className="space-y-6">
              <header className="space-y-2">
                <p className="text-sm font-medium uppercase tracking-wide text-gray-500">Form Evaluasi</p>
                <h3 className="text-xl font-semibold text-gray-900">Isi penilaian setiap aspek proposal</h3>
                <p className="text-base leading-relaxed text-gray-600">
                  Tulis penilaian secara jelas, sistematis, dan mudah dipahami oleh pengusul maupun pengelola.
                </p>
              </header>

              {/* Area input penilaian */}
              <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <article className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
                  <NilaiInput label="Relevansi" value={form.nilaiRelevansi} onChange={set('nilaiRelevansi')} />
                </article>

                <article className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
                  <NilaiInput label="Metodologi" value={form.nilaiMetodologi} onChange={set('nilaiMetodologi')} />
                </article>

                <article className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
                  <NilaiInput label="Anggaran" value={form.nilaiAnggaran} onChange={set('nilaiAnggaran')} />
                </article>

                <article className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
                  <NilaiInput label="Luaran" value={form.nilaiLuaran} onChange={set('nilaiLuaran')} />
                </article>
              </section>

              <section className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
                <article className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Rekomendasi</label>
                    <select
                      value={form.rekomendasi}
                      onChange={e => set('rekomendasi')(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-800 focus:outline-none focus:ring-1 focus:ring-gray-300"
                    >
                      <option value="">-- Pilih Rekomendasi --</option>
                      {REKOMENDASI_OPTIONS.map(o => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                    <p className="text-sm leading-relaxed text-gray-500">
                      Pilih hasil akhir yang paling sesuai dengan keseluruhan penilaian.
                    </p>
                  </div>
                </article>

                <article className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Catatan</label>
                    <textarea
                      value={form.catatan}
                      onChange={e => set('catatan')(e.target.value)}
                      rows={5}
                      placeholder="Catatan untuk pengusul (opsional)..."
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-base leading-relaxed text-gray-800 focus:outline-none focus:ring-1 focus:ring-gray-300 resize-none"
                    />
                    <p className="text-sm leading-relaxed text-gray-500">
                      Gunakan catatan untuk penjelasan tambahan, arahan revisi, atau penekanan evaluasi.
                    </p>
                  </div>
                </article>
              </section>

              {msg.text && (
                <div className={`rounded-xl border px-4 py-3 text-base ${msg.ok
                  ? 'border-green-100 bg-green-50 text-green-700'
                  : 'border-red-100 bg-red-50 text-red-700'
                  }`}>
                  {msg.text}
                </div>
              )}

              {/* Area aksi dibuat eksplisit dan mudah dipindai */}
              <footer className="rounded-2xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-1">
                    <p className="text-base font-semibold text-gray-800">Tindakan Review</p>
                    <p className="text-sm leading-relaxed text-gray-500">
                      Simpan draft untuk melanjutkan nanti, atau selesaikan review jika penilaian sudah final.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50"
                    >
                      {saving ? 'Menyimpan...' : 'Simpan Draft Penilaian'}
                    </button>

                    <button
                      onClick={handleFinalize}
                      disabled={finalizing || saving}
                      className="inline-flex min-h-11 items-center justify-center rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-gray-700 disabled:opacity-50"
                    >
                      {finalizing ? 'Memproses...' : 'Selesaikan Review'}
                    </button>
                  </div>
                </div>
              </footer>
            </section>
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
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-colors hover:border-gray-300">
      <div className="flex h-full">
        <div className={`w-1.5 shrink-0 ${isDone ? 'bg-green-400' : hasDraft ? 'bg-yellow-400' : 'bg-gray-200'}`} />

        <div className="flex-1 p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0 flex-1 space-y-4">
              <header className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {isDone ? (
                    <Badge label="Selesai" className="bg-green-50 text-green-600" />
                  ) : hasDraft ? (
                    <Badge label="Draft Tersimpan" className="bg-yellow-50 text-yellow-700" />
                  ) : (
                    <Badge label="Belum Direview" className="bg-gray-100 text-gray-600" />
                  )}

                  <Badge
                    label={JENIS_LABEL[t.proposal.jenis] || t.proposal.jenis}
                    className="bg-gray-100 text-gray-700"
                  />

                  <Badge
                    label={STATUS_LABEL[t.proposal.status] || t.proposal.status}
                    className={STATUS_COLOR[t.proposal.status] || 'bg-gray-100 text-gray-500'}
                  />
                </div>

                <div className="space-y-2">
                  <h2 className="text-lg font-semibold leading-relaxed text-gray-900">
                    {t.proposal.judul}
                  </h2>
                  <p className="text-base text-gray-600">
                    Proposal ini ditugaskan kepada Anda untuk ditelaah dan diberikan rekomendasi review.
                  </p>
                </div>
              </header>

              <section className="grid grid-cols-1 gap-3 text-base text-gray-700 sm:grid-cols-2">
                <div className="rounded-xl bg-gray-50 p-3">
                  <p className="text-sm font-medium text-gray-500">Pengusul</p>
                  <p className="mt-1 font-medium text-gray-800">
                    {t.proposal.pengusul?.fullName || t.proposal.pengusul?.name || '—'}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 p-3">
                  <p className="text-sm font-medium text-gray-500">Tanggal Penugasan</p>
                  <p className="mt-1 font-medium text-gray-800">
                    {new Date(t.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              </section>

              {isDone && r?.rekomendasi && (
                <div className="rounded-xl border border-gray-200 bg-white p-3">
                  <p className="text-sm font-medium text-gray-500">Rekomendasi Akhir</p>
                  <p className={`mt-1 text-base font-semibold ${r.rekomendasi === 'disetujui'
                    ? 'text-green-600'
                    : r.rekomendasi === 'ditolak'
                      ? 'text-red-600'
                      : 'text-yellow-700'
                    }`}>
                    {REKOMENDASI_OPTIONS.find(o => o.value === r.rekomendasi)?.label || r.rekomendasi}
                  </p>
                </div>
              )}
            </div>

            <aside className="lg:w-56">
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                <p className="text-sm font-semibold text-gray-700">Aksi Review</p>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                  Buka detail untuk melihat dokumen penilaian dan melanjutkan proses review.
                </p>

                <button
                  onClick={() => onBuka(t)}
                  className={`mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${isDone
                    ? 'border border-gray-200 text-gray-700 hover:bg-gray-100'
                    : 'bg-gray-900 text-white hover:bg-gray-700'
                    }`}
                >
                  {isDone ? 'Lihat Hasil Review' : hasDraft ? 'Lanjutkan Review' : 'Mulai Review'}
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </article>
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
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Header halaman */}
        <header className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="max-w-3xl space-y-3">
            <p className="text-sm font-medium uppercase tracking-wide text-gray-500">Dashboard Reviewer</p>
            <h1 className="text-2xl font-semibold text-gray-900">Penugasan Review Proposal</h1>
            <p className="text-base leading-relaxed text-gray-600">
              Halaman ini menampilkan seluruh proposal yang ditugaskan kepada Anda untuk ditinjau, dinilai, dan diselesaikan proses review-nya.
            </p>
          </div>
        </header>

        {/* Ringkasan */}
        {!loading && tugasan.length > 0 && (
          <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-gray-500">Total Penugasan</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{total}</p>
              <p className="mt-2 text-base text-gray-600">Jumlah seluruh proposal yang tercatat pada halaman ini.</p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-gray-500">Belum Selesai</p>
              <p className="mt-2 text-3xl font-bold text-yellow-600">{belum}</p>
              <p className="mt-2 text-base text-gray-600">Proposal yang masih membutuhkan tindak lanjut review.</p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:col-span-2 xl:col-span-1">
              <p className="text-sm font-medium text-gray-500">Selesai Direview</p>
              <p className="mt-2 text-3xl font-bold text-green-600">{selesai}</p>
              <p className="mt-2 text-base text-gray-600">Proposal yang penilaiannya sudah difinalisasi.</p>
            </article>
          </section>
        )}

        {/* Daftar penugasan */}
        <section className="mt-6 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Daftar Penugasan</h2>
              <p className="mt-1 text-base text-gray-600">
                Pilih salah satu proposal untuk melihat detail dan melanjutkan penilaian.
              </p>
            </div>

            {!loading && tugasan.length > 0 && (
              <p className="text-sm text-gray-500">
                Halaman {page} dari {totalPages || 1}
              </p>
            )}
          </div>

          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm animate-pulse">
                  <div className="mb-4 h-4 w-40 rounded bg-gray-100" />
                  <div className="mb-3 h-6 w-3/4 rounded bg-gray-100" />
                  <div className="mb-2 h-4 w-1/2 rounded bg-gray-100" />
                  <div className="h-4 w-2/3 rounded bg-gray-100" />
                </div>
              ))}
            </div>
          ) : tugasan.length === 0 ? (
            <section className="rounded-2xl border border-gray-200 bg-white px-6 py-14 text-center shadow-sm">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100">
                <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>

              <h2 className="mt-5 text-xl font-semibold text-gray-800">Belum ada penugasan review</h2>
              <p className="mx-auto mt-2 max-w-2xl text-base leading-relaxed text-gray-500">
                Anda akan menerima informasi pada halaman ini saat Ketua PRPM memberikan tugas review proposal kepada Anda.
              </p>
            </section>
          ) : (
            <div className="space-y-4">
              {tugasan.map(t => (
                <TugasanCard key={t.id} tugasan={t} onBuka={setSelectedTugasan} />
              ))}
            </div>
          )}
        </section>

        {/* Pagination */}
        {totalPages > 1 && (
          <nav className="mt-8 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm" aria-label="Navigasi halaman penugasan">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-base text-gray-600">
                Menampilkan halaman <span className="font-semibold text-gray-900">{page}</span> dari <span className="font-semibold text-gray-900">{totalPages}</span>.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-40"
                >
                  Halaman Sebelumnya
                </button>

                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-40"
                >
                  Halaman Selanjutnya
                </button>
              </div>
            </div>
          </nav>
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