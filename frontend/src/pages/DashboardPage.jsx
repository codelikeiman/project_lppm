import { useEffect, useState } from 'react'
import { dashboardApi } from '../api/dashboard'
import { usersApi } from '../api/users'
import { activityLogApi } from '../api/activityLog'

const STATUS_COLOR = {
  draft: 'bg-gray-100 text-gray-600',
  submitted: 'bg-blue-50 text-blue-600',
  reviewed: 'bg-yellow-50 text-yellow-600',
  approved: 'bg-green-50 text-green-600',
  rejected: 'bg-red-50 text-red-600',
  revision: 'bg-orange-50 text-orange-600',
}

const USER_STATUS_COLOR = {
  approved: 'bg-green-50 text-green-600',
  pending: 'bg-yellow-50 text-yellow-600',
  rejected: 'bg-red-50 text-red-600',
}

function StatCard({ label, value, sub, icon }) {
  return (
    <article className="h-full rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
            {label}
          </p>
          <p className="text-3xl font-semibold text-gray-900 tabular-nums">
            {value ?? '—'}
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-400">
          <span aria-hidden="true">{icon}</span>
        </div>
      </div>

      {sub && (
        <p className="mt-4 text-base leading-relaxed text-gray-600">
          {sub}
        </p>
      )}
    </article>
  )
}

function Section({ title, children, action }) {
  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <header className="flex flex-col gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </header>

      <div>{children}</div>
    </section>
  )
}

function Badge({ label, className }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${className}`}
    >
      {label}
    </span>
  )
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAll() {
      try {
        const [statsRes, usersRes, logsRes] = await Promise.all([
          dashboardApi.getStats(),
          usersApi.getAll({ limit: 8 }),
          activityLogApi.getAll({ limit: 10 }),
        ])
        setStats(statsRes.data.data)
        setUsers(usersRes.data.data || [])
        setLogs(logsRes.data.data || [])
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  if (loading) {
    return (
      <main className="flex flex-1 items-center justify-center bg-gray-50 px-6 py-10">
        <p className="text-base text-gray-500">Memuat data...</p>
      </main>
    )
  }

  return (
    <main className="flex-1 overflow-auto bg-gray-50">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Header utama dashboard */}
        <header className="rounded-2xl border border-gray-200 bg-white px-6 py-6 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                Dashboard Sistem
              </p>
              <h1 className="mt-2 text-3xl font-semibold text-gray-900">
                Ringkasan PRPM
              </h1>
              <p className="mt-3 text-base leading-relaxed text-gray-600">
                Pantau proposal, status penilaian, aktivitas sistem, dan data pengguna
                dalam satu tampilan yang ringkas dan mudah dipahami.
              </p>
            </div>

            <aside className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-auto">
              <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                <p className="text-sm font-medium text-gray-500">Periode Aktif</p>
                <p className="mt-1 text-2xl font-semibold text-gray-900 tabular-nums">
                  {stats?.periodeAktif?.length || 0}
                </p>
              </div>
              <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                <p className="text-sm font-medium text-gray-500">Aktivitas Tercatat</p>
                <p className="mt-1 text-2xl font-semibold text-gray-900 tabular-nums">
                  {logs.length}
                </p>
              </div>
            </aside>
          </div>
        </header>

        {/* Ringkasan statistik utama */}
        <section aria-labelledby="ringkasan-statistik" className="space-y-4">
          <div>
            <h2 id="ringkasan-statistik" className="text-lg font-semibold text-gray-900">
              Ringkasan Utama
            </h2>
            <p className="mt-1 text-base text-gray-600">
              Informasi inti yang paling perlu dipantau pada halaman ini.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Proposal"
              value={stats?.totalProposal}
              sub={`${stats?.periodeAktif?.length || 0} periode aktif`}
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              }
            />

            <StatCard
              label="Total User"
              value={stats?.users?.total}
              sub={`${stats?.users?.dosen} dosen · ${stats?.users?.reviewer} reviewer`}
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              }
            />

            <StatCard
              label="Disetujui"
              value={stats?.perStatus?.find((s) => s.status === 'approved')?.count || 0}
              sub="Proposal approved"
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              }
            />

            <StatCard
              label="Menunggu Review"
              value={stats?.perStatus?.find((s) => s.status === 'submitted')?.count || 0}
              sub="Proposal submitted"
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              }
            />
          </div>
        </section>

        {/* Distribusi status proposal */}
        {stats?.perStatus?.length > 0 && (
          <Section title="Status Proposal">
            <div className="px-5 py-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {stats.perStatus.map((s) => (
                  <article
                    key={s.status}
                    className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-4 py-4"
                  >
                    <div className="space-y-2">
                      <p className="text-sm font-medium uppercase tracking-wide text-gray-500">
                        Status
                      </p>
                      <Badge
                        label={s.status}
                        className={STATUS_COLOR[s.status] || 'bg-gray-100 text-gray-600'}
                      />
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-500">Jumlah</p>
                      <p className="mt-1 text-2xl font-semibold text-gray-900 tabular-nums">
                        {s.count}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </Section>
        )}

        {/* Area data pendukung */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <Section title="User Terdaftar">
            {users.length === 0 ? (
              <div className="px-5 py-6">
                <p className="text-base text-gray-500">Belum ada data</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {users.map((u) => (
                  <article
                    key={u.id}
                    className="flex flex-col gap-4 px-5 py-4 transition-colors duration-200 hover:bg-gray-50 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 text-base font-semibold text-gray-600">
                        {u.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>

                      <div className="min-w-0">
                        <p className="text-base font-semibold leading-relaxed text-gray-900">
                          {u.name}
                        </p>
                        <p className="mt-1 break-all text-base leading-relaxed text-gray-600">
                          {u.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                      {u.roles?.slice(0, 1).map((r, i) => {
                        const name = typeof r === 'string' ? r : r.role?.name || r.name || ''
                        return (
                          <Badge
                            key={i}
                            label={name}
                            className="bg-gray-100 text-gray-600"
                          />
                        )
                      })}

                      <Badge
                        label={u.status}
                        className={USER_STATUS_COLOR[u.status] || 'bg-gray-100 text-gray-600'}
                      />
                    </div>
                  </article>
                ))}
              </div>
            )}
          </Section>

          <Section title="Aktivitas Terbaru">
            {logs.length === 0 ? (
              <div className="px-5 py-6">
                <p className="text-base text-gray-500">Belum ada aktivitas</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {logs.map((log) => (
                  <article
                    key={log.id}
                    className="px-5 py-4 transition-colors duration-200 hover:bg-gray-50"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-base leading-relaxed text-gray-900">
                          <span className="font-semibold">{log.user?.name || 'System'}</span>
                          {' — '}
                          <span className="text-gray-600">{log.action}</span>
                        </p>

                        {log.description && (
                          <p className="mt-2 text-base leading-relaxed text-gray-500">
                            {log.description}
                          </p>
                        )}
                      </div>

                      <div className="shrink-0">
                        <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-500">
                          {new Date(log.createdAt).toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                          })}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </Section>
        </section>

        {/* Periode aktif sebagai blok informasi akademik */}
        {stats?.periodeAktif?.length > 0 && (
          <Section title="Periode Aktif">
            <div className="px-5 py-5">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {stats.periodeAktif.map((p) => (
                  <article
                    key={p.id}
                    className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-base font-semibold leading-relaxed text-gray-900">
                          {p.nama}
                        </p>
                        <p className="mt-1 text-base text-gray-600">{p.tahun}</p>
                      </div>

                      <div className="shrink-0">
                        <Badge label={p.jenis} className="bg-blue-50 text-blue-600" />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </Section>
        )}
      </div>
    </main>
  )
}