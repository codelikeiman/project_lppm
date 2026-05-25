import { useEffect, useState, useCallback } from 'react'
import { proposalApi } from '../api/proposal'
import { usersApi } from '../api/users'
import useAuthStore from '../store/authStore'

const openDokumenWithAuth = async (proposalId) => {
  const token = localStorage.getItem('accessToken')
  const base = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1'

  const res = await fetch(`${base}/proposals/${proposalId}/dokumen-utama`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!res.ok) {
    alert('Gagal membuka dokumen')
    return
  }

  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank')
}

// ── Konstanta ─────────────────────────────────────────────────────────────────
const JENIS_LABEL = {
  penelitian: 'Penelitian',
  pengabdian: 'Pengabdian',
}

const STATUS_LABEL = {
  draft: 'Draft',
  diajukan: 'Diajukan',
  review: 'Review',
  revisi: 'Revisi',
  disetujui: 'Disetujui',
  ditolak: 'Ditolak',
}

const STATUS_COLOR = {
  draft: 'bg-gray-100 text-gray-500',
  diajukan: 'bg-blue-50 text-blue-600',
  review: 'bg-purple-50 text-purple-600',
  revisi: 'bg-yellow-50 text-yellow-700',
  disetujui: 'bg-green-50 text-green-600',
  ditolak: 'bg-red-50 text-red-600',
}

const REKOMENDASI_COLOR = {
  disetujui: 'text-green-600',
  ditolak: 'text-red-600',
  revisi: 'text-yellow-600',
}

// ── Komponen Kecil ────────────────────────────────────────────────────────────
function Badge({ label, className }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${className}`}
    >
      {label}
    </span>
  )
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/40 px-4 py-6 sm:px-6 sm:py-10">
      <div
        className={`w-full rounded-2xl bg-white shadow-xl ${
          wide ? 'max-w-6xl' : 'max-w-3xl'
        }`}
      >
        <header className="sticky top-0 z-10 flex items-center justify-between gap-4 rounded-t-2xl border-b border-slate-200 bg-white px-6 py-5 sm:px-8">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
              {title}
            </h2>
            <p className="mt-1 text-base text-slate-600">
              Tinjau informasi dan lakukan tindakan yang diperlukan.
            </p>
          </div>

          <button
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50"
          >
            Tutup
          </button>
        </header>

        <div className="px-6 py-6 sm:px-8 sm:py-8">{children}</div>
      </div>
    </div>
  )
}

export default function ProposalPage() {
  const { user } = useAuthStore()

  const [proposals, setProposals] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [jenis, setJenis] = useState('')
  const [loading, setLoading] = useState(false)

  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [showDetail, setShowDetail] = useState(false)

  const [showStatusModal, setShowStatusModal] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [catatanRevisi, setCatatanRevisi] = useState('')
  const [selectedReviewers, setSelectedReviewers] = useState([])
  const [reviewerList, setReviewerList] = useState([])
  const [savingStatus, setSavingStatus] = useState(false)

  const totalPages = Math.max(1, Math.ceil(total / limit))

  const fetchProposalList = useCallback(async () => {
    try {
      setLoading(true)
      const res = await proposalApi.getAll({
        page,
        limit,
        search,
        status,
        jenis,
      })

      const payload = res?.data || {}
      setProposals(payload?.data || [])
      setTotal(payload?.total || 0)
    } catch (error) {
      console.error(error)
      setProposals([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [page, limit, search, status, jenis])

  const fetchDetail = useCallback(async (id) => {
    try {
      setDetailLoading(true)
      const res = await proposalApi.getById(id)
      setDetail(res?.data?.data || null)
    } catch (error) {
      console.error(error)
      setDetail(null)
    } finally {
      setDetailLoading(false)
    }
  }, [])

  const fetchReviewer = useCallback(async () => {
    try {
      const res = await usersApi.getAll({
        role: 'reviewer',
        page: 1,
        limit: 100,
      })
      setReviewerList(res?.data?.data || [])
    } catch (error) {
      console.error(error)
      setReviewerList([])
    }
  }, [])

  useEffect(() => {
    fetchProposalList()
  }, [fetchProposalList])

  useEffect(() => {
    if (showStatusModal && newStatus === 'revisi') {
      fetchReviewer()
    }
  }, [showStatusModal, newStatus, fetchReviewer])

  const handleOpenDetail = async (item) => {
    setSelected(item)
    setShowDetail(true)
    await fetchDetail(item.id)
  }

  const handleCloseDetail = () => {
    setShowDetail(false)
    setSelected(null)
    setDetail(null)
  }

  const handleOpenStatusModal = async (item) => {
    setSelected(item)
    setShowStatusModal(true)
    setNewStatus(item?.status || '')
    setCatatanRevisi(item?.catatanRevisi || '')
    setSelectedReviewers([])
    await fetchDetail(item.id)
  }

  const handleCloseStatusModal = () => {
    setShowStatusModal(false)
    setSelected(null)
    setDetail(null)
    setNewStatus('')
    setCatatanRevisi('')
    setSelectedReviewers([])
  }

  const handleToggleReviewer = (reviewerId) => {
    setSelectedReviewers((prev) =>
      prev.includes(reviewerId)
        ? prev.filter((id) => id !== reviewerId)
        : [...prev, reviewerId]
    )
  }

  const handleSubmitStatus = async (e) => {
    e.preventDefault()
    if (!selected?.id) return

    try {
      setSavingStatus(true)

      await proposalApi.updateStatus(selected.id, {
        status: newStatus,
        catatanRevisi,
        reviewerIds: selectedReviewers,
      })

      await fetchProposalList()
      await fetchDetail(selected.id)
      handleCloseStatusModal()
    } catch (error) {
      console.error(error)
      alert('Gagal memperbarui status proposal')
    } finally {
      setSavingStatus(false)
    }
  }

  const handleSearchSubmit = async (e) => {
    e.preventDefault()
    setPage(1)
    await fetchProposalList()
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Header halaman */}
        <header className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-6 px-6 py-6 sm:px-8 sm:py-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <Badge
                  label="Manajemen Proposal"
                  className="bg-slate-100 text-slate-700"
                />
                {user?.role && (
                  <Badge
                    label={`Peran: ${user.role}`}
                    className="bg-blue-50 text-blue-600"
                  />
                )}
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl font-semibold leading-tight text-slate-900 sm:text-3xl">
                  Monitoring Proposal Kewirausahaan
                </h1>
                <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
                  Kelola proposal penelitian dan pengabdian secara terstruktur,
                  pantau status evaluasi, serta tinjau progres dokumen, reviewer,
                  dan laporan dalam satu halaman kerja.
                </p>
              </div>
            </div>

            <aside className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3 lg:max-w-xl">
              <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-500">Total Proposal</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">
                  {total}
                </p>
              </article>

              <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-500">
                  Halaman Aktif
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">
                  {page}
                </p>
              </article>

              <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-500">
                  Total Halaman
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">
                  {totalPages}
                </p>
              </article>
            </aside>
          </div>
        </header>

        {/* Panel filter */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-5 sm:px-8">
            <h2 className="text-xl font-semibold text-slate-900">
              Pencarian dan Filter
            </h2>
            <p className="mt-1 text-base text-slate-600">
              Gunakan kata kunci dan filter status untuk menemukan proposal
              dengan cepat.
            </p>
          </div>

          <div className="px-6 py-6 sm:px-8">
            <form onSubmit={handleSearchSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <label
                    htmlFor="search"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Kata Kunci Proposal
                  </label>
                  <input
                    id="search"
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari judul proposal, ketua, atau email"
                    className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                  />
                </div>

                <div className="lg:col-span-3">
                  <label
                    htmlFor="status"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Status Proposal
                  </label>
                  <select
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 focus:border-slate-400 focus:outline-none"
                  >
                    <option value="">Semua status</option>
                    {Object.entries(STATUS_LABEL).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <label
                    htmlFor="jenis"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Jenis Proposal
                  </label>
                  <select
                    id="jenis"
                    value={jenis}
                    onChange={(e) => setJenis(e.target.value)}
                    className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 focus:border-slate-400 focus:outline-none"
                  >
                    <option value="">Semua jenis</option>
                    {Object.entries(JENIS_LABEL).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end lg:col-span-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-slate-900 px-5 text-base font-medium text-white transition-colors duration-200 hover:bg-slate-800"
                  >
                    Cari Proposal
                  </button>
                </div>
              </div>
            </form>
          </div>
        </section>

        {/* Ringkasan hasil */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 px-6 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Daftar Proposal
              </h2>
              <p className="mt-1 text-base text-slate-600">
                {total} proposal ditemukan.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-base text-slate-600">
              <span className="rounded-full bg-slate-100 px-4 py-2">
                Halaman {page} dari {totalPages}
              </span>
              <span className="rounded-full bg-slate-100 px-4 py-2">
                {total} total data
              </span>
            </div>
          </div>
        </section>

        {/* Tabel data utama */}
        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="px-6 py-12 text-center text-base text-slate-600 sm:px-8">
              Memuat data...
            </div>
          ) : proposals.length === 0 ? (
            <div className="px-6 py-12 text-center sm:px-8">
              <h3 className="text-xl font-semibold text-slate-900">
                Tidak ada proposal ditemukan
              </h3>
              <p className="mt-2 text-base leading-relaxed text-slate-600">
                Coba ubah kata kunci pencarian atau filter status untuk melihat
                data lain.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 sm:px-8">
                        Judul Proposal
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Ketua
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Jenis
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Anggaran
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Anggota
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 sm:px-8">
                        Tindakan
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200">
                    {proposals.map((p) => (
                      <tr
                        key={p.id}
                        className="align-top transition-colors duration-200 hover:bg-slate-50"
                      >
                        <td className="px-6 py-5 sm:px-8">
                          <div className="space-y-1">
                            <p className="text-base font-semibold leading-relaxed text-slate-900">
                              {p.judul}
                            </p>
                            <p className="text-sm text-slate-500">
                              ID Proposal #{p.id}
                            </p>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <div className="space-y-1">
                            <p className="text-base font-medium text-slate-900">
                              {p.pengusul?.fullName || p.pengusul?.name || '—'}
                            </p>
                            <p className="text-sm text-slate-500">
                              {p.pengusul?.email || '—'}
                            </p>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <Badge
                            label={JENIS_LABEL[p.jenis] || p.jenis || '—'}
                            className="bg-slate-100 text-slate-700"
                          />
                        </td>

                        <td className="px-6 py-5">
                          <p className="text-base font-medium text-slate-900">
                            {p.anggaran
                              ? `Rp ${Number(p.anggaran).toLocaleString('id-ID')}`
                              : '—'}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <Badge
                            label={STATUS_LABEL[p.status] || p.status || '—'}
                            className={STATUS_COLOR[p.status] || 'bg-slate-100 text-slate-700'}
                          />
                        </td>

                        <td className="px-6 py-5">
                          <p className="text-base text-slate-900">
                            {p.anggota?.length ?? 0} orang
                          </p>
                        </td>

                        <td className="px-6 py-5 sm:px-8">
                          <div className="flex min-w-[240px] flex-col gap-2">
                            <button
                              onClick={() => handleOpenDetail(p)}
                              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50"
                            >
                              Lihat Detail Proposal
                            </button>

                            <button
                              onClick={() => handleOpenStatusModal(p)}
                              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-colors duration-200 hover:bg-slate-800"
                            >
                              Ubah Status Proposal
                            </button>

                            <button
                              onClick={() => openDokumenWithAuth(p.id)}
                              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50"
                            >
                              Lihat Dokumen Utama
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Navigasi halaman */}
              <footer className="flex flex-col gap-4 border-t border-slate-200 px-6 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
                <p className="text-base text-slate-600">
                  Halaman {page} dari {totalPages} — {total} total
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    disabled={page <= 1}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Halaman Sebelumnya
                  </button>

                  <button
                    onClick={() =>
                      setPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    disabled={page >= totalPages}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-colors duration-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Halaman Berikutnya
                  </button>
                </div>
              </footer>
            </>
          )}
        </section>
      </div>

      {/* Modal detail proposal */}
      {showDetail && (
        <Modal
          title={
            selected?.judul
              ? `Detail Proposal: ${selected.judul}`
              : 'Detail Proposal'
          }
          onClose={handleCloseDetail}
          wide
        >
          {detailLoading ? (
            <div className="py-10 text-center text-base text-slate-600">
              Memuat detail...
            </div>
          ) : !detail ? (
            <div className="py-10 text-center text-base text-slate-600">
              Gagal memuat data.
            </div>
          ) : (
            <div className="space-y-8">
              {/* Ringkasan utama */}
              <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <article className="rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:col-span-2">
                  <header className="mb-4">
                    <h3 className="text-xl font-semibold text-slate-900">
                      Informasi Utama Proposal
                    </h3>
                    <p className="mt-1 text-base text-slate-600">
                      Data inti proposal untuk peninjauan akademik.
                    </p>
                  </header>

                  <div className="space-y-4 text-base leading-relaxed text-slate-700">
                    <div>
                      <p className="text-sm font-medium text-slate-500">Judul</p>
                      <p className="mt-1 text-base font-medium text-slate-900">
                        {detail.judul || '—'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          Jenis Proposal
                        </p>
                        <div className="mt-2">
                          <Badge
                            label={
                              JENIS_LABEL[detail.jenis] || detail.jenis || '—'
                            }
                            className="bg-slate-100 text-slate-700"
                          />
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          Status Proposal
                        </p>
                        <div className="mt-2">
                          <Badge
                            label={
                              STATUS_LABEL[detail.status] ||
                              detail.status ||
                              '—'
                            }
                            className={
                              STATUS_COLOR[detail.status] ||
                              'bg-slate-100 text-slate-700'
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Anggaran
                      </p>
                      <p className="mt-1 text-base font-medium text-slate-900">
                        {detail.anggaran
                          ? `Rp ${Number(detail.anggaran).toLocaleString('id-ID')}`
                          : '—'}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Abstrak
                      </p>
                      <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-slate-700">
                        {detail.abstrak || '—'}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Catatan Revisi
                      </p>
                      <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-slate-700">
                        {detail.catatanRevisi || '—'}
                      </p>
                    </div>
                  </div>
                </article>

                <aside className="rounded-2xl border border-slate-200 bg-white p-6">
                  <header className="mb-4">
                    <h3 className="text-xl font-semibold text-slate-900">
                      Ringkasan Tim
                    </h3>
                    <p className="mt-1 text-base text-slate-600">
                      Ketua dan jumlah anggota proposal.
                    </p>
                  </header>

                  <div className="space-y-5">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Ketua Pengusul
                      </p>
                      <p className="mt-1 text-base font-medium text-slate-900">
                        {detail?.pengusul?.fullName ||
                          detail?.pengusul?.name ||
                          '—'}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {detail?.pengusul?.email || '—'}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Jumlah Anggota
                      </p>
                      <p className="mt-1 text-2xl font-semibold text-slate-900">
                        {detail?.anggota?.length ?? 0}
                      </p>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => openDokumenWithAuth(detail.id)}
                        className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-colors duration-200 hover:bg-slate-800"
                      >
                        Lihat Dokumen
                      </button>
                    </div>
                  </div>
                </aside>
              </section>

              {/* Struktur data detail */}
              <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <article className="rounded-2xl border border-slate-200 bg-white p-6">
                  <header className="mb-5">
                    <h3 className="text-xl font-semibold text-slate-900">
                      Anggota Tim
                    </h3>
                    <p className="mt-1 text-base text-slate-600">
                      Daftar anggota yang terdaftar dalam proposal.
                    </p>
                  </header>

                  {!detail.anggota || detail.anggota.length === 0 ? (
                    <p className="text-base text-slate-600">
                      Tidak ada anggota tim.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {detail.anggota.map((a, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                        >
                          <p className="text-base font-medium text-slate-900">
                            {a.user?.fullName || a.user?.name}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {a.user?.email}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </article>

                <article className="rounded-2xl border border-slate-200 bg-white p-6">
                  <header className="mb-5">
                    <h3 className="text-xl font-semibold text-slate-900">
                      Reviewer Ditugaskan
                    </h3>
                    <p className="mt-1 text-base text-slate-600">
                      Informasi reviewer dan waktu penugasan.
                    </p>
                  </header>

                  {!detail.reviewerTugasan || detail.reviewerTugasan.length === 0 ? (
                    <p className="text-base text-slate-600">
                      Belum ada reviewer ditugaskan.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {detail.reviewerTugasan.map((rt, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                        >
                          <p className="text-base font-medium text-slate-900">
                            {rt.reviewer?.fullName || rt.reviewer?.name}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            Ditugaskan{' '}
                            {new Date(rt.createdAt).toLocaleDateString('id-ID', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </article>

                <article className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
                  <header className="mb-5">
                    <h3 className="text-xl font-semibold text-slate-900">
                      Hasil Review
                    </h3>
                    <p className="mt-1 text-base text-slate-600">
                      Rekomendasi reviewer beserta catatan evaluasi.
                    </p>
                  </header>

                  {!detail.review || detail.review.length === 0 ? (
                    <p className="text-base text-slate-600">
                      Belum ada hasil review.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                      {detail.review.map((rv, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-5"
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <p className="text-base font-medium text-slate-900">
                                {rv.reviewer?.fullName || rv.reviewer?.name || 'Reviewer'}
                              </p>
                              <p
                                className={`mt-1 text-sm font-semibold ${
                                  REKOMENDASI_COLOR[rv.rekomendasi] || 'text-slate-600'
                                }`}
                              >
                                Rekomendasi:{' '}
                                {rv.rekomendasi
                                  ? rv.rekomendasi.charAt(0).toUpperCase() +
                                    rv.rekomendasi.slice(1)
                                  : '—'}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4">
                            <p className="text-sm font-medium text-slate-500">
                              Catatan
                            </p>
                            <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-slate-700">
                              {rv.catatan || '—'}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </article>

                <article className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
                  <header className="mb-5">
                    <h3 className="text-xl font-semibold text-slate-900">
                      Laporan Kegiatan
                    </h3>
                    <p className="mt-1 text-base text-slate-600">
                      Riwayat laporan pelaksanaan yang telah diunggah.
                    </p>
                  </header>

                  {!detail.laporan || detail.laporan.length === 0 ? (
                    <p className="text-base text-slate-600">
                      Belum ada laporan diunggah.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {detail.laporan.map((l, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-5"
                        >
                          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div className="space-y-2">
                              <p className="text-base font-semibold text-slate-900">
                                {l.judul}
                              </p>
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge
                                  label={l.jenis}
                                  className="bg-slate-100 text-slate-700"
                                />
                                <span className="text-sm text-slate-500">
                                  {new Date(l.createdAt).toLocaleDateString('id-ID', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                  })}
                                </span>
                              </div>
                              {l.keterangan && (
                                <p className="text-base leading-relaxed text-slate-700">
                                  {l.keterangan}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </article>

                <article className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
                  <header className="mb-5">
                    <h3 className="text-xl font-semibold text-slate-900">
                      Dokumen Lampiran
                    </h3>
                    <p className="mt-1 text-base text-slate-600">
                      Arsip dokumen pendukung proposal.
                    </p>
                  </header>

                  {!detail.dokumen || detail.dokumen.length === 0 ? (
                    <p className="text-base text-slate-600">
                      Belum ada dokumen lampiran.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                      {detail.dokumen.map((d, idx) => (
                        <div
                          key={idx}
                          className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="space-y-1">
                            <p className="text-base font-medium text-slate-900">
                              {d.namaFile}
                            </p>
                            {d.ukuran && (
                              <p className="text-sm text-slate-500">
                                {(d.ukuran / 1024).toFixed(1)} KB
                              </p>
                            )}
                          </div>

                          <a
                            href={d.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-100"
                          >
                            Lihat Dokumen
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              </section>
            </div>
          )}
        </Modal>
      )}

      {/* Modal ubah status */}
      {showStatusModal && (
        <Modal
          title={
            selected?.judul
              ? `Ubah Status: ${selected.judul}`
              : 'Ubah Status Proposal'
          }
          onClose={handleCloseStatusModal}
          wide
        >
          {detailLoading ? (
            <div className="py-10 text-center text-base text-slate-600">
              Memuat detail...
            </div>
          ) : !detail ? (
            <div className="py-10 text-center text-base text-slate-600">
              Gagal memuat data.
            </div>
          ) : (
            <form onSubmit={handleSubmitStatus} className="space-y-8">
              {/* Blok formulir utama */}
              <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <article className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
                  <header className="mb-5">
                    <h3 className="text-xl font-semibold text-slate-900">
                      Formulir Perubahan Status
                    </h3>
                    <p className="mt-1 text-base text-slate-600">
                      Pilih status terbaru proposal dan lengkapi catatan bila
                      diperlukan.
                    </p>
                  </header>

                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="newStatus"
                        className="mb-2 block text-sm font-medium text-slate-700"
                      >
                        Status Proposal
                      </label>
                      <select
                        id="newStatus"
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 focus:border-slate-400 focus:outline-none"
                      >
                        <option value="">Pilih status</option>
                        {Object.entries(STATUS_LABEL).map(([key, label]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="catatanRevisi"
                        className="mb-2 block text-sm font-medium text-slate-700"
                      >
                        Catatan Revisi
                      </label>
                      <textarea
                        id="catatanRevisi"
                        value={catatanRevisi}
                        onChange={(e) => setCatatanRevisi(e.target.value)}
                        rows={5}
                        placeholder="Tuliskan catatan evaluasi atau arahan revisi"
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>
                </article>

                <aside className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                  <header className="mb-4">
                    <h3 className="text-xl font-semibold text-slate-900">
                      Ringkasan Proposal
                    </h3>
                    <p className="mt-1 text-base text-slate-600">
                      Informasi singkat sebelum perubahan disimpan.
                    </p>
                  </header>

                  <div className="space-y-4 text-base leading-relaxed text-slate-700">
                    <div>
                      <p className="text-sm font-medium text-slate-500">Judul</p>
                      <p className="mt-1 text-base font-medium text-slate-900">
                        {detail.judul || '—'}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Ketua Pengusul
                      </p>
                      <p className="mt-1 text-base font-medium text-slate-900">
                        {detail?.pengusul?.fullName ||
                          detail?.pengusul?.name ||
                          '—'}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Status Saat Ini
                      </p>
                      <div className="mt-2">
                        <Badge
                          label={
                            STATUS_LABEL[detail.status] || detail.status || '—'
                          }
                          className={
                            STATUS_COLOR[detail.status] ||
                            'bg-slate-100 text-slate-700'
                          }
                        />
                      </div>
                    </div>
                  </div>
                </aside>
              </section>

              {/* Reviewer saat revisi */}
              {newStatus === 'revisi' && (
                <section className="rounded-2xl border border-slate-200 bg-white p-6">
                  <header className="mb-5">
                    <h3 className="text-xl font-semibold text-slate-900">
                      Tugaskan Reviewer
                    </h3>
                    <p className="mt-1 text-base text-slate-600">
                      Pilih reviewer yang memenuhi syarat untuk meninjau proposal
                      ini.
                    </p>
                  </header>

                  {(() => {
                    // Kumpulkan semua ID yang terlibat dalam proposal (ketua + anggota)
                    const terlibatIds = new Set(
                      [
                        detail?.pengusul?.id,
                        ...(detail?.anggota?.map((a) => a.user?.id ?? a.userId) ??
                          []),
                      ].filter(Boolean)
                    )

                    const eligibleReviewers = reviewerList.filter(
                      (r) => !terlibatIds.has(r.id)
                    )

                    const alreadyAssigned =
                      detail?.reviewerTugasan?.map(
                        (rt) => rt.reviewer?.id ?? rt.reviewerId
                      ) ?? []

                    return (
                      <>
                        <div className="mb-5 space-y-2">
                          {eligibleReviewers.length === 0 && (
                            <p className="rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-base text-yellow-700">
                              Tidak ada reviewer yang tersedia — semua reviewer
                              terdaftar sebagai anggota tim proposal ini.
                            </p>
                          )}

                          {terlibatIds.size > 0 && (
                            <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-600">
                              {terlibatIds.size} anggota tim (termasuk ketua)
                              tidak dapat ditugaskan sebagai reviewer.
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                          {eligibleReviewers.map((r) => {
                            const isAssigned = alreadyAssigned.includes(r.id)
                            const isSelected = selectedReviewers.includes(r.id)

                            return (
                              <label
                                key={r.id}
                                className={`flex cursor-pointer items-start gap-4 rounded-xl border p-4 transition-colors duration-200 ${
                                  isSelected
                                    ? 'border-slate-400 bg-slate-100'
                                    : 'border-slate-200 bg-white hover:bg-slate-50'
                                } ${isAssigned ? 'opacity-70' : ''}`}
                              >
                                <input
                                  type="checkbox"
                                  className="mt-1 h-5 w-5"
                                  checked={isSelected}
                                  onChange={() => handleToggleReviewer(r.id)}
                                />

                                <div className="min-w-0 flex-1">
                                  <p className="text-base font-medium text-slate-900">
                                    {r.fullName || r.name}
                                  </p>
                                  <p className="mt-1 text-sm text-slate-500">
                                    {r.email}
                                  </p>
                                  {isAssigned && (
                                    <p className="mt-2 text-sm font-medium text-blue-600">
                                      Reviewer ini sudah pernah ditugaskan pada
                                      proposal ini.
                                    </p>
                                  )}
                                </div>
                              </label>
                            )
                          })}
                        </div>
                      </>
                    )
                  })()}
                </section>
              )}

              {/* Data pendukung untuk pengambil keputusan */}
              <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <article className="rounded-2xl border border-slate-200 bg-white p-6">
                  <header className="mb-5">
                    <h3 className="text-xl font-semibold text-slate-900">
                      Tim Pengusul
                    </h3>
                    <p className="mt-1 text-base text-slate-600">
                      Informasi ketua dan anggota proposal.
                    </p>
                  </header>

                  <div className="space-y-4">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-sm font-medium text-slate-500">
                        Ketua Pengusul
                      </p>
                      <p className="mt-1 text-base font-medium text-slate-900">
                        {detail?.pengusul?.fullName ||
                          detail?.pengusul?.name ||
                          '—'}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {detail?.pengusul?.email || '—'}
                      </p>
                    </div>

                    {!detail.anggota || detail.anggota.length === 0 ? (
                      <p className="text-base text-slate-600">
                        Tidak ada anggota tim.
                      </p>
                    ) : (
                      detail.anggota.map((a, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                        >
                          <p className="text-base font-medium text-slate-900">
                            {a.user?.fullName || a.user?.name}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {a.user?.email}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </article>

                <article className="rounded-2xl border border-slate-200 bg-white p-6">
                  <header className="mb-5">
                    <h3 className="text-xl font-semibold text-slate-900">
                      Review dan Lampiran
                    </h3>
                    <p className="mt-1 text-base text-slate-600">
                      Ringkasan hasil review dan dokumen pendukung.
                    </p>
                  </header>

                  <div className="space-y-6">
                    <div>
                      <h4 className="text-lg font-semibold text-slate-900">
                        Hasil Review
                      </h4>
                      {!detail.review || detail.review.length === 0 ? (
                        <p className="mt-2 text-base text-slate-600">
                          Belum ada hasil review.
                        </p>
                      ) : (
                        <div className="mt-3 space-y-4">
                          {detail.review.map((rv, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                            >
                              <p className="text-base font-medium text-slate-900">
                                {rv.reviewer?.fullName ||
                                  rv.reviewer?.name ||
                                  'Reviewer'}
                              </p>
                              <p
                                className={`mt-1 text-sm font-semibold ${
                                  REKOMENDASI_COLOR[rv.rekomendasi] ||
                                  'text-slate-600'
                                }`}
                              >
                                Rekomendasi:{' '}
                                {rv.rekomendasi
                                  ? rv.rekomendasi.charAt(0).toUpperCase() +
                                    rv.rekomendasi.slice(1)
                                  : '—'}
                              </p>
                              <p className="mt-3 text-sm font-medium text-slate-500">
                                Catatan:
                              </p>
                              <p className="mt-1 whitespace-pre-line text-base leading-relaxed text-slate-700">
                                {rv.catatan || '—'}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="text-lg font-semibold text-slate-900">
                        Dokumen Lampiran
                      </h4>
                      {!detail.dokumen || detail.dokumen.length === 0 ? (
                        <p className="mt-2 text-base text-slate-600">
                          Belum ada dokumen lampiran.
                        </p>
                      ) : (
                        <div className="mt-3 space-y-3">
                          {detail.dokumen.map((d, idx) => (
                            <div
                              key={idx}
                              className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div>
                                <p className="text-base font-medium text-slate-900">
                                  {d.namaFile}
                                </p>
                                {d.ukuran && (
                                  <p className="mt-1 text-sm text-slate-500">
                                    {(d.ukuran / 1024).toFixed(1)} KB
                                  </p>
                                )}
                              </div>

                              <a
                                href={d.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-100"
                              >
                                Lihat Dokumen
                              </a>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              </section>

              {/* Footer aksi */}
              <footer className="flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCloseStatusModal}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-5 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={savingStatus}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-900 px-5 text-sm font-medium text-white transition-colors duration-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingStatus ? 'Menyimpan Perubahan...' : 'Simpan Perubahan'}
                </button>
              </footer>
            </form>
          )}
        </Modal>
      )}
    </main>
  )
}