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
import ProfilePage from './ProfilePage'
import ExportPage from './ExportPage' // ← BARU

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
      <div className="flex h-screen overflow-hidden bg-gray-50">
        <Sidebar />

        {/* Area loading utama dibuat lebih lega dan formal */}
        <main className="flex flex-1 items-center justify-center overflow-y-auto">
          <section className="w-full max-w-2xl px-6 py-10 sm:px-8 lg:px-10">
            <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm sm:p-10">
              <div className="mx-auto max-w-lg text-center">
                <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-900">
                  <span className="text-lg font-semibold text-white">...</span>
                </div>

                <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">
                  Sistem sedang memuat
                </p>
                <h1 className="mb-3 text-2xl font-semibold leading-tight text-gray-900">
                  Menyiapkan dashboard Anda
                </h1>
                <p className="text-base leading-relaxed text-gray-600">
                  Mohon tunggu sebentar. Data akun dan akses halaman sedang
                  dipersiapkan agar tampilan sesuai dengan peran pengguna.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>
    )
  }

  const renderContent = () => {
    if (page === 'profil') return <ProfilePage />

    if (isAdminOrKetua) {
      if (page === 'periode') return <PeriodePage />
      if (page === 'proposals') return <ProposalPage />
      if (page === 'users') return <UserManagementPage />
      if (page === 'export') return <ExportPage /> // ← BARU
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
      <main className="flex flex-1 items-center justify-center overflow-y-auto bg-gray-50">
        <section className="w-full max-w-3xl px-6 py-10 sm:px-8 lg:px-10">
          <article className="rounded-2xl border border-gray-200 bg-white shadow-sm">
            <header className="border-b border-gray-100 px-6 py-6 sm:px-8">
              <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">
                Informasi Pengguna
              </p>
              <h1 className="text-2xl font-semibold leading-tight text-gray-900">
                Akses halaman belum tersedia
              </h1>
              <p className="mt-3 text-base leading-relaxed text-gray-600">
                Akun Anda berhasil dikenali, tetapi halaman yang dipilih belum
                memiliki tampilan khusus untuk peran ini.
              </p>
            </header>

            <div className="px-6 py-8 sm:px-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gray-900">
                  <span className="text-2xl font-bold text-white">
                    {user.name?.charAt(0)?.toUpperCase() || '?'}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="mb-2 text-sm font-medium uppercase tracking-wide text-gray-500">
                    Selamat datang
                  </p>
                  <h2 className="break-words text-2xl font-semibold leading-tight text-gray-900">
                    {user.name}
                  </h2>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center rounded-full bg-gray-100 px-4 py-2 text-base font-medium text-gray-700">
                      {ROLE_LABEL[primaryRole] || primaryRole}
                    </span>

                    {isReviewer && (
                      <span className="inline-flex items-center rounded-full bg-gray-100 px-4 py-2 text-base font-medium text-gray-700">
                        Memiliki akses penugasan review
                      </span>
                    )}
                  </div>

                  <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-5">
                    <p className="text-base leading-relaxed text-gray-700">
                      Silakan lanjutkan melalui menu di sidebar untuk membuka
                      halaman yang tersedia sesuai hak akses akun Anda.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </section>
      </main>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar />

      {/* Wrapper konten agar area utama konsisten, tenang, dan mudah dipindai */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-gray-50">
        <section className="min-h-0 flex-1 overflow-y-auto">
          {renderContent()}
        </section>
      </main>
    </div>
  )
}
