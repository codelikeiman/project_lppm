import { useState, useEffect } from 'react'
import { usersApi } from '../api/users'
import useAuthStore from '../store/authStore'

const ROLE_LABEL = {
  admin: 'Admin',
  ketua_prpm: 'Ketua PRPM',
  dosen: 'Dosen',
  reviewer: 'Reviewer',
  mahasiswa: 'Mahasiswa',
}

function getRoleNames(roles) {
  if (!roles || roles.length === 0) return []
  if (typeof roles[0] === 'string') return roles
  return roles.map((r) => r.role?.name || r.name || '')
}

export default function ProfilePage() {
  const { user, fetchMe } = useAuthStore()
  const roleNames = getRoleNames(user?.roles)

  // --- Edit Profil form ---
  const [form, setForm] = useState({
    name: '',
    fullName: '',
    noHp: '',
    kontak: '',
    alamat: '',
    institusi: '',
    programStudi: '',
    prodi: '',
    tempatLahir: '',
    tanggalLahir: '',
  })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null) // { type: 'success'|'error', text }

  // --- Ganti Password ---
  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' })
  const [pwSaving, setPwSaving] = useState(false)
  const [pwMsg, setPwMsg] = useState(null)

  const [activeSection, setActiveSection] = useState('profil') // 'profil' | 'password'

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        fullName: user.fullName || '',
        noHp: user.noHp || '',
        kontak: user.kontak || '',
        alamat: user.alamat || '',
        institusi: user.institusi || '',
        programStudi: user.programStudi || '',
        prodi: user.prodi || '',
        tempatLahir: user.tempatLahir || '',
        tanggalLahir: user.tanggalLahir ? user.tanggalLahir.slice(0, 10) : '',
      })
    }
  }, [user])

  const handleSaveProfil = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMsg(null)
    try {
      const payload = { ...form }
      if (!payload.tanggalLahir) delete payload.tanggalLahir
      await usersApi.updateProfile(payload)
      await fetchMe()
      setMsg({ type: 'success', text: 'Profil berhasil disimpan.' })
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Gagal menyimpan profil.' })
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setPwMsg(null)
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMsg({ type: 'error', text: 'Konfirmasi password tidak cocok.' })
      return
    }
    setPwSaving(true)
    try {
      await usersApi.changePassword(pwForm.oldPassword, pwForm.newPassword)
      setPwMsg({ type: 'success', text: 'Password berhasil diubah.' })
      setPwForm({ oldPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setPwMsg({ type: 'error', text: err.response?.data?.message || 'Gagal mengubah password.' })
    } finally {
      setPwSaving(false)
    }
  }

  if (!user) return null

  const initials = (user.name || '?').charAt(0).toUpperCase()

  return (
    <main className="min-h-full bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left summary panel */}
          <aside className="lg:col-span-4 xl:col-span-3">
            <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <header className="border-b border-gray-200 px-5 py-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gray-900">
                    <span className="text-xl font-bold text-white">{initials}</span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h1 className="truncate text-2xl font-semibold text-gray-900">
                      {user.fullName || user.name || '—'}
                    </h1>
                    <p className="mt-1 break-all text-base text-gray-600">{user.email}</p>
                  </div>
                </div>
              </header>

              <div className="space-y-5 px-5 py-5">
                <section>
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                    Status Akun
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {roleNames.map((r) => (
                      <span
                        key={r}
                        className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700"
                      >
                        {ROLE_LABEL[r] || r}
                      </span>
                    ))}
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1.5 text-sm font-medium ${user.status === 'approved'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                        }`}
                    >
                      {user.status === 'approved' ? 'Aktif' : user.status}
                    </span>
                  </div>
                </section>

                <section className="border-t border-gray-200 pt-5">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                    Ringkasan
                  </h2>
                  <dl className="mt-3 space-y-3 text-base">
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-gray-500">Nama Panggilan</dt>
                      <dd className="text-right font-medium text-gray-900">{form.name || '—'}</dd>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-gray-500">Institusi</dt>
                      <dd className="text-right font-medium text-gray-900">{form.institusi || '—'}</dd>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-gray-500">Program Studi</dt>
                      <dd className="text-right font-medium text-gray-900">
                        {form.programStudi || '—'}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-gray-500">No. HP</dt>
                      <dd className="text-right font-medium text-gray-900">{form.noHp || '—'}</dd>
                    </div>
                  </dl>
                </section>
              </div>
            </section>
          </aside>

          {/* Main content */}
          <section className="lg:col-span-8 xl:col-span-9">
            <div className="space-y-4">
              {/* Section switcher */}
              <section className="rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  <button
                    onClick={() => setActiveSection('profil')}
                    className={`rounded-lg px-4 py-3 text-base font-medium transition-colors duration-200 ${activeSection === 'profil'
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                  >
                    Edit Profil
                  </button>
                  <button
                    onClick={() => setActiveSection('password')}
                    className={`rounded-lg px-4 py-3 text-base font-medium transition-colors duration-200 ${activeSection === 'password'
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                  >
                    Ganti Password
                  </button>
                </div>
              </section>

              {/* Profile form */}
              {activeSection === 'profil' && (
                <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
                  <header className="border-b border-gray-200 px-6 py-5">
                    <h2 className="text-xl font-semibold text-gray-900">Edit Profil</h2>
                  </header>

                  <form onSubmit={handleSaveProfil} className="px-6 py-6">
                    <div className="space-y-6">
                      {/* Identitas */}
                      <section className="space-y-4">
                        <div>
                          <h3 className="text-base font-semibold text-gray-900">Identitas</h3>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-base font-medium text-gray-700">
                              Nama Panggilan
                            </label>
                            <input
                              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                              value={form.name}
                              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                              placeholder="Nama panggilan"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-base font-medium text-gray-700">
                              Nama Lengkap
                            </label>
                            <input
                              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                              value={form.fullName}
                              onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                              placeholder="Nama lengkap"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="mb-2 block text-base font-medium text-gray-700">
                            Email
                          </label>
                          <input
                            className="w-full cursor-not-allowed rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 text-base text-gray-400"
                            value={user.email}
                            disabled
                          />
                        </div>
                      </section>

                      {/* Kontak */}
                      <section className="border-t border-gray-200 pt-6">
                        <div className="mb-4">
                          <h3 className="text-base font-semibold text-gray-900">Kontak</h3>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-base font-medium text-gray-700">
                              No. HP
                            </label>
                            <input
                              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                              value={form.noHp}
                              onChange={(e) => setForm((f) => ({ ...f, noHp: e.target.value }))}
                              placeholder="08xxxxxxxxxx"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-base font-medium text-gray-700">
                              Kontak
                            </label>
                            <input
                              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                              value={form.kontak}
                              onChange={(e) => setForm((f) => ({ ...f, kontak: e.target.value }))}
                              placeholder="Kontak alternatif"
                            />
                          </div>
                        </div>

                        <div className="mt-4">
                          <label className="mb-2 block text-base font-medium text-gray-700">
                            Alamat
                          </label>
                          <textarea
                            className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                            rows={3}
                            value={form.alamat}
                            onChange={(e) => setForm((f) => ({ ...f, alamat: e.target.value }))}
                            placeholder="Alamat lengkap"
                          />
                        </div>
                      </section>

                      {/* Akademik */}
                      <section className="border-t border-gray-200 pt-6">
                        <div className="mb-4">
                          <h3 className="text-base font-semibold text-gray-900">Akademik</h3>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="md:col-span-2">
                            <label className="mb-2 block text-base font-medium text-gray-700">
                              Institusi
                            </label>
                            <input
                              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                              value={form.institusi}
                              onChange={(e) => setForm((f) => ({ ...f, institusi: e.target.value }))}
                              placeholder="Nama institusi"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-base font-medium text-gray-700">
                              Program Studi
                            </label>
                            <input
                              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                              value={form.programStudi}
                              onChange={(e) =>
                                setForm((f) => ({ ...f, programStudi: e.target.value }))
                              }
                              placeholder="Program studi"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-base font-medium text-gray-700">
                              Prodi
                            </label>
                            <input
                              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                              value={form.prodi}
                              onChange={(e) => setForm((f) => ({ ...f, prodi: e.target.value }))}
                              placeholder="Kode prodi"
                            />
                          </div>
                        </div>
                      </section>

                      {/* Data pribadi */}
                      <section className="border-t border-gray-200 pt-6">
                        <div className="mb-4">
                          <h3 className="text-base font-semibold text-gray-900">Data Pribadi</h3>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-base font-medium text-gray-700">
                              Tempat Lahir
                            </label>
                            <input
                              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                              value={form.tempatLahir}
                              onChange={(e) =>
                                setForm((f) => ({ ...f, tempatLahir: e.target.value }))
                              }
                              placeholder="Kota lahir"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-base font-medium text-gray-700">
                              Tanggal Lahir
                            </label>
                            <input
                              type="date"
                              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-300"
                              value={form.tanggalLahir}
                              onChange={(e) =>
                                setForm((f) => ({ ...f, tanggalLahir: e.target.value }))
                              }
                            />
                          </div>
                        </div>
                      </section>

                      {msg && (
                        <div
                          className={`rounded-lg border px-4 py-3 text-base ${msg.type === 'success'
                              ? 'border-green-200 bg-green-50 text-green-700'
                              : 'border-red-200 bg-red-50 text-red-700'
                            }`}
                        >
                          {msg.text}
                        </div>
                      )}

                      <div className="border-t border-gray-200 pt-6">
                        <button
                          type="submit"
                          disabled={saving}
                          className="w-full rounded-lg bg-gray-900 px-4 py-3 text-base font-medium text-white transition-colors duration-200 hover:bg-gray-800 disabled:opacity-50"
                        >
                          {saving ? 'Menyimpan...' : 'Simpan Profil'}
                        </button>
                      </div>
                    </div>
                  </form>
                </section>
              )}

              {/* Password form */}
              {activeSection === 'password' && (
                <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
                  <header className="border-b border-gray-200 px-6 py-5">
                    <h2 className="text-xl font-semibold text-gray-900">Ganti Password</h2>
                  </header>

                  <form onSubmit={handleChangePassword} className="px-6 py-6">
                    <div className="space-y-6">
                      <section className="space-y-4">
                        <div>
                          <h3 className="text-base font-semibold text-gray-900">Keamanan Akun</h3>
                        </div>

                        <div className="grid gap-4">
                          <div>
                            <label className="mb-2 block text-base font-medium text-gray-700">
                              Password Lama
                            </label>
                            <input
                              type="password"
                              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                              value={pwForm.oldPassword}
                              onChange={(e) =>
                                setPwForm((f) => ({ ...f, oldPassword: e.target.value }))
                              }
                              placeholder="Password saat ini"
                              required
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-base font-medium text-gray-700">
                              Password Baru
                            </label>
                            <input
                              type="password"
                              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                              value={pwForm.newPassword}
                              onChange={(e) =>
                                setPwForm((f) => ({ ...f, newPassword: e.target.value }))
                              }
                              placeholder="Password baru"
                              required
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-base font-medium text-gray-700">
                              Konfirmasi Password Baru
                            </label>
                            <input
                              type="password"
                              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                              value={pwForm.confirmPassword}
                              onChange={(e) =>
                                setPwForm((f) => ({ ...f, confirmPassword: e.target.value }))
                              }
                              placeholder="Ulangi password baru"
                              required
                            />
                          </div>
                        </div>
                      </section>

                      {pwMsg && (
                        <div
                          className={`rounded-lg border px-4 py-3 text-base ${pwMsg.type === 'success'
                              ? 'border-green-200 bg-green-50 text-green-700'
                              : 'border-red-200 bg-red-50 text-red-700'
                            }`}
                        >
                          {pwMsg.text}
                        </div>
                      )}

                      <div className="border-t border-gray-200 pt-6">
                        <button
                          type="submit"
                          disabled={pwSaving}
                          className="w-full rounded-lg bg-gray-900 px-4 py-3 text-base font-medium text-white transition-colors duration-200 hover:bg-gray-800 disabled:opacity-50"
                        >
                          {pwSaving ? 'Menyimpan...' : 'Ubah Password'}
                        </button>
                      </div>
                    </div>
                  </form>
                </section>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}