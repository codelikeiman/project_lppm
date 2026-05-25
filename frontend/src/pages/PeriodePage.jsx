import { useEffect, useState, useCallback } from 'react'
import { periodeApi } from '../api/periode'
import useAuthStore from '../store/authStore'
import { getRoleNames, JENIS_LABEL, EMPTY_FORM } from './periode/periodeConstants'
import { Badge, Modal } from './periode/periodeComponents'
import ProposalPanel from './periode/ProposalPanel'

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function PeriodePage() {
  const { user } = useAuthStore()
  const roleNames = getRoleNames(user?.roles)
  const isAdmin = roleNames.includes('admin')
  const isKetua = roleNames.includes('ketua_prpm')
  const canManage = isAdmin || isKetua

  const [periodes, setPeriodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activePeriode, setActivePeriode] = useState(null)

  const [modal, setModal] = useState(null) // null | 'create' | 'edit' | 'delete'
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // 2-Step Delete state
  // deleteStep: 'request' = step 1 (inisiasi), 'pending' = sudah ada request, 'approve' = form approve
  const [deleteStep, setDeleteStep] = useState('request')
  const [deletePassword, setDeletePassword] = useState('')
  const [deletePasswordError, setDeletePasswordError] = useState(null)
  const [pendingRequest, setPendingRequest] = useState(null)

  const fetchPeriodes = useCallback(async () => {
    try {
      setLoading(true)
      const res = await periodeApi.getAll()
      setPeriodes(res.data.data || [])
    } catch {
      setError('Gagal memuat data periode')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchPeriodes() }, [fetchPeriodes])

  // ── Modal helpers ──────────────────────────────────────────────────────────

  const openCreate = () => {
    setForm(EMPTY_FORM); setFormError(null); setSelected(null); setModal('create')
  }

  const openEdit = (p, e) => {
    e.stopPropagation(); setSelected(p)
    setForm({
      nama: p.nama, tahun: p.tahun, jenis: p.jenis,
      tanggalMulai: p.tanggalMulai?.slice(0, 10),
      tanggalSelesai: p.tanggalSelesai?.slice(0, 10),
      isAktif: p.isAktif,
    })
    setFormError(null); setModal('edit')
  }

  const openDelete = async (p, e) => {
    e.stopPropagation()
    setSelected(p)
    setDeletePassword('')
    setDeletePasswordError(null)
    setFormError(null)

    // Cek apakah sudah ada pending request untuk periode ini
    try {
      const res = await periodeApi.getPendingDeletionRequest(p.id)
      const req = res.data.data
      if (req) {
        setPendingRequest(req)
        // Jika user ini adalah requester → tampilkan status pending
        // Jika user ini bukan requester → langsung ke step approve
        if (req.requester?.id === user?.id) {
          setDeleteStep('pending')
        } else {
          setDeleteStep('approve')
        }
      } else {
        setPendingRequest(null)
        setDeleteStep('request')
      }
    } catch {
      setPendingRequest(null)
      setDeleteStep('request')
    }

    setModal('delete')
  }

  const closeModal = () => {
    setModal(null); setSelected(null); setFormError(null)
    setDeletePassword(''); setDeletePasswordError(null)
    setPendingRequest(null); setDeleteStep('request')
  }

  // ── Form ───────────────────────────────────────────────────────────────────

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((f) => ({
      ...f,
      [name]: type === 'checkbox' ? checked : name === 'tahun' ? Number(value) : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setFormError(null)
    if (!form.nama || !form.tanggalMulai || !form.tanggalSelesai) {
      setFormError('Semua field wajib diisi'); return
    }
    if (new Date(form.tanggalSelesai) <= new Date(form.tanggalMulai)) {
      setFormError('Tanggal selesai harus setelah tanggal mulai'); return
    }
    setSubmitting(true)
    try {
      if (modal === 'create') await periodeApi.create(form)
      else await periodeApi.update(selected.id, form)
      await fetchPeriodes(); closeModal()
    } catch (err) {
      setFormError(err.response?.data?.message || 'Terjadi kesalahan')
    } finally { setSubmitting(false) }
  }

  // ── 2-Step Delete handlers ─────────────────────────────────────────────────

  const handleRequestDelete = async () => {
    setDeletePasswordError(null)
    if (!deletePassword) { setDeletePasswordError('Password wajib diisi'); return }
    setSubmitting(true)
    try {
      const res = await periodeApi.requestDelete(selected.id, deletePassword)
      const { requestId, expiresAt } = res.data.data
      setPendingRequest({ id: requestId, expiresAt, requester: { id: user.id, name: user.name } })
      setDeletePassword('')
      setDeleteStep('pending')
    } catch (err) {
      const msg = err.response?.data?.message || 'Terjadi kesalahan'
      if (msg.toLowerCase().includes('password')) {
        setDeletePasswordError('Password salah. Coba lagi.')
      } else {
        setFormError(msg)
      }
    } finally { setSubmitting(false) }
  }

  const handleApproveDelete = async () => {
    setDeletePasswordError(null)
    if (!deletePassword) { setDeletePasswordError('Password wajib diisi'); return }
    setSubmitting(true)
    try {
      await periodeApi.approveDelete(pendingRequest.id, deletePassword)
      if (activePeriode?.id === selected.id) setActivePeriode(null)
      await fetchPeriodes(); closeModal()
    } catch (err) {
      const msg = err.response?.data?.message || 'Terjadi kesalahan'
      if (msg.toLowerCase().includes('password') || msg.toLowerCase().includes('salah')) {
        setDeletePasswordError('Password salah. Coba lagi.')
      } else {
        setFormError(msg)
      }
    } finally { setSubmitting(false) }
  }

  const handleCancelRequest = async () => {
    setSubmitting(true)
    try {
      await periodeApi.cancelDeleteRequest(pendingRequest.id)
      closeModal()
    } catch (err) {
      setFormError(err.response?.data?.message || 'Gagal membatalkan')
    } finally { setSubmitting(false) }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <main className="flex flex-1 min-h-0 bg-gray-50">
      <section className="flex-1 min-h-0 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-6 py-8 lg:px-8 lg:py-10">
          <div className="space-y-8">
            {/* Header */}
            <header className="bg-white border border-gray-200 rounded-2xl shadow-sm">
              <div className="flex flex-col gap-6 px-6 py-6 lg:px-8 lg:py-8">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-500">Manajemen Periode</p>
                    <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
                      Periode Penelitian & Pengabdian
                    </h1>
                    <p className="max-w-3xl text-base leading-relaxed text-gray-600">
                      Kelola daftar periode secara terstruktur untuk mendukung proses pengajuan,
                      evaluasi, dan pemantauan kegiatan penelitian maupun pengabdian.
                    </p>
                  </div>
                  {canManage && (
                    <div className="flex items-start lg:justify-end">
                      <button
                        onClick={openCreate}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-gray-900 px-5 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-gray-700"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                        </svg>
                        Tambah Periode
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <article className="rounded-xl border border-gray-200 bg-gray-50 px-5 py-4">
                    <p className="text-sm font-medium text-gray-500">Total Periode</p>
                    <p className="mt-2 text-2xl font-semibold text-gray-900">{periodes.length}</p>
                  </article>
                  <article className="rounded-xl border border-gray-200 bg-gray-50 px-5 py-4">
                    <p className="text-sm font-medium text-gray-500">Periode Aktif</p>
                    <p className="mt-2 text-2xl font-semibold text-gray-900">
                      {periodes.filter((p) => p.isAktif).length}
                    </p>
                  </article>
                  <article className="rounded-xl border border-gray-200 bg-gray-50 px-5 py-4">
                    <p className="text-sm font-medium text-gray-500">Periode Dipilih</p>
                    <p className="mt-2 text-base font-medium text-gray-900 leading-relaxed">
                      {activePeriode ? activePeriode.nama : 'Belum ada periode yang dibuka'}
                    </p>
                  </article>
                </div>
              </div>
            </header>

            {/* Daftar Periode */}
            <section className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="border-b border-gray-200 px-6 py-5 lg:px-8">
                <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Daftar Periode</h2>
                    <p className="mt-1 text-base text-gray-600 leading-relaxed">
                      Pilih satu periode untuk melihat panel proposal, atau gunakan aksi di sisi kanan untuk mengelola data.
                    </p>
                  </div>
                  <div className="text-sm text-gray-500">Klik satu baris untuk membuka detail periode</div>
                </div>
              </div>

              {loading ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-base text-gray-500">Memuat data periode...</p>
                </div>
              ) : error ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-base text-red-500">{error}</p>
                </div>
              ) : periodes.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-base text-gray-500">Belum ada periode yang tersedia.</p>
                </div>
              ) : (
                <>
                  <div className="hidden md:grid md:grid-cols-12 md:gap-4 border-b border-gray-200 bg-gray-50 px-6 py-4 lg:px-8">
                    <span className="col-span-4 text-sm font-semibold text-gray-700 uppercase tracking-wide">Periode</span>
                    <span className="col-span-2 text-sm font-semibold text-gray-700 uppercase tracking-wide">Jenis</span>
                    <span className="col-span-2 text-sm font-semibold text-gray-700 uppercase tracking-wide">Tahun</span>
                    <span className="col-span-2 text-sm font-semibold text-gray-700 uppercase tracking-wide">Status</span>
                    <span className="col-span-2 text-sm font-semibold text-gray-700 uppercase tracking-wide text-right">Tindakan</span>
                  </div>

                  <div className="divide-y divide-gray-200">
                    {periodes.map((p) => {
                      const isActive = activePeriode?.id === p.id
                      return (
                        <article
                          key={p.id}
                          onClick={() => setActivePeriode((prev) => (prev?.id === p.id ? null : p))}
                          className={`px-6 py-5 transition-colors duration-200 cursor-pointer lg:px-8 ${isActive ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
                        >
                          {/* Desktop */}
                          <div className="hidden md:grid md:grid-cols-12 md:gap-4 md:items-center">
                            <div className="col-span-4 space-y-2">
                              <div className="flex items-start gap-3">
                                <div className="min-w-0">
                                  <p className="text-base font-semibold text-gray-900 leading-relaxed">{p.nama}</p>
                                  <p className="text-sm text-gray-500 leading-relaxed">
                                    {p.tanggalMulai?.slice(0, 10)} — {p.tanggalSelesai?.slice(0, 10)}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="col-span-2">
                              <Badge
                                label={JENIS_LABEL[p.jenis] || p.jenis}
                                className={p.jenis === 'penelitian' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}
                              />
                            </div>
                            <div className="col-span-2">
                              <span className="text-base text-gray-700">{p.tahun}</span>
                            </div>
                            <div className="col-span-2">
                              <Badge
                                label={p.isAktif ? 'Aktif' : 'Nonaktif'}
                                className={p.isAktif ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'}
                              />
                            </div>
                            <div className="col-span-2 flex items-center justify-end gap-2">
                              {canManage && (
                                <>
                                  <button
                                    onClick={(e) => openEdit(p, e)}
                                    className="inline-flex min-h-[40px] items-center justify-center rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 hover:text-gray-900 transition-colors duration-200"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={(e) => openDelete(p, e)}
                                    className="inline-flex min-h-[40px] items-center justify-center rounded-lg px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50 hover:text-red-700 transition-colors duration-200"
                                  >
                                    Hapus
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Mobile */}
                          <div className="space-y-4 md:hidden">
                            <div className="space-y-2">
                              <div className="flex items-start justify-between gap-3">
                                <h3 className="text-base font-semibold text-gray-900 leading-relaxed">{p.nama}</h3>
                                <Badge
                                  label={p.isAktif ? 'Aktif' : 'Nonaktif'}
                                  className={p.isAktif ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'}
                                />
                              </div>
                              <p className="text-base text-gray-600 leading-relaxed">
                                {p.tanggalMulai?.slice(0, 10)} — {p.tanggalSelesai?.slice(0, 10)}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                              <Badge
                                label={JENIS_LABEL[p.jenis] || p.jenis}
                                className={p.jenis === 'penelitian' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}
                              />
                              <span className="text-base text-gray-700">Tahun {p.tahun}</span>
                            </div>
                            {canManage && (
                              <div className="flex flex-col gap-2 sm:flex-row">
                                <button
                                  onClick={(e) => openEdit(p, e)}
                                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                                >
                                  Edit Periode
                                </button>
                                <button
                                  onClick={(e) => openDelete(p, e)}
                                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors duration-200"
                                >
                                  Hapus Periode
                                </button>
                              </div>
                            )}
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </>
              )}
            </section>
          </div>
        </div>
      </section>

      {/* Proposal Panel */}
      {activePeriode && (
        <ProposalPanel
          key={activePeriode.id}
          periode={activePeriode}
          isKetua={isKetua}
          onClose={() => setActivePeriode(null)}
        />
      )}

      {/* Create / Edit Modal */}
      {(modal === 'create' || modal === 'edit') && (
        <Modal title={modal === 'create' ? 'Tambah Periode' : 'Edit Periode'} onClose={closeModal}>
          <form onSubmit={handleSubmit} className="space-y-6">
            {formError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 leading-relaxed">
                {formError}
              </div>
            )}
            <section className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-800">Nama Periode</label>
                <input
                  type="text" name="nama" value={form.nama} onChange={handleFormChange}
                  placeholder="cth. Periode Genap 2024/2025"
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-900 outline-none transition-colors duration-200 focus:border-gray-400 focus:bg-white"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-800">Tahun</label>
                  <input
                    type="number" name="tahun" value={form.tahun} onChange={handleFormChange}
                    min={2000} max={2100}
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-900 outline-none transition-colors duration-200 focus:border-gray-400 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-800">Jenis</label>
                  <select
                    name="jenis" value={form.jenis} onChange={handleFormChange}
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-900 outline-none transition-colors duration-200 focus:border-gray-400 focus:bg-white"
                  >
                    <option value="penelitian">Penelitian</option>
                    <option value="pengabdian">Pengabdian</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-800">Tanggal Mulai</label>
                  <input
                    type="date" name="tanggalMulai" value={form.tanggalMulai} onChange={handleFormChange}
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-900 outline-none transition-colors duration-200 focus:border-gray-400 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-800">Tanggal Selesai</label>
                  <input
                    type="date" name="tanggalSelesai" value={form.tanggalSelesai} onChange={handleFormChange}
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-900 outline-none transition-colors duration-200 focus:border-gray-400 focus:bg-white"
                  />
                </div>
              </div>
            </section>
            <section className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox" id="isAktif" name="isAktif" checked={form.isAktif}
                  onChange={handleFormChange}
                  className="mt-1 h-4 w-4 rounded border-gray-300 accent-gray-900"
                />
                <div>
                  <label htmlFor="isAktif" className="text-base font-medium text-gray-800">
                    Tetapkan sebagai periode aktif
                  </label>
                  <p className="mt-1 text-sm text-gray-600 leading-relaxed">
                    Gunakan opsi ini jika periode sedang dibuka dan perlu ditampilkan sebagai periode aktif.
                  </p>
                </div>
              </div>
            </section>
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button" onClick={closeModal}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                type="submit" disabled={submitting}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-gray-900 px-5 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? 'Menyimpan...' : modal === 'create' ? 'Tambah Periode' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Modal — 2-Step */}
      {modal === 'delete' && selected && (
        <Modal title="Hapus Periode" onClose={closeModal}>
          <div className="space-y-6">
            {formError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 leading-relaxed">
                {formError}
              </div>
            )}

            {/* Peringatan */}
            <section className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 space-y-2">
              <p className="text-base font-semibold text-red-700">
                Peringatan: tindakan ini tidak dapat dibatalkan
              </p>
              <p className="text-sm leading-relaxed text-red-600">
                Menghapus periode <span className="font-semibold">"{selected.nama}"</span> akan
                menghapus seluruh proposal terkait beserta data reviewnya.
              </p>
            </section>

            {/* Progress indicator */}
            <div className="flex items-center gap-3">
              <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold ${deleteStep === 'request' ? 'bg-gray-900 text-white' : 'bg-green-100 text-green-700'}`}>
                {deleteStep === 'request' ? '1' : '✓'}
              </div>
              <div className={`flex-1 h-0.5 ${deleteStep === 'pending' || deleteStep === 'approve' ? 'bg-gray-300' : 'bg-gray-200'}`} />
              <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold ${deleteStep === 'approve' ? 'bg-gray-900 text-white' : deleteStep === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-400'}`}>
                2
              </div>
              <p className="text-xs text-gray-500 ml-1">
                {deleteStep === 'request' && 'Langkah 1: Inisiasi'}
                {deleteStep === 'pending' && 'Menunggu persetujuan'}
                {deleteStep === 'approve' && 'Langkah 2: Persetujuan'}
              </p>
            </div>

            {/* Step 1: Request */}
            {deleteStep === 'request' && (
              <section className="space-y-4">
                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                  <p className="text-sm text-gray-700 leading-relaxed">
                    Permintaan penghapusan ini memerlukan persetujuan dari role lain
                    (admin atau ketua PRPM). Masukkan password Anda untuk memulai proses.
                  </p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-800">
                    Password Anda
                  </label>
                  <input
                    type="password"
                    value={deletePassword}
                    onChange={(e) => { setDeletePassword(e.target.value); setDeletePasswordError(null) }}
                    placeholder="Masukkan password login Anda"
                    className={`w-full rounded-lg border bg-gray-50 px-4 py-3 text-base text-gray-900 outline-none transition-colors duration-200 focus:bg-white ${deletePasswordError ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-gray-400'}`}
                  />
                  {deletePasswordError && (
                    <p className="mt-2 text-sm text-red-500">{deletePasswordError}</p>
                  )}
                </div>
                <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
                  <button onClick={closeModal}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-50">
                    Batal
                  </button>
                  <button
                    onClick={handleRequestDelete}
                    disabled={submitting || !deletePassword}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-red-600 px-5 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? 'Memproses...' : 'Ajukan Permintaan Hapus'}
                  </button>
                </div>
              </section>
            )}

            {/* Step pending: sudah diajukan, menunggu approver */}
            {deleteStep === 'pending' && pendingRequest && (
              <section className="space-y-4">
                <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-4 space-y-2">
                  <p className="text-sm font-semibold text-yellow-800">Permintaan sedang menunggu persetujuan</p>
                  <p className="text-sm text-yellow-700 leading-relaxed">
                    Notifikasi telah dikirim ke admin atau ketua PRPM lainnya. Permintaan ini berlaku
                    hingga <span className="font-medium">{new Date(pendingRequest.expiresAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</span>.
                  </p>
                </div>
                <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
                  <button
                    onClick={handleCancelRequest}
                    disabled={submitting}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-50 disabled:opacity-50"
                  >
                    {submitting ? 'Membatalkan...' : 'Batalkan Permintaan'}
                  </button>
                  <button onClick={closeModal}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-gray-900 px-5 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-gray-700">
                    Tutup
                  </button>
                </div>
              </section>
            )}

            {/* Step 2: Approve */}
            {deleteStep === 'approve' && pendingRequest && (
              <section className="space-y-4">
                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                  <p className="text-sm text-gray-700 leading-relaxed">
                    Permintaan penghapusan diajukan oleh <span className="font-semibold">{pendingRequest.requester?.name}</span>.
                    Masukkan password Anda untuk menyetujui dan mengeksekusi penghapusan.
                  </p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-800">
                    Password Anda (sebagai approver)
                  </label>
                  <input
                    type="password"
                    value={deletePassword}
                    onChange={(e) => { setDeletePassword(e.target.value); setDeletePasswordError(null) }}
                    placeholder="Masukkan password login Anda"
                    className={`w-full rounded-lg border bg-gray-50 px-4 py-3 text-base text-gray-900 outline-none transition-colors duration-200 focus:bg-white ${deletePasswordError ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-gray-400'}`}
                  />
                  {deletePasswordError && (
                    <p className="mt-2 text-sm text-red-500">{deletePasswordError}</p>
                  )}
                </div>
                <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
                  <button
                    onClick={handleCancelRequest}
                    disabled={submitting}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Tolak
                  </button>
                  <button
                    onClick={handleApproveDelete}
                    disabled={submitting || !deletePassword}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-red-600 px-5 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? 'Menghapus...' : 'Setujui & Hapus Periode'}
                  </button>
                </div>
              </section>
            )}
          </div>
        </Modal>
      )}
    </main>
  )
}
