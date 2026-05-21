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

// ─── Badge ────────────────────────────────────────────────────────────────────

function Badge({ label, className }) {
  return (
    <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${className}`}>
      {label}
    </span>
  )
}

// ─── InfoRow ──────────────────────────────────────────────────────────────────

function InfoRow({ label, value, accent }) {
  if (!value) return null
  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-xs text-gray-400 font-medium">{label}</p>
      <p className={`text-sm text-gray-900 font-medium ${accent ? 'font-mono' : ''}`}>{value}</p>
    </div>
  )
}

function InfoRowEmpty({ label }) {
  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-xs text-gray-400 font-medium">{label}</p>
      <p className="text-sm text-gray-300 italic">Belum diisi</p>
    </div>
  )
}

// ─── Section ──────────────────────────────────────────────────────────────────

function Section({ title, icon, children }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        {icon && <span className="text-gray-300 text-base leading-none">{icon}</span>}
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">{title}</p>
      </div>
      <div className="space-y-2.5">{children}</div>
    </div>
  )
}

// ─── Profile per Role ─────────────────────────────────────────────────────────

function ProfileMahasiswa({ user }) {
  return (
    <>
      <Section title="Akademik" icon="🎓">
        {user.nim
          ? <InfoRow label="NIM" value={user.nim} accent />
          : <InfoRowEmpty label="NIM" />}
        <InfoRow label="Program Studi" value={user.prodi || user.programStudi} />
        <InfoRow label="Institusi" value={user.institusi} />
      </Section>

      <div className="border-t border-gray-100" />

      <Section title="Data Pribadi" icon="👤">
        <InfoRow label="Tempat Lahir" value={user.tempatLahir} />
        <InfoRow label="Tanggal Lahir" value={formatDate(user.tanggalLahir)} />
        {!user.tempatLahir && !user.tanggalLahir && (
          <p className="text-xs text-gray-300 italic">Data pribadi belum dilengkapi</p>
        )}
      </Section>

      <div className="border-t border-gray-100" />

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
      <Section title="Akademik" icon="🏛️">
        {user.nidn
          ? <InfoRow label="NIDN" value={user.nidn} accent />
          : <InfoRowEmpty label="NIDN" />}
        <InfoRow label="Program Studi" value={user.programStudi || user.prodi} />
        <InfoRow label="Institusi" value={user.institusi} />
      </Section>

      <div className="border-t border-gray-100" />

      <Section title="Data Pribadi" icon="👤">
        <InfoRow label="Nama Lengkap" value={user.fullName} />
        <InfoRow label="Tempat Lahir" value={user.tempatLahir} />
        <InfoRow label="Tanggal Lahir" value={formatDate(user.tanggalLahir)} />
        {!user.fullName && !user.tempatLahir && !user.tanggalLahir && (
          <p className="text-xs text-gray-300 italic">Data pribadi belum dilengkapi</p>
        )}
      </Section>

      <div className="border-t border-gray-100" />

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
      <Section title="Kepakaran" icon="🔍">
        {user.nidn
          ? <InfoRow label="NIDN" value={user.nidn} accent />
          : <InfoRowEmpty label="NIDN" />}
        <InfoRow label="Program Studi" value={user.programStudi || user.prodi} />
        <InfoRow label="Institusi" value={user.institusi} />
      </Section>

      <div className="border-t border-gray-100" />

      <Section title="Data Pribadi" icon="👤">
        <InfoRow label="Nama Lengkap" value={user.fullName} />
        <InfoRow label="Tempat Lahir" value={user.tempatLahir} />
        <InfoRow label="Tanggal Lahir" value={formatDate(user.tanggalLahir)} />
        {!user.fullName && !user.tempatLahir && !user.tanggalLahir && (
          <p className="text-xs text-gray-300 italic">Data pribadi belum dilengkapi</p>
        )}
      </Section>

      <div className="border-t border-gray-100" />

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
      <p className="text-xs text-gray-400 leading-relaxed">
        Akun administrator memiliki akses penuh ke seluruh sistem PRPM.
      </p>
      <InfoRow label="Email" value={user.email} />
    </Section>
  )
}

function ProfileKetuaPRPM({ user }) {
  return (
    <Section title="Informasi Jabatan" icon="🏅">
      <p className="text-xs text-gray-400 leading-relaxed">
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

// ─── Modal ────────────────────────────────────────────────────────────────────

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
      <div className="bg-white rounded-xl border border-gray-200 w-full max-w-sm shadow-lg">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
      </div>
    </div>
  )
}

// ─── Detail Panel ─────────────────────────────────────────────────────────────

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
    <div className="w-72 shrink-0 border-l border-gray-200 bg-white flex flex-col overflow-hidden">

      {/* Header bar */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
        <span className="text-sm font-semibold text-gray-900">Detail User</span>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto">

        {/* Role-accented avatar header */}
        <div className={`px-5 py-5 ${accent.light} border-b ${accent.border}`}>
          <div className="flex items-start gap-3">
            {/* Avatar */}
            <div className={`w-11 h-11 rounded-xl ${accent.bg} flex items-center justify-center shrink-0`}>
              <span className={`${accent.text} text-lg font-bold`}>{initial(user.name)}</span>
            </div>
            {/* Name + role */}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-900 leading-tight truncate">{displayName}</p>
              <p className="text-xs text-gray-400 mt-0.5 truncate">{user.email}</p>
              {/* Badges */}
              <div className="flex flex-wrap gap-1 mt-2">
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
        </div>

        {/* Profile sections per role */}
        <div className="px-5 py-5 space-y-5">
          <RoleProfile primaryRole={primaryRole} user={user} />

          {/* Sistem — always shown */}
          <div className="border-t border-gray-100" />
          <Section title="Sistem" icon="🖥️">
            <div className="flex gap-4">
              <div className="flex-1">
                <p className="text-xs text-gray-400 font-medium">ID</p>
                <p className="text-sm text-gray-900 font-mono font-semibold">#{user.id}</p>
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-400 font-medium">Bergabung</p>
                <p className="text-sm text-gray-900">{formatDate(user.createdAt) || '—'}</p>
              </div>
            </div>
          </Section>

          {/* Admin actions */}
          {isAdmin && (
            <>
              <div className="border-t border-gray-100" />
              <Section title="Kelola" icon="⚙️">
                <button
                  onClick={() => { setNewStatus(user.status); setErr(null); setStatusModal(true) }}
                  className="w-full text-left text-sm px-3 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                >
                  <span className="text-base leading-none">🔄</span> Ubah Status
                </button>
                <button
                  onClick={() => { setNewRoles(getRoleNames(user.roles)); setErr(null); setRoleModal(true) }}
                  className="w-full text-left text-sm px-3 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                >
                  <span className="text-base leading-none">🏷️</span> Ubah Role
                </button>
                <button
                  onClick={() => { setErr(null); setDeleteModal(true) }}
                  className="w-full text-left text-sm px-3 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                >
                  <span className="text-base leading-none">🗑️</span> Hapus User
                </button>
              </Section>
            </>
          )}
        </div>
      </div>

      {/* Modals */}
      {statusModal && (
        <Modal title="Ubah Status" onClose={() => setStatusModal(false)}>
          <div className="space-y-4">
            {err && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{err}</div>}
            <div className="space-y-2">
              {STATUS_OPTIONS.map((s) => (
                <label key={s} className="flex items-center gap-3 cursor-pointer">
                  <input type="radio" name="status" value={s} checked={newStatus === s}
                    onChange={() => setNewStatus(s)} className="accent-gray-900" />
                  <Badge label={s} className={STATUS_COLOR[s] || 'bg-gray-100 text-gray-600'} />
                </label>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setStatusModal(false)} className="flex-1 text-sm border border-gray-200 text-gray-600 py-2 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={handleStatusSave} disabled={saving} className="flex-1 text-sm bg-gray-900 text-white py-2 rounded-lg hover:bg-gray-700 disabled:opacity-50">
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {roleModal && (
        <Modal title="Ubah Role" onClose={() => setRoleModal(false)}>
          <div className="space-y-4">
            {err && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{err}</div>}
            <div className="space-y-2">
              {ALL_ROLE_OPTIONS.map((r) => (
                <label key={r} className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={newRoles.includes(r)} onChange={() => toggleRole(r)}
                    className="w-4 h-4 rounded accent-gray-900" />
                  <Badge label={ROLE_LABEL[r] || r} className={ROLE_COLOR[r] || 'bg-gray-100 text-gray-600'} />
                </label>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setRoleModal(false)} className="flex-1 text-sm border border-gray-200 text-gray-600 py-2 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={handleRoleSave} disabled={saving} className="flex-1 text-sm bg-gray-900 text-white py-2 rounded-lg hover:bg-gray-700 disabled:opacity-50">
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {deleteModal && (
        <Modal title="Hapus User" onClose={() => setDeleteModal(false)}>
          <div className="space-y-4">
            {err && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{err}</div>}
            <p className="text-sm text-gray-600">
              Yakin hapus <span className="font-medium text-gray-900">"{user.name}"</span>? Tindakan ini tidak bisa dibatalkan.
            </p>
            <div className="flex gap-2">
              <button onClick={() => setDeleteModal(false)} className="flex-1 text-sm border border-gray-200 text-gray-600 py-2 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={handleDelete} disabled={saving} className="flex-1 text-sm bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 disabled:opacity-50">
                {saving ? 'Menghapus...' : 'Hapus'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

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
    <div className="flex flex-1 min-h-0">

      {/* ── Left: list ── */}
      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto bg-gray-50">
        <div className="max-w-4xl w-full mx-auto px-6 py-8 space-y-5">

          {/* Header */}
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Manajemen User</h1>
            <p className="text-sm text-gray-400 mt-0.5">{meta.total} user terdaftar</p>
          </div>

          {/* Filters */}
          <div className="flex gap-2 flex-wrap">
            <input
              type="text"
              placeholder="Cari nama / email..."
              value={searchInput}
              onChange={(e) => handleSearchInput(e.target.value)}
              className="flex-1 min-w-48 text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white outline-none focus:border-gray-400 transition-colors"
            />
            <select
              value={filterRole}
              onChange={(e) => handleFilterRole(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white outline-none focus:border-gray-400 transition-colors text-gray-700"
            >
              <option value="">Semua Role</option>
              {FILTER_ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>{ROLE_LABEL[r]}</option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => handleFilterStatus(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white outline-none focus:border-gray-400 transition-colors text-gray-700"
            >
              <option value="">Semua Status</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s} className="capitalize">{s}</option>
              ))}
            </select>
          </div>

          {/* Table */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="grid grid-cols-12 gap-3 px-5 py-3 bg-gray-50 border-b border-gray-100">
              <span className="col-span-5 text-xs font-medium text-gray-500 uppercase tracking-wider">User</span>
              <span className="col-span-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Role</span>
              <span className="col-span-2 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</span>
              <span className="col-span-2 text-xs font-medium text-gray-500 uppercase tracking-wider">Bergabung</span>
            </div>

            {loading ? (
              <p className="px-5 py-10 text-sm text-gray-400 text-center">Memuat data...</p>
            ) : error ? (
              <p className="px-5 py-10 text-sm text-red-500 text-center">{error}</p>
            ) : users.length === 0 ? (
              <p className="px-5 py-10 text-sm text-gray-400 text-center">Tidak ada user ditemukan</p>
            ) : (
              <div className="divide-y divide-gray-50">
                {users.map((u) => {
                  const uRoles = getRoleNames(u.roles)
                  const primary = getPrimaryRole(uRoles)
                  const acc = ROLE_ACCENT[primary] || ROLE_ACCENT.mahasiswa
                  const isActive = selected === u.id
                  return (
                    <button
                      key={u.id}
                      onClick={() => openDetail(u)}
                      className={`w-full grid grid-cols-12 gap-3 px-5 py-3 items-center text-left transition-colors ${isActive ? 'bg-gray-100' : 'hover:bg-gray-50'
                        }`}
                    >
                      <div className="col-span-5 flex items-center gap-3 min-w-0">
                        <div className={`w-7 h-7 rounded-full ${acc.bg} flex items-center justify-center text-xs font-medium shrink-0`}>
                          <span className={acc.text}>{initial(u.name)}</span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{u.name}</p>
                          <p className="text-xs text-gray-400 truncate">{u.email}</p>
                        </div>
                      </div>
                      <div className="col-span-3 flex flex-wrap gap-1">
                        {uRoles.slice(0, 2).map((r) => (
                          <Badge key={r} label={ROLE_LABEL[r] || r} className={ROLE_COLOR[r] || 'bg-gray-100 text-gray-600'} />
                        ))}
                      </div>
                      <div className="col-span-2">
                        <Badge label={u.status} className={STATUS_COLOR[u.status] || 'bg-gray-100 text-gray-600'} />
                      </div>
                      <div className="col-span-2">
                        <span className="text-xs text-gray-400">{formatDate(u.createdAt)}</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pb-2">
              <span className="text-xs text-gray-400">
                Halaman {page} dari {totalPages} · {meta.total} total
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Sebelumnya
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Right: detail panel ── */}
      {selected && (
        detailLoading ? (
          <div className="w-72 shrink-0 border-l border-gray-200 bg-white flex items-center justify-center">
            <p className="text-sm text-gray-400">Memuat...</p>
          </div>
        ) : detailUser ? (
          <UserDetail
            user={detailUser}
            isAdmin={isAdmin}
            onClose={closeDetail}
            onStatusChange={handleStatusChange}
            onRoleChange={handleRoleChange}
            onDelete={handleDelete}
          />
        ) : null
      )}
    </div>
  )
}