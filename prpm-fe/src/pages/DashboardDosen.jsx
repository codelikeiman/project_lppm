import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { proposalDosenApi } from '../api/Proposaldosen'
import useAuthStore from '../store/authStore'

const STATUS_CONFIG = {
    draft: { label: 'Draft', bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400' },
    diajukan: { label: 'Diajukan', bg: 'bg-blue-50', text: 'text-blue-600', dot: 'bg-blue-500' },
    disetujui: { label: 'Disetujui', bg: 'bg-green-50', text: 'text-green-600', dot: 'bg-green-500' },
    revisi: { label: 'Revisi', bg: 'bg-orange-50', text: 'text-orange-600', dot: 'bg-orange-500' },
    ditolak: { label: 'Ditolak', bg: 'bg-red-50', text: 'text-red-600', dot: 'bg-red-500' },
}

function StatCard({ label, value, color, icon }) {
    return (
        <div className={`rounded-xl p-4 border ${color}`}>
            <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium opacity-70 uppercase tracking-wider">{label}</span>
                <span className="opacity-50">{icon}</span>
            </div>
            <p className="text-2xl font-semibold">{value ?? '—'}</p>
        </div>
    )
}

function Badge({ status }) {
    const cfg = STATUS_CONFIG[status] || { label: status, bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400' }
    return (
        <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
        </span>
    )
}

export default function DashboardDosen() {
    const user = useAuthStore((s) => s.user)
    const [stats, setStats] = useState(null)
    const [proposals, setProposals] = useState([])
    const [invitations, setInvitations] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchAll() {
            try {
                const [statsRes, proposalRes, invRes] = await Promise.all([
                    proposalDosenApi.getStats(),
                    proposalDosenApi.getAll({ limit: 5 }),
                    proposalDosenApi.getMyInvitations(),
                ])
                setStats(statsRes.data.data)
                setProposals(proposalRes.data.data || [])
                const pending = (invRes.data.data || []).filter(i => i.statusUndangan === 'pending')
                setInvitations(pending)
            } catch (e) {
                console.error(e)
            } finally {
                setLoading(false)
            }
        }
        fetchAll()
    }, [])

    const displayName = user?.fullName || user?.name || 'Dosen'
    const now = new Date()
    const greeting = now.getHours() < 11 ? 'Selamat pagi' : now.getHours() < 15 ? 'Selamat siang' : now.getHours() < 18 ? 'Selamat sore' : 'Selamat malam'

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
                <p className="text-sm text-gray-400">Memuat data...</p>
            </div>
        )
    }

    const recentProposals = proposals.slice(0, 5)
    const needsAttention = proposals.filter(p => p.status === 'revisi' || p.status === 'draft')

    return (
        <div className="flex-1 overflow-auto bg-gray-50">
            <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-1">{greeting}</p>
                        <h1 className="text-xl font-semibold text-gray-900">{displayName} 👋</h1>
                        <p className="text-sm text-gray-400 mt-0.5">Berikut ringkasan proposal penelitian Anda</p>
                    </div>
                    <Link
                        to="/proposal-saya"
                        className="flex items-center gap-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                        </svg>
                        Buat Proposal
                    </Link>
                </div>

                {/* Undangan pending — alert banner */}
                {invitations.length > 0 && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-full bg-yellow-400 flex items-center justify-center shrink-0">
                                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-yellow-800">
                                    {invitations.length} undangan tim menunggu respons Anda
                                </p>
                                <p className="text-xs text-yellow-600">Silakan konfirmasi keikutsertaan Anda</p>
                            </div>
                        </div>
                        <Link
                            to="/undangan"
                            className="text-xs font-medium text-yellow-700 bg-yellow-100 hover:bg-yellow-200 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                        >
                            Lihat Undangan →
                        </Link>
                    </div>
                )}

                {/* Stat cards */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    <StatCard
                        label="Total"
                        value={stats?.total ?? 0}
                        color="bg-white border-gray-200 text-gray-900"
                        icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
                    />
                    <StatCard
                        label="Draft"
                        value={stats?.draft ?? 0}
                        color="bg-white border-gray-200 text-gray-600"
                        icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>}
                    />
                    <StatCard
                        label="Diajukan"
                        value={stats?.diajukan ?? 0}
                        color="bg-blue-50 border-blue-100 text-blue-700"
                        icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>}
                    />
                    <StatCard
                        label="Disetujui"
                        value={stats?.disetujui ?? 0}
                        color="bg-green-50 border-green-100 text-green-700"
                        icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                    />
                    <StatCard
                        label="Revisi"
                        value={stats?.revisi ?? 0}
                        color="bg-orange-50 border-orange-100 text-orange-700"
                        icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>}
                    />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">

                    {/* Daftar Proposal terbaru */}
                    <div className="lg:col-span-3 bg-white border border-gray-200 rounded-xl overflow-hidden">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                            <h3 className="text-sm font-semibold text-gray-900">Proposal Saya</h3>
                            <Link to="/proposal-saya" className="text-xs text-gray-400 hover:text-gray-600 transition-colors">
                                Lihat semua →
                            </Link>
                        </div>
                        {recentProposals.length === 0 ? (
                            <div className="px-5 py-10 text-center">
                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                                    <svg className="w-5 h-5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <p className="text-sm text-gray-400">Belum ada proposal</p>
                                <Link to="/proposal-saya" className="inline-block mt-2 text-xs font-medium text-gray-600 underline underline-offset-2">
                                    Buat proposal pertama Anda
                                </Link>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-50">
                                {recentProposals.map((p) => (
                                    <div key={p.id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-900 truncate">{p.judul}</p>
                                            <p className="text-xs text-gray-400 mt-0.5">{p.jenis} · {p.periode?.nama || 'Belum ada periode'}</p>
                                        </div>
                                        <Badge status={p.status} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Perlu Perhatian + Quick Links */}
                    <div className="lg:col-span-2 space-y-4">

                        {/* Perlu tindakan */}
                        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                            <div className="px-5 py-4 border-b border-gray-100">
                                <h3 className="text-sm font-semibold text-gray-900">Perlu Tindakan</h3>
                            </div>
                            {needsAttention.length === 0 ? (
                                <div className="px-5 py-6 text-center">
                                    <svg className="w-7 h-7 text-green-400 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <p className="text-xs text-gray-400">Semua beres!</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-50">
                                    {needsAttention.slice(0, 4).map((p) => (
                                        <div key={p.id} className="px-5 py-3">
                                            <div className="flex items-start gap-2">
                                                <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${p.status === 'revisi' ? 'bg-orange-400' : 'bg-gray-300'}`} />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-medium text-gray-800 truncate">{p.judul}</p>
                                                    <p className="text-xs text-gray-400 mt-0.5">
                                                        {p.status === 'revisi' ? 'Ada catatan revisi' : 'Draft belum diajukan'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Quick Links */}
                        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                            <div className="px-5 py-4 border-b border-gray-100">
                                <h3 className="text-sm font-semibold text-gray-900">Menu Cepat</h3>
                            </div>
                            <div className="p-3 grid grid-cols-2 gap-2">
                                {[
                                    { to: '/proposal-saya', label: 'Proposal Saya', icon: '📄' },
                                    { to: '/undangan', label: 'Undangan Tim', icon: '👥' },
                                ].map((item) => (
                                    <Link
                                        key={item.to}
                                        to={item.to}
                                        className="flex flex-col items-center gap-1.5 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors text-center"
                                    >
                                        <span className="text-lg">{item.icon}</span>
                                        <span className="text-xs font-medium text-gray-700">{item.label}</span>
                                    </Link>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    )
}