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
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</span>
        <span className="text-gray-300">{icon}</span>
      </div>
      <p className="text-2xl font-semibold text-gray-900">{value ?? '—'}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}

function Section({ title, children, action }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  )
}

function Badge({ label, className }) {
  return (
    <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${className}`}>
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
      <div className="flex-1 flex items-center justify-center">
        <p className="text-sm text-gray-400">Memuat data...</p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-auto bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-400 mt-0.5">Ringkasan sistem PRPM</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Total Proposal"
            value={stats?.totalProposal}
            sub={`${stats?.periodeAktif?.length || 0} periode aktif`}
            icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
          />
          <StatCard
            label="Total User"
            value={stats?.users?.total}
            sub={`${stats?.users?.dosen} dosen · ${stats?.users?.reviewer} reviewer`}
            icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
          />
          <StatCard
            label="Disetujui"
            value={stats?.perStatus?.find(s => s.status === 'approved')?.count || 0}
            sub="Proposal approved"
            icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          />
          <StatCard
            label="Menunggu Review"
            value={stats?.perStatus?.find(s => s.status === 'submitted')?.count || 0}
            sub="Proposal submitted"
            icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          />
        </div>

        {/* Status breakdown */}
        {stats?.perStatus?.length > 0 && (
          <Section title="Status Proposal">
            <div className="px-5 py-4 flex flex-wrap gap-3">
              {stats.perStatus.map((s) => (
                <div key={s.status} className="flex items-center gap-2">
                  <Badge label={s.status} className={STATUS_COLOR[s.status] || 'bg-gray-100 text-gray-600'} />
                  <span className="text-sm font-medium text-gray-700">{s.count}</span>
                </div>
              ))}
            </div>
          </Section>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

          {/* User terbaru */}
          <Section title="User Terdaftar">
            <div className="divide-y divide-gray-50">
              {users.length === 0 && (
                <p className="px-5 py-4 text-sm text-gray-400">Belum ada data</p>
              )}
              {users.map((u) => (
                <div key={u.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-600">
                      {u.name?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{u.name}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {u.roles?.slice(0, 1).map((r, i) => {
                      const name = typeof r === 'string' ? r : r.role?.name || r.name || ''
                      return <Badge key={i} label={name} className="bg-gray-100 text-gray-600" />
                    })}
                    <Badge
                      label={u.status}
                      className={USER_STATUS_COLOR[u.status] || 'bg-gray-100 text-gray-600'}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* Activity Log */}
          <Section title="Aktivitas Terbaru">
            <div className="divide-y divide-gray-50">
              {logs.length === 0 && (
                <p className="px-5 py-4 text-sm text-gray-400">Belum ada aktivitas</p>
              )}
              {logs.map((log) => (
                <div key={log.id} className="px-5 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm text-gray-900">
                        <span className="font-medium">{log.user?.name || 'System'}</span>
                        {' — '}
                        <span className="text-gray-600">{log.action}</span>
                      </p>
                      {log.description && (
                        <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{log.description}</p>
                      )}
                    </div>
                    <span className="text-xs text-gray-300 whitespace-nowrap shrink-0">
                      {new Date(log.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Section>

        </div>

        {/* Periode Aktif */}
        {stats?.periodeAktif?.length > 0 && (
          <Section title="Periode Aktif">
            <div className="px-5 py-4 flex flex-wrap gap-2">
              {stats.periodeAktif.map((p) => (
                <div key={p.id} className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                  <span className="text-sm font-medium text-gray-900">{p.nama}</span>
                  <span className="text-xs text-gray-400">{p.tahun}</span>
                  <Badge label={p.jenis} className="bg-blue-50 text-blue-600" />
                </div>
              ))}
            </div>
          </Section>
        )}

      </div>
    </div>
  )
}
