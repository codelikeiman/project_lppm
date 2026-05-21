import Sidebar from '../components/Sidebar'
import useAuthStore from '../store/authStore'
import DashboardPage from './DashboardPage'
import DashboardDosen from './DashboardDosen'
import DashboardMahasiswa from './DashboardMahasiswa'
import PeriodePage from './PeriodePage'
import UserManagementPage from './UserManagementPage'
import ProposalPage from './ProposalPage'
import ProposalDosenPage from './ProposalDosenPage'
import UndanganPage from './UndanganPage'
import ReviewTugasanPage from './ReviewTugasanPage'
import LaporanHarianPage from './LaporanHarianPage'

const ROLE_LABEL = {
  admin: 'Admin', ketua_prpm: 'Ketua PRPM', dosen: 'Dosen',
  reviewer: 'Reviewer', mahasiswa: 'Mahasiswa',
}

function getRoleNames(roles) {
  if (!roles || roles.length === 0) return []
  if (typeof roles[0] === 'string') return roles
  return roles.map((r) => r.role?.name || r.name || '')
}

export default function DashboardLayout({ page }) {
  const user = useAuthStore((s) => s.user)
  const loading = useAuthStore((s) => s.loading)

  const roleNames = getRoleNames(user?.roles)
  const primaryRole = roleNames[0] || ''
  const isAdminOrKetua = primaryRole === 'admin' || primaryRole === 'ketua_prpm'
  const isMahasiswa = primaryRole === 'mahasiswa'
  const isDosen = primaryRole === 'dosen'
  // Dosen/mahasiswa yang punya tugasan review juga dianggap reviewer di sisi UI
  const isReviewer = roleNames.includes('reviewer') || user?.hasTugasan === true

  if (!user || loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-sm text-gray-400">Memuat...</p>
        </main>
      </div>
    )
  }

  const renderContent = () => {
    if (isAdminOrKetua) {
      if (page === 'periode') return <PeriodePage />
      if (page === 'proposals') return <ProposalPage />
      if (page === 'users') return <UserManagementPage />
      return <DashboardPage />
    }

    if (isMahasiswa) {
      if (page === 'undangan') return <UndanganPage />
      if (page === 'laporan-harian') return <LaporanHarianPage />
      if (page === 'penugasan' && isReviewer) return <ReviewTugasanPage />
      return <DashboardMahasiswa />
    }

    if (isDosen) {
      if (page === 'proposal-saya') return <ProposalDosenPage />
      if (page === 'undangan') return <UndanganPage />
      // Dosen yang punya tugasan bisa akses halaman penugasan
      if (page === 'penugasan' && isReviewer) return <ReviewTugasanPage />
      return <DashboardDosen />
    }

    if (isReviewer) {
      if (page === 'penugasan') return <ReviewTugasanPage />
    }

    return (
      <main className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gray-900 mb-5">
            <span className="text-white text-xl font-bold">
              {user.name?.charAt(0)?.toUpperCase() || '?'}
            </span>
          </div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-1">Selamat datang</p>
          <h2 className="text-2xl font-semibold text-gray-900 mb-1">{user.name}</h2>
          <span className="inline-block text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full mb-3">
            {ROLE_LABEL[primaryRole] || primaryRole}
          </span>
        </div>
      </main>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar />
      {renderContent()}
    </div>
  )
}