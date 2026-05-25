import { useEffect, useState, useRef } from 'react'
import { usersApi } from '../api/users'
import useAuthStore from '../store/authStore'


// ─── Constants ───────────────────────────────────────────────────────────────

const FILTER_ROLE_OPTIONS = ['dosen', 'reviewer', 'mahasiswa']
const ALL_ROLE_OPTIONS = ['admin', 'ketua_prpm', 'dosen', 'reviewer', 'mahasiswa']
const STATUS_OPTIONS = ['pending', 'approved', 'rejected']

const ROLE_LABEL = {
  admin: 'Admin', ketua_prpm: 'Ketua LPPM', dosen: 'Dosen',
  reviewer: 'Reviewer', mahasiswa: 'Mahasiswa',
}
const STATUS_COLOR = {
  approved: 'bg-green-50 text-green-600',
  pending: 'bg-yellow-50 text-yellow-700',
  rejected: 'bg-red-50 text-red-600',
}
const ROLE_COLOR = {
  admin: 'bg-gray-900 text-white',
  ketua_prpm: 'bg-blue-50 text-blue-700',
  dosen: 'bg-indigo-50 text-indigo-600',
  reviewer: 'bg-purple-50 text-purple-600',
  mahasiswa: 'bg-teal-50 text-teal-600',
}

// Role accent colors for the detail panel header
const ROLE_ACCENT = {
  admin: { bg: 'bg-gray-900', text: 'text-white', light: 'bg-gray-50', border: 'border-gray-200' },
  ketua_prpm: { bg: 'bg-blue-600', text: 'text-white', light: 'bg-blue-50', border: 'border-blue-100' },
  dosen: { bg: 'bg-indigo-600', text: 'text-white', light: 'bg-indigo-50', border: 'border-indigo-100' },
  reviewer: { bg: 'bg-purple-600', text: 'text-white', light: 'bg-purple-50', border: 'border-purple-100' },
  mahasiswa: { bg: 'bg-teal-600', text: 'text-white', light: 'bg-teal-50', border: 'border-teal-100' },
}


// ─── Helpers ─────────────────────────────────────────────────────────────────

function getRoleNames(roles) {
  if (!roles || roles.length === 0) return []
  if (typeof roles[0] === 'string') return roles
  return roles.map((r) => r.role?.name || r.name || '')
}

function formatDate(val) {
  if (!val) return null
  return new Date(val).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
}

function initial(name) { return (name || '?').charAt(0).toUpperCase() }

// Determine primary role for display purposes
function getPrimaryRole(roleNames) {
  const order = ['admin', 'ketua_prpm', 'dosen', 'reviewer', 'mahasiswa']
  for (const r of order) {
    if (roleNames.includes(r)) return r
  }
  return roleNames[0] || 'mahasiswa'
}


// ─── Badge ───────────────────────────────────────────────────────────────────

function Badge({ label, className }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${className}`}>
      {label}
    </span>
  )
}


// ─── InfoRow ─────────────────────────────────────────────────────────────────

function InfoRow({ label, value, accent }) {
  if (!value) return null
  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className={`mt-1 text-base leading-relaxed text-gray-900 ${accent ? 'font-mono font-semibold' : 'font-medium'}`}>
        {value}
      </p>
    </div>
  )
}

function InfoRowEmpty({ label }) {
  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="mt-1 text-base italic text-gray-400">Belum diisi</p>
    </div>
  )
}


// ─── Section ─────────────────────────────────────────────────────────────────

function Section({ title, icon, children }) {
  return (
    <section className="space-y-4">
      <header className="flex items-center gap-3 border-b border-gray-100 pb-3">
        {icon && (
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-50 text-base text-gray-600">
            {icon}
          </span>
        )}
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
        </div>
      </header>
      <div className="space-y-3">{children}</div>
    </section>
  )
}


// ─── Profile per Role ────────────────────────────────────────────────────────

function ProfileMahasiswa({ user }) {
  return (
    <>
      <Section title="Informasi Akademik" icon="🎓">
        {user.nim
          ? <InfoRow label="NIM" value={user.nim} accent />
          : <InfoRowEmpty label="NIM" />}
        <InfoRow label="Program Studi" value={user.prodi || user.programStudi} />
        <InfoRow label="Institusi" value={user.institusi} />
      </Section>

      <Section title="Data Pribadi" icon="👤">
        <InfoRow label="Tempat Lahir" value={user.tempatLahir} />
        <InfoRow label="Tanggal Lahir" value={formatDate(user.tanggalLahir)} />
        {!user.tempatLahir && !user.tanggalLahir && (
          <p className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 text-base italic text-gray-400">
            Data pribadi belum dilengkapi
          </p>
        )}
      </Section>

      <Section title="Kontak" icon="📞">
        {user.noHp
          ? <InfoRow label="No. HP" value={user.noHp} />
          : <InfoRowEmpty label="No. HP" />}
        <InfoRow label="Alamat" value={user.alamat} />
      </Section>
    </>
  )
}

function ProfileDosen({ user }) {
  return (
    <>
      <Section title="Informasi Akademik" icon="🏛️">
        {user.nidn
          ? <InfoRow label="NIDN" value={user.nidn} accent />
          : <InfoRowEmpty label="NIDN" />}
        <InfoRow label="Program Studi" value={user.programStudi || user.prodi} />
        <InfoRow label="Institusi" value={user.institusi} />
      </Section>

      <Section title="Data Pribadi" icon="👤">
        <InfoRow label="Nama Lengkap" value={user.fullName} />
        <InfoRow label="Tempat Lahir" value={user.tempatLahir} />
        <InfoRow label="Tanggal Lahir" value={formatDate(user.tanggalLahir)} />
        {!user.fullName && !user.tempatLahir && !user.tanggalLahir && (
          <p className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 text-base italic text-gray-400">
            Data pribadi belum dilengkapi
          </p>
        )}
      </Section>

      <Section title="Kontak" icon="📞">
        {user.kontak || user.noHp
          ? <InfoRow label="No. HP" value={user.kontak || user.noHp} />
          : <InfoRowEmpty label="No. HP" />}
        <InfoRow label="Alamat" value={user.alamat} />
      </Section>
    </>
  )
}

function ProfileReviewer({ user }) {
  return (
    <>
      <Section title="Informasi Kepakaran" icon="🔍">
        {user.nidn
          ? <InfoRow label="NIDN" value={user.nidn} accent />
          : <InfoRowEmpty label="NIDN" />}
        <InfoRow label="Program Studi" value={user.programStudi || user.prodi} />
        <InfoRow label="Institusi" value={user.institusi} />
      </Section>

      <Section title="Data Pribadi" icon="👤">
        <InfoRow label="Nama Lengkap" value={user.fullName} />
        <InfoRow label="Tempat Lahir" value={user.tempatLahir} />
        <InfoRow label="Tanggal Lahir" value={formatDate(user.tanggalLahir)} />
        {!user.fullName && !user.tempatLahir && !user.tanggalLahir && (
          <p className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 text-base italic text-gray-400">
            Data pribadi belum dilengkapi
          </p>
        )}
      </Section>

      <Section title="Kontak" icon="📞">
        {user.kontak || user.noHp
          ? <InfoRow label="No. HP" value={user.kontak || user.noHp} />
          : <InfoRowEmpty label="No. HP" />}
        <InfoRow label="Alamat" value={user.alamat} />
      </Section>
    </>
  )
}

function ProfileAdmin({ user }) {
  return (
    <Section title="Informasi Akun" icon="⚙️">
      <p className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 text-base leading-relaxed text-gray-600">
        Akun administrator memiliki akses penuh ke seluruh sistem PRPM.
      </p>
      <InfoRow label="Email" value={user.email} />
    </Section>
  )
}

function ProfileKetuaPRPM({ user }) {
  return (
    <Section title="Informasi Jabatan" icon="🏅">
      <p className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 text-base leading-relaxed text-gray-600">
        Ketua PRPM bertanggung jawab mengelola periode riset dan menyetujui proposal.
      </p>
      <InfoRow label="Email" value={user.email} />
      <InfoRow label="Kontak" value={user.kontak || user.noHp} />
    </Section>
  )
}


// Render the right profile section based on primary role
function RoleProfile({ primaryRole, user }) {
  switch (primaryRole) {
    case 'mahasiswa': return <ProfileMahasiswa user={user} />
    case 'dosen': return <ProfileDosen user={user} />
    case 'reviewer': return <ProfileReviewer user={user} />
    case 'admin': return <ProfileAdmin user={user} />
    case 'ketua_prpm': return <ProfileKetuaPRPM user={user} />
    default: return <ProfileDosen user={user} />
  }
}


// ─── Modal ───────────────────────────────────────────────────────────────────

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            <p className="mt-1 text-sm text-gray-500">Periksa kembali sebelum menyimpan perubahan.</p>
          </div>
          <button
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Tutup
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}


// ─── Detail Panel ────────────────────────────────────────────────────────────

function UserDetail({ user, isAdmin, onClose, onStatusChange, onRoleChange, onDelete }) {
  const roleNames = getRoleNames(user.roles)
  const primaryRole = getPrimaryRole(roleNames)
  const accent = ROLE_ACCENT[primaryRole] || ROLE_ACCENT.mahasiswa

  const [statusModal, setStatusModal] = useState(false)
  const [roleModal, setRoleModal] = useState(false)
  const [deleteModal, setDeleteModal] = useState(false)
  const [newStatus, setNewStatus] = useState(user.status)
  const [newRoles, setNewRoles] = useState(roleNames)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState(null)

  useEffect(() => {
    setNewStatus(user.status)
    setNewRoles(getRoleNames(user.roles))
  }, [user])

  const doSave = async (fn) => {
    setSaving(true); setErr(null)
    try { await fn() }
    catch (e) { setErr(e.response?.data?.message || 'Terjadi kesalahan') }
    finally { setSaving(false) }
  }

  const handleStatusSave = () => doSave(async () => {
    await onStatusChange(user.id, newStatus); setStatusModal(false)
  })

  const handleRoleSave = () => {
    if (!newRoles.length) { setErr('Pilih minimal 1 role'); return }
    doSave(async () => { await onRoleChange(user.id, newRoles); setRoleModal(false) })
  }

  const handleDelete = () => doSave(async () => {
    await onDelete(user.id); setDeleteModal(false); onClose()
  })

  const toggleRole = (r) => setNewRoles((p) => p.includes(r) ? p.filter((x) => x !== r) : [...p, r])

  const displayName = user.fullName && user.fullName !== user.name ? user.fullName : user.name

  return (
    <aside className="w-full max-w-md shrink-0 border-l border-gray-200 bg-white flex flex-col overflow-hidden xl:w-[420px]">
      {/* Header panel */}
      <header className="flex items-center justify-between border-b border-gray-200 px-6 py-5 shrink-0">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-gray-500">Panel Detail</p>
          <h2 className="mt-1 text-lg font-semibold text-gray-900">Profil Pengguna</h2>
        </div>
        <button
          onClick={onClose}
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-gray-200 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Tutup Panel
        </button>
      </header>

      <div className="flex-1 overflow-y-auto">
        {/* Ringkasan utama */}
        <section className={`border-b px-6 py-6 ${accent.light} ${accent.border}`}>
          <div className="flex items-start gap-4">
            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${accent.bg}`}>
              <span className={`text-xl font-bold ${accent.text}`}>{initial(user.name)}</span>
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-xl font-semibold leading-tight text-gray-900 break-words">{displayName}</h3>
              <p className="mt-1 text-base text-gray-600 break-all">{user.email}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Badge
                  label={user.status}
                  className={STATUS_COLOR[user.status] || 'bg-gray-100 text-gray-600'}
                />
                {roleNames.map((r) => (
                  <Badge key={r} label={ROLE_LABEL[r] || r} className={ROLE_COLOR[r] || 'bg-gray-100 text-gray-600'} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Struktur isi detail dibuat seperti lembar evaluasi */}
        <main className="space-y-8 px-6 py-6">
          <RoleProfile primaryRole={primaryRole} user={user} />

          <Section title="Informasi Sistem" icon="🖥️">
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoRow label="ID User" value={`#${user.id}`} accent />
              <InfoRow label="Tanggal Bergabung" value={formatDate(user.createdAt) || '—'} />
            </div>
          </Section>

          {isAdmin && (
            <Section title="Tindakan Admin" icon="⚙️">
              {/* Tombol aksi dibuat eksplisit dan mudah dipahami */}
              <div className="grid gap-3">
                <button
                  onClick={() => { setNewStatus(user.status); setErr(null); setStatusModal(true) }}
                  className="flex min-h-12 items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 text-left hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <p className="text-base font-semibold text-gray-900">Ubah Status</p>
                    <p className="text-sm text-gray-500">Perbarui status persetujuan akun pengguna.</p>
                  </div>
                  <span className="text-sm font-medium text-gray-600">Pilih</span>
                </button>

                <button
                  onClick={() => { setNewRoles(getRoleNames(user.roles)); setErr(null); setRoleModal(true) }}
                  className="flex min-h-12 items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 text-left hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <p className="text-base font-semibold text-gray-900">Ubah Role</p>
                    <p className="text-sm text-gray-500">Atur hak akses dan peran pengguna dalam sistem.</p>
                  </div>
                  <span className="text-sm font-medium text-gray-600">Pilih</span>
                </button>

                <button
                  onClick={() => { setErr(null); setDeleteModal(true) }}
                  className="flex min-h-12 items-center justify-between rounded-xl border border-red-200 bg-white px-4 py-3 text-left hover:bg-red-50 transition-colors"
                >
                  <div>
                    <p className="text-base font-semibold text-red-600">Hapus User</p>
                    <p className="text-sm text-red-500">Hapus akun pengguna secara permanen dari sistem.</p>
                  </div>
                  <span className="text-sm font-medium text-red-600">Hapus</span>
                </button>
              </div>
            </Section>
          )}
        </main>
      </div>

      {/* Modals */}
      {statusModal && (
        <Modal title="Ubah Status" onClose={() => setStatusModal(false)}>
          <div className="space-y-5">
            {err && <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">{err}</div>}

            <fieldset className="space-y-3">
              <legend className="text-base font-semibold text-gray-900">Pilih status akun</legend>
              <div className="space-y-3">
                {STATUS_OPTIONS.map((s) => (
                  <label key={s} className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-200 px-4 py-3 hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="status"
                        value={s}
                        checked={newStatus === s}
                        onChange={() => setNewStatus(s)}
                        className="accent-gray-900"
                      />
                      <span className="text-base font-medium text-gray-800">Status</span>
                    </div>
                    <Badge label={s} className={STATUS_COLOR[s] || 'bg-gray-100 text-gray-600'} />
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex gap-3">
              <button
                onClick={() => setStatusModal(false)}
                className="flex-1 rounded-lg border border-gray-200 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleStatusSave}
                disabled={saving}
                className="flex-1 rounded-lg bg-gray-900 py-3 text-base font-medium text-white hover:bg-gray-700 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {roleModal && (
        <Modal title="Ubah Role" onClose={() => setRoleModal(false)}>
          <div className="space-y-5">
            {err && <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">{err}</div>}

            <fieldset className="space-y-3">
              <legend className="text-base font-semibold text-gray-900">Pilih role pengguna</legend>
              <div className="space-y-3">
                {ALL_ROLE_OPTIONS.map((r) => (
                  <label key={r} className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-200 px-4 py-3 hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={newRoles.includes(r)}
                        onChange={() => toggleRole(r)}
                        className="h-4 w-4 rounded accent-gray-900"
                      />
                      <span className="text-base font-medium text-gray-800">{ROLE_LABEL[r] || r}</span>
                    </div>
                    <Badge label={ROLE_LABEL[r] || r} className={ROLE_COLOR[r] || 'bg-gray-100 text-gray-600'} />
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex gap-3">
              <button
                onClick={() => setRoleModal(false)}
                className="flex-1 rounded-lg border border-gray-200 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleRoleSave}
                disabled={saving}
                className="flex-1 rounded-lg bg-gray-900 py-3 text-base font-medium text-white hover:bg-gray-700 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {deleteModal && (
        <Modal title="Hapus User" onClose={() => setDeleteModal(false)}>
          <div className="space-y-5">
            {err && <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">{err}</div>}
            <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-4">
              <p className="text-base leading-relaxed text-gray-700">
                Yakin hapus <span className="font-semibold text-gray-900">"{user.name}"</span>? Tindakan ini tidak bisa dibatalkan.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal(false)}
                className="flex-1 rounded-lg border border-gray-200 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleDelete}
                disabled={saving}
                className="flex-1 rounded-lg bg-red-600 py-3 text-base font-medium text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Menghapus...' : 'Hapus User'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </aside>
  )
}


// ─── Main Page ───────────────────────────────────────────────────────────────

export default function UserManagementPage() {
  const { user: me } = useAuthStore()
  const myRoles = getRoleNames(me?.roles)
  const isAdmin = myRoles.includes('admin')

  const [users, setUsers] = useState([])
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 15 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [page, setPage] = useState(1)

  const [selected, setSelected] = useState(null)
  const [detailUser, setDetailUser] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const debounceRef = useRef(null)
  const handleSearchInput = (val) => {
    setSearchInput(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setSearch(val)
      setPage(1)
    }, 400)
  }

  const fetchUsers = async (opts = {}) => {
    setLoading(true); setError(null)
    try {
      const params = {
        page: opts.page ?? page,
        limit: 15,
        search: opts.search !== undefined ? opts.search : search,
        role: opts.role !== undefined ? opts.role : filterRole,
        status: opts.status !== undefined ? opts.status : filterStatus,
      }
      Object.keys(params).forEach((k) => { if (!params[k] && params[k] !== 0) delete params[k] })
      const res = await usersApi.getAll(params)
      setUsers(res.data.data || [])
      setMeta(res.data.meta || { total: 0, page: 1, limit: 15 })
    } catch {
      setError('Gagal memuat data user')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [page, search, filterRole, filterStatus]) // eslint-disable-line

  const handleFilterRole = (val) => { setFilterRole(val); setPage(1) }
  const handleFilterStatus = (val) => { setFilterStatus(val); setPage(1) }

  const openDetail = async (u) => {
    if (selected === u.id) { setSelected(null); setDetailUser(null); return }
    setSelected(u.id); setDetailLoading(true)
    try {
      const res = await usersApi.getById(u.id)
      setDetailUser(res.data.data)
    } catch { setDetailUser(u) }
    finally { setDetailLoading(false) }
  }

  const closeDetail = () => { setSelected(null); setDetailUser(null) }

  const refreshDetail = async (id) => {
    try { const r = await usersApi.getById(id); setDetailUser(r.data.data) } catch { }
  }

  const handleStatusChange = async (id, status) => {
    await usersApi.updateStatus(id, status)
    await refreshDetail(id)
    fetchUsers()
  }

  const handleRoleChange = async (id, roles) => {
    await usersApi.assignRoles(id, roles)
    await refreshDetail(id)
    fetchUsers()
  }

  const handleDelete = async (id) => {
    await usersApi.deleteUser(id)
    fetchUsers()
  }

  const totalPages = Math.ceil((meta.total || 0) / (meta.limit || 15))

  return (
    <div className="flex min-h-0 flex-1 bg-gray-100">
      {/* Area utama daftar */}
      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
          {/* Header halaman */}
          <header className="rounded-2xl border border-gray-200 bg-white px-6 py-6 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium uppercase tracking-wide text-gray-500">Administrasi Pengguna</p>
                <h1 className="text-2xl font-semibold text-gray-900">Manajemen User</h1>
                <p className="max-w-3xl text-base leading-relaxed text-gray-600">
                  Kelola data pengguna, peran, dan status akun dalam satu tampilan yang rapi dan mudah dipantau.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 lg:min-w-[420px]">
                <article className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
                  <p className="text-sm font-medium text-gray-500">Total User</p>
                  <p className="mt-1 text-2xl font-semibold text-gray-900">{meta.total}</p>
                </article>
                <article className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
                  <p className="text-sm font-medium text-gray-500">Halaman Aktif</p>
                  <p className="mt-1 text-2xl font-semibold text-gray-900">{page}</p>
                </article>
                <article className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
                  <p className="text-sm font-medium text-gray-500">Data per Halaman</p>
                  <p className="mt-1 text-2xl font-semibold text-gray-900">{meta.limit || 15}</p>
                </article>
              </div>
            </div>
          </header>

          {/* Filter dan pencarian */}
          <section className="rounded-2xl border border-gray-200 bg-white px-6 py-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-gray-900">Pencarian dan Filter</h2>
              <p className="mt-1 text-base text-gray-600">
                Gunakan pencarian, role, dan status untuk mempersempit data pengguna.
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <label className="mb-2 block text-sm font-medium text-gray-700">Cari nama atau email</label>
                <input
                  type="text"
                  placeholder="Cari nama / email..."
                  value={searchInput}
                  onChange={(e) => handleSearchInput(e.target.value)}
                  className="min-h-12 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-900 outline-none transition-colors focus:border-gray-400"
                />
              </div>

              <div className="lg:col-span-3">
                <label className="mb-2 block text-sm font-medium text-gray-700">Filter role</label>
                <select
                  value={filterRole}
                  onChange={(e) => handleFilterRole(e.target.value)}
                  className="min-h-12 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-700 outline-none transition-colors focus:border-gray-400"
                >
                  <option value="">Semua Role</option>
                  {FILTER_ROLE_OPTIONS.map((r) => (
                    <option key={r} value={r}>{ROLE_LABEL[r]}</option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label className="mb-2 block text-sm font-medium text-gray-700">Filter status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => handleFilterStatus(e.target.value)}
                  className="min-h-12 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-700 outline-none transition-colors focus:border-gray-400"
                >
                  <option value="">Semua Status</option>
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s} className="capitalize">{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Tabel user */}
          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <header className="border-b border-gray-200 px-6 py-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Daftar Pengguna</h2>
                  <p className="mt-1 text-base text-gray-600">
                    Pilih satu baris untuk melihat detail profil di panel kanan.
                  </p>
                </div>
                <div className="text-sm text-gray-500">
                  {meta.total} user terdaftar
                </div>
              </div>
            </header>

            <div className="hidden grid-cols-12 gap-4 border-b border-gray-200 bg-gray-50 px-6 py-4 md:grid">
              <span className="col-span-5 text-sm font-semibold uppercase tracking-wide text-gray-600">User</span>
              <span className="col-span-3 text-sm font-semibold uppercase tracking-wide text-gray-600">Role</span>
              <span className="col-span-2 text-sm font-semibold uppercase tracking-wide text-gray-600">Status</span>
              <span className="col-span-2 text-sm font-semibold uppercase tracking-wide text-gray-600">Bergabung</span>
            </div>

            {loading ? (
              <p className="px-6 py-12 text-center text-base text-gray-500">Memuat data pengguna...</p>
            ) : error ? (
              <p className="px-6 py-12 text-center text-base text-red-500">{error}</p>
            ) : users.length === 0 ? (
              <p className="px-6 py-12 text-center text-base text-gray-500">Tidak ada user ditemukan</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {users.map((u) => {
                  const uRoles = getRoleNames(u.roles)
                  const primary = getPrimaryRole(uRoles)
                  const acc = ROLE_ACCENT[primary] || ROLE_ACCENT.mahasiswa
                  const isActive = selected === u.id

                  return (
                    <button
                      key={u.id}
                      onClick={() => openDetail(u)}
                      className={`w-full px-6 py-4 text-left transition-colors ${isActive ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
                    >
                      <div className="hidden items-center gap-4 md:grid md:grid-cols-12">
                        <div className="col-span-5 flex min-w-0 items-center gap-4">
                          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${acc.bg}`}>
                            <span className={`text-base font-semibold ${acc.text}`}>{initial(u.name)}</span>
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-base font-semibold text-gray-900">{u.name}</p>
                            <p className="truncate text-sm text-gray-500">{u.email}</p>
                          </div>
                        </div>

                        <div className="col-span-3 flex flex-wrap gap-2">
                          {uRoles.slice(0, 2).map((r) => (
                            <Badge key={r} label={ROLE_LABEL[r] || r} className={ROLE_COLOR[r] || 'bg-gray-100 text-gray-600'} />
                          ))}
                        </div>

                        <div className="col-span-2">
                          <Badge label={u.status} className={STATUS_COLOR[u.status] || 'bg-gray-100 text-gray-600'} />
                        </div>

                        <div className="col-span-2">
                          <span className="text-sm text-gray-600">{formatDate(u.createdAt)}</span>
                        </div>
                      </div>

                      {/* Mobile card row */}
                      <div className="space-y-4 md:hidden">
                        <div className="flex items-start gap-4">
                          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${acc.bg}`}>
                            <span className={`text-base font-semibold ${acc.text}`}>{initial(u.name)}</span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-base font-semibold text-gray-900">{u.name}</p>
                            <p className="mt-1 break-all text-sm text-gray-500">{u.email}</p>
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <p className="mb-2 text-sm font-medium text-gray-500">Role</p>
                            <div className="flex flex-wrap gap-2">
                              {uRoles.slice(0, 2).map((r) => (
                                <Badge key={r} label={ROLE_LABEL[r] || r} className={ROLE_COLOR[r] || 'bg-gray-100 text-gray-600'} />
                              ))}
                            </div>
                          </div>

                          <div>
                            <p className="mb-2 text-sm font-medium text-gray-500">Status</p>
                            <Badge label={u.status} className={STATUS_COLOR[u.status] || 'bg-gray-100 text-gray-600'} />
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                          <span className="text-sm text-gray-500">Tanggal Bergabung</span>
                          <span className="text-sm font-medium text-gray-700">{formatDate(u.createdAt)}</span>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </section>

          {/* Pagination */}
          {totalPages > 1 && (
            <section className="rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-base text-gray-600">
                  Halaman <span className="font-semibold text-gray-900">{page}</span> dari{' '}
                  <span className="font-semibold text-gray-900">{totalPages}</span> · {meta.total} total user
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="rounded-lg border border-gray-200 px-4 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
                  >
                    Halaman Sebelumnya
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                    className="rounded-lg border border-gray-200 px-4 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
                  >
                    Halaman Berikutnya
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Panel kanan detail */}
      {selected && (
        detailLoading ? (
          <aside className="hidden w-full max-w-md shrink-0 items-center justify-center border-l border-gray-200 bg-white xl:flex xl:w-[420px]">
            <p className="text-base text-gray-500">Memuat detail pengguna...</p>
          </aside>
        ) : detailUser ? (
          <div className="hidden xl:block">
            <UserDetail
              user={detailUser}
              isAdmin={isAdmin}
              onClose={closeDetail}
              onStatusChange={handleStatusChange}
              onRoleChange={handleRoleChange}
              onDelete={handleDelete}
            />
          </div>
        ) : null
      )}
    </div>
  )
}