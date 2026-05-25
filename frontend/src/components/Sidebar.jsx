import { NavLink, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import useAuthStore from '../store/authStore'
import { proposalDosenApi } from '../api/Proposaldosen'
import NotificationBell from './NotificationBell'

const ROLE_LABEL = {
  admin: 'Admin',
  ketua_prpm: 'Ketua PRPM',
  dosen: 'Dosen',
  reviewer: 'Reviewer',
  mahasiswa: 'Mahasiswa',
}

const NAV_ITEMS = [
  {
    path: '/dashboard', label: 'Dashboard', icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    )
  },
]

const ADMIN_NAV_ITEMS = [
  {
    path: '/periode', label: 'Periode', icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    )
  },
  {
    path: '/users', label: 'User', icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    )
  },
  // ← BARU: Menu Export Laporan
  {
    path: '/export', label: 'Export Laporan', icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    )
  },
]

const DOSEN_NAV_ITEMS = [
  {
    path: '/proposal-saya', label: 'Proposal Saya', icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    )
  },
  {
    path: '/undangan', label: 'Undangan Tim', badge: true, icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
]

const MAHASISWA_NAV_ITEMS = [
  {
    path: '/undangan', label: 'Undangan Tim', badge: true, icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    path: '/laporan-harian', label: 'Laporan Harian', icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    )
  },
]

const REVIEWER_NAV_ITEMS = [
  {
    path: '/penugasan', label: 'Penugasan Review', icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    )
  },
]

function getRoleNames(roles) {
  if (!roles || roles.length === 0) return []
  if (typeof roles[0] === 'string') return roles
  return roles.map(r => r.role?.name || r.name || '')
}

// Dipanggil dari UndanganPage setelah user respond, agar badge langsung update
export function refreshInvitationBadge() {
  window.dispatchEvent(new CustomEvent('invitation-badge-refresh'))
}

export default function Sidebar() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const [pendingCount, setPendingCount] = useState(0)

  const roleNames = getRoleNames(user?.roles)
  const primaryRole = roleNames[0] || 'user'
  const isAdminOrKetua = primaryRole === 'admin' || primaryRole === 'ketua_prpm'
  const isMahasiswa = primaryRole === 'mahasiswa'
  const isDosen = primaryRole === 'dosen'
  const isDosenOrMahasiswa = isDosen || isMahasiswa
  const isReviewer = roleNames.includes('reviewer') || user?.hasTugasan === true

  useEffect(() => {
    if (!isDosenOrMahasiswa) return

    const fetchCount = () => {
      proposalDosenApi.getMyInvitations()
        .then(res => {
          const count = (res.data.data || []).filter(i => i.statusUndangan === 'pending').length
          setPendingCount(count)
        })
        .catch(() => { })
    }

    fetchCount()

    window.addEventListener('invitation-badge-refresh', fetchCount)
    return () => window.removeEventListener('invitation-badge-refresh', fetchCount)
  }, [isDosenOrMahasiswa])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const allNavItems = [
    ...NAV_ITEMS,
    ...(isAdminOrKetua ? ADMIN_NAV_ITEMS : []),
    ...(isDosen ? DOSEN_NAV_ITEMS : []),
    ...(isMahasiswa ? MAHASISWA_NAV_ITEMS : []),
    ...(isReviewer ? REVIEWER_NAV_ITEMS : []),
  ]

  return (
    <aside className="w-72 h-screen bg-white border-r border-gray-200 flex shrink-0 flex-col">

      {/* Header brand: dibuat lebih formal dan mudah dikenali */}
      <header className="border-b border-gray-100 px-5 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-900">
            <span className="text-base font-bold text-white">P</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-lg font-semibold text-gray-900 leading-snug">LPPM</p>
            <p className="text-sm text-gray-500 leading-relaxed">Sistem Pengelolaan Proposal</p>
          </div>
          <NotificationBell />
        </div>
      </header>

      {/* Informasi singkat pengguna di bagian atas agar konteks peran langsung terlihat */}
      <section className="border-b border-gray-100 px-5 py-5">
        <p className="text-sm font-medium text-gray-500">Pengguna Aktif</p>
        <p className="mt-2 text-base font-semibold text-gray-900 leading-relaxed truncate">
          {user?.name || '—'}
        </p>
        <p className="mt-1 text-sm text-gray-600 leading-relaxed">
          {ROLE_LABEL[primaryRole] || primaryRole}
        </p>
      </section>

      {/* Navigasi utama dengan area klik lebih besar dan label lebih jelas */}
      <nav aria-label="Navigasi utama" className="flex-1 px-4 py-5">
        <div className="mb-3 px-2">
          <p className="text-sm font-semibold text-gray-500">Menu Navigasi</p>
        </div>

        <div className="space-y-2">
          {allNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                [
                  'group flex min-h-[48px] items-center gap-3 rounded-xl px-4 py-3 text-base leading-relaxed transition-colors duration-200',
                  isActive
                    ? 'bg-gray-100 text-gray-900 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                ].join(' ')
              }
            >
              <span className="shrink-0 text-current">
                {item.icon}
              </span>

              <span className="flex-1 truncate">{item.label}</span>

              {item.badge && pendingCount > 0 && (
                <span className="shrink-0 rounded-full bg-yellow-400 px-2 py-1 text-sm font-semibold text-white leading-none">
                  {pendingCount}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Footer akun dan aksi logout */}
      <section className="border-t border-gray-100 px-4 py-5">
        <NavLink
          to="/profil"
          className={({ isActive }) =>
            `block rounded-xl px-4 py-4 transition-colors ${
              isActive ? 'bg-gray-100' : 'bg-gray-50 hover:bg-gray-100'
            }`
          }
        >
          <p className="text-sm font-medium text-gray-500">Akun</p>
          <p className="mt-2 text-base font-semibold text-gray-900 leading-relaxed truncate">
            {user?.name || '—'}
          </p>
          <p className="mt-1 text-sm text-gray-600 leading-relaxed">
            Role: {ROLE_LABEL[primaryRole] || primaryRole}
          </p>
        </NavLink>

        <button
          onClick={handleLogout}
          className="mt-3 flex min-h-[48px] w-full items-center gap-3 rounded-xl px-4 py-3 text-base text-gray-700 transition-colors duration-200 hover:bg-red-50 hover:text-red-600"
        >
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span>Keluar dari Sistem</span>
        </button>
      </section>
    </aside>
  )
}
