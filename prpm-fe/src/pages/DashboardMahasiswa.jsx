import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { laporanHarianApi } from '../api/laporanHarian'
import { proposalDosenApi } from '../api/Proposaldosen'
import useAuthStore from '../store/authStore'

const STATUS_CONFIG = {
    draft: { label: 'Draft', bg: 'bg-gray-100', text: 'text-gray-600' },
    diajukan: { label: 'Diajukan', bg: 'bg-blue-50', text: 'text-blue-600' },
    disetujui: { label: 'Disetujui', bg: 'bg-green-50', text: 'text-green-600' },
    revisi: { label: 'Revisi', bg: 'bg-orange-50', text: 'text-orange-600' },
    ditolak: { label: 'Ditolak', bg: 'bg-red-50', text: 'text-red-600' },
}

function Badge({ status }) {
    const cfg = STATUS_CONFIG[status] || { label: status, bg: 'bg-gray-100', text: 'text-gray-600' }
    return (
        <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>
            {cfg.label}
        </span>
    )
}

function formatDate(dateStr) {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function DashboardMahasiswa() {
    const user = useAuthStore((s) => s.user)
    const [myProposals, setMyProposals] = useState([])
    const [invitations, setInvitations] = useState([])
    const [allLaporan, setAllLaporan] = useState([]) // laporan dari semua proposal
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchAll() {
            try {
                const [proposalRes, invRes] = await Promise.all([
                    laporanHarianApi.getMyProposals(),
                    proposalDosenApi.getMyInvitations(),
                ])
                const proposals = proposalRes.data.data || []
                setMyProposals(proposals)

                const pending = (invRes.data.data || []).filter(i => i.statusUndangan === 'pending')
                setInvitations(pending)

                // Ambil laporan terbaru dari tiap proposal (maksimal 3 proposal pertama)
                const laporanPromises = proposals.slice(0, 3).map(p =>
                    laporanHarianApi.getByProposal(p.id)
                        .then(r => (r.data.data || []).map(l => ({ ...l, proposalJudul: p.judul })))
                        .catch(() => [])
                )
                const laporanResults = await Promise.all(laporanPromises)
                const flat = laporanResults.flat().sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))
                setAllLaporan(flat.slice(0, 6))
            } catch (e) {
                console.error(e)
            } finally {
                setLoading(false)
            }
        }
        fetchAll()
    }, [])

    const displayName = user?.fullName || user?.name || 'Mahasiswa'
    const now = new Date()
    const greeting = now.getHours() < 11 ? 'Selamat pagi' : now.getHours() < 15 ? 'Selamat siang' : now.getHours() < 18 ? 'Selamat sore' : 'Selamat malam'

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
                <p className="text-sm text-gray-400">Memuat data...</p>
            </div>
        )
    }

    const activeProposals = myProposals.filter(p => p.status === 'disetujui')
    const totalLaporan = allLaporan.length

    return (
        <div className="flex-1 overflow-auto bg-gray-50">
            <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-1">{greeting}</p>
                        <h1 className="text-xl font-semibold text-gray-900">{displayName} 👋</h1>
                        <p className="text-sm text-gray-400 mt-0.5">Ringkasan keterlibatan Anda dalam penelitian</p>
                    </div>
                    <Link
                        to="/laporan-harian"
                        className="flex items-center gap-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                        </svg>
                        Isi Laporan
                    </Link>
                </div>

                {/* Banner undangan pending */}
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
                                <p className="text-xs text-yellow-600">Konfirmasi keikutsertaan untuk mulai berkontribusi</p>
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
                <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white border border-gray-200 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Proposal Bergabung</span>
                            <svg className="w-4 h-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <p className="text-2xl font-semibold text-gray-900">{myProposals.length}</p>
                        <p className="text-xs text-gray-400 mt-1">{activeProposals.length} aktif / disetujui</p>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Laporan Dibuat</span>
                            <svg className="w-4 h-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                            </svg>
                        </div>
                        <p className="text-2xl font-semibold text-gray-900">{totalLaporan}</p>
                        <p className="text-xs text-gray-400 mt-1">Dari {myProposals.length > 0 ? Math.min(3, myProposals.length) : 0} proposal terakhir</p>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Undangan</span>
                            <svg className="w-4 h-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                        </div>
                        <p className={`text-2xl font-semibold ${invitations.length > 0 ? 'text-yellow-600' : 'text-gray-900'}`}>
                            {invitations.length}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">Menunggu konfirmasi</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">

                    {/* Proposal yang diikuti */}
                    <div className="lg:col-span-3 bg-white border border-gray-200 rounded-xl overflow-hidden">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                            <h3 className="text-sm font-semibold text-gray-900">Proposal yang Diikuti</h3>
                            <Link to="/laporan-harian" className="text-xs text-gray-400 hover:text-gray-600 transition-colors">
                                Laporan harian →
                            </Link>
                        </div>
                        {myProposals.length === 0 ? (
                            <div className="px-5 py-10 text-center">
                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                                    <svg className="w-5 h-5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </div>
                                <p className="text-sm text-gray-400">Belum ada proposal yang diikuti</p>
                                <p className="text-xs text-gray-400 mt-1">Tunggu undangan dari dosen pengusul</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-50">
                                {myProposals.map((p) => (
                                    <div key={p.id} className="px-5 py-3 hover:bg-gray-50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">{p.judul}</p>
                                                <p className="text-xs text-gray-400 mt-0.5">
                                                    Pengusul: {p.pengusul?.fullName || p.pengusul?.name || '—'}
                                                    {p.periode ? ` · ${p.periode.nama}` : ''}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0">
                                                <span className="text-xs text-gray-400 capitalize">{p.peran}</span>
                                                <Badge status={p.status} />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Laporan terbaru + Quick links */}
                    <div className="lg:col-span-2 space-y-4">

                        {/* Laporan harian terbaru */}
                        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                                <h3 className="text-sm font-semibold text-gray-900">Laporan Terbaru</h3>
                                <Link to="/laporan-harian" className="text-xs text-gray-400 hover:text-gray-600 transition-colors">
                                    Lihat semua →
                                </Link>
                            </div>
                            {allLaporan.length === 0 ? (
                                <div className="px-5 py-6 text-center">
                                    <svg className="w-7 h-7 text-gray-200 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                    <p className="text-xs text-gray-400">Belum ada laporan</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-50">
                                    {allLaporan.map((l) => (
                                        <div key={l.id} className="px-5 py-3">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-medium text-gray-800 line-clamp-2">{l.kegiatan}</p>
                                                    <p className="text-xs text-gray-400 mt-0.5 truncate">{l.proposalJudul}</p>
                                                </div>
                                                <span className="text-xs text-gray-300 whitespace-nowrap shrink-0">{formatDate(l.tanggal)}</span>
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
                                    { to: '/laporan-harian', label: 'Laporan Harian', icon: '📋' },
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