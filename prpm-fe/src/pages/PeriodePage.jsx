import { useEffect, useState } from 'react'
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

  const [periodes, setPeriodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activePeriode, setActivePeriode] = useState(null)

  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [pin, setPin] = useState('')
  const [pinError, setPinError] = useState(false)

  const CONFIRM_PIN = '1234'

  const fetchPeriodes = async () => {
    try {
      setLoading(true)
      const res = await periodeApi.getAll()
      setPeriodes(res.data.data || [])
    } catch {
      setError('Gagal memuat data periode')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPeriodes() }, []) // eslint-disable-line

  const openCreate = () => { setForm(EMPTY_FORM); setFormError(null); setSelected(null); setModal('create') }
  const openEdit = (p, e) => {
    e.stopPropagation(); setSelected(p)
    setForm({ nama: p.nama, tahun: p.tahun, jenis: p.jenis, tanggalMulai: p.tanggalMulai?.slice(0, 10), tanggalSelesai: p.tanggalSelesai?.slice(0, 10), isAktif: p.isAktif })
    setFormError(null); setModal('edit')
  }
  const openDelete = (p, e) => { e.stopPropagation(); setSelected(p); setPin(''); setPinError(false); setFormError(null); setModal('delete') }
  const closeModal = () => { setModal(null); setSelected(null); setFormError(null); setPin(''); setPinError(false) }

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : name === 'tahun' ? Number(value) : value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setFormError(null)
    if (!form.nama || !form.tanggalMulai || !form.tanggalSelesai) { setFormError('Semua field wajib diisi'); return }
    if (new Date(form.tanggalSelesai) <= new Date(form.tanggalMulai)) { setFormError('Tanggal selesai harus setelah tanggal mulai'); return }
    setSubmitting(true)
    try {
      if (modal === 'create') await periodeApi.create(form)
      else await periodeApi.update(selected.id, form)
      await fetchPeriodes(); closeModal()
    } catch (err) {
      setFormError(err.response?.data?.message || 'Terjadi kesalahan')
    } finally { setSubmitting(false) }
  }

  const handleDelete = async () => {
    if (pin !== CONFIRM_PIN) { setPinError(true); return }
    setSubmitting(true)
    try {
      await periodeApi.delete(selected.id)
      if (activePeriode?.id === selected.id) setActivePeriode(null)
      await fetchPeriodes(); closeModal()
    } catch (err) {
      setFormError(err.response?.data?.message || 'Gagal menghapus')
    } finally { setSubmitting(false) }
  }

  return (
    <div className="flex flex-1 min-h-0">

      {/* ── Full width: periode list ── */}
      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto bg-gray-50">
        <div className="max-w-4xl w-full mx-auto px-6 py-8 space-y-6">

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Periode</h1>
              <p className="text-sm text-gray-400 mt-0.5">Kelola periode penelitian & pengabdian</p>
            </div>
            {(isAdmin || isKetua) && (
              <button
                onClick={openCreate}
                className="flex items-center gap-2 bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                </svg>
                Tambah Periode
              </button>
            )}
          </div>

          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            {loading ? (
              <p className="px-5 py-8 text-sm text-gray-400 text-center">Memuat data...</p>
            ) : error ? (
              <p className="px-5 py-8 text-sm text-red-500 text-center">{error}</p>
            ) : periodes.length === 0 ? (
              <p className="px-5 py-8 text-sm text-gray-400 text-center">Belum ada periode</p>
            ) : (
              <div className="divide-y divide-gray-50">
                <div className="grid grid-cols-12 gap-4 px-5 py-3 bg-gray-50 border-b border-gray-100">
                  <span className="col-span-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</span>
                  <span className="col-span-2 text-xs font-medium text-gray-500 uppercase tracking-wider">Jenis</span>
                  <span className="col-span-2 text-xs font-medium text-gray-500 uppercase tracking-wider">Tahun</span>
                  <span className="col-span-2 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</span>
                  <span className="col-span-2 text-xs font-medium text-gray-500 uppercase tracking-wider text-right">Aksi</span>
                </div>
                {periodes.map((p) => {
                  const isActive = activePeriode?.id === p.id
                  return (
                    <div
                      key={p.id}
                      onClick={() => setActivePeriode((prev) => (prev?.id === p.id ? null : p))}
                      className={`grid grid-cols-12 gap-4 px-5 py-3.5 items-center cursor-pointer transition-colors ${isActive ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
                    >
                      <div className="col-span-4">
                        <p className="text-sm font-medium text-gray-900">{p.nama}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {p.tanggalMulai?.slice(0, 10)} — {p.tanggalSelesai?.slice(0, 10)}
                        </p>
                      </div>
                      <div className="col-span-2">
                        <Badge label={JENIS_LABEL[p.jenis] || p.jenis} className={p.jenis === 'penelitian' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'} />
                      </div>
                      <div className="col-span-2">
                        <span className="text-sm text-gray-600">{p.tahun}</span>
                      </div>
                      <div className="col-span-2">
                        <Badge label={p.isAktif ? 'Aktif' : 'Nonaktif'} className={p.isAktif ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'} />
                      </div>
                      <div className="col-span-2 flex items-center justify-end gap-2">
                        {(isAdmin || isKetua) && (
                          <>
                            <button onClick={(e) => openEdit(p, e)} className="text-xs text-gray-600 hover:text-gray-900 px-2 py-1 rounded hover:bg-gray-200 transition-colors">
                              Edit
                            </button>
                            <button onClick={(e) => openDelete(p, e)} className="text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors">
                              Hapus
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Centered overlay: proposal panel ── */}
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
          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{formError}</div>}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Nama Periode</label>
              <input type="text" name="nama" value={form.nama} onChange={handleFormChange} placeholder="cth. Periode Genap 2024/2025"
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-gray-400 transition-colors bg-gray-50 focus:bg-white" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Tahun</label>
                <input type="number" name="tahun" value={form.tahun} onChange={handleFormChange} min={2000} max={2100}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-gray-400 transition-colors bg-gray-50 focus:bg-white" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Jenis</label>
                <select name="jenis" value={form.jenis} onChange={handleFormChange}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-gray-400 transition-colors bg-gray-50 focus:bg-white">
                  <option value="penelitian">Penelitian</option>
                  <option value="pengabdian">Pengabdian</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Tanggal Mulai</label>
                <input type="date" name="tanggalMulai" value={form.tanggalMulai} onChange={handleFormChange}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-gray-400 transition-colors bg-gray-50 focus:bg-white" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Tanggal Selesai</label>
                <input type="date" name="tanggalSelesai" value={form.tanggalSelesai} onChange={handleFormChange}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-gray-400 transition-colors bg-gray-50 focus:bg-white" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isAktif" name="isAktif" checked={form.isAktif} onChange={handleFormChange}
                className="w-4 h-4 rounded border-gray-300 accent-gray-900" />
              <label htmlFor="isAktif" className="text-sm text-gray-700">Periode Aktif</label>
            </div>
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={closeModal}
                className="flex-1 text-sm border border-gray-200 text-gray-600 font-medium py-2 rounded-lg hover:bg-gray-50 transition-colors">Batal</button>
              <button type="submit" disabled={submitting}
                className="flex-1 bg-gray-900 text-white text-sm font-medium py-2 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {submitting ? 'Menyimpan...' : modal === 'create' ? 'Tambah' : 'Simpan'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Modal */}
      {modal === 'delete' && selected && (
        <Modal title="Hapus Periode" onClose={closeModal}>
          <div className="space-y-4">
            {formError && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{formError}</div>}

            {/* Warning */}
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 space-y-1">
              <p className="text-sm font-medium text-red-700">⚠️ Tindakan ini tidak dapat dibatalkan</p>
              <p className="text-xs text-red-600">
                Menghapus periode <span className="font-semibold">"{selected.nama}"</span> akan otomatis menghapus seluruh proposal yang terkait beserta data reviewnya.
              </p>
            </div>

            {/* PIN Input */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Masukkan PIN konfirmasi
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => { setPin(e.target.value.replace(/\D/g, '')); setPinError(false) }}
                placeholder="••••"
                className={`w-full text-center text-lg tracking-[0.5em] font-mono border rounded-lg px-3 py-2.5 outline-none transition-colors bg-gray-50 focus:bg-white ${pinError ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-gray-400'}`}
              />
              {pinError && <p className="text-xs text-red-500 mt-1">PIN salah. Coba lagi.</p>}
            </div>

            <div className="flex gap-2 pt-1">
              <button onClick={closeModal} className="flex-1 text-sm border border-gray-200 text-gray-600 font-medium py-2 rounded-lg hover:bg-gray-50 transition-colors">Batal</button>
              <button onClick={handleDelete} disabled={submitting || pin.length < 4}
                className="flex-1 bg-red-600 text-white text-sm font-medium py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {submitting ? 'Menghapus...' : 'Hapus Periode'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}