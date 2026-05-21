import { useEffect, useState, useCallback } from 'react'
import { proposalDosenApi } from '../api/Proposaldosen'
import { StatCard, Badge } from './ProposalDosen/components'
import { ProposalDetailModal } from './ProposalDosen/ProposalDetailModal'
import { ProposalFormModal } from './ProposalDosen/ProposalFormModal'
import { UndanganSection } from './ProposalDosen/UndanganSection'
import { JENIS_LABEL, STATUS_LABEL, STATUS_COLOR } from './ProposalDosen/constants'

// ── Halaman Utama ─────────────────────────────────────────────────────────────

export default function ProposalDosenPage() {
    const [tab, setTab] = useState('proposal')  // 'proposal' | 'undangan'
    const [proposals, setProposals] = useState([])
    const [total, setTotal] = useState(0)
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const [invitationCount, setInvitationCount] = useState(0)

    const [search, setSearch] = useState('')
    const [filterStatus, setFilterStatus] = useState('')
    const [filterJenis, setFilterJenis] = useState('')
    const [page, setPage] = useState(1)
    const limit = 10

    const [selectedId, setSelectedId] = useState(null)
    const [editData, setEditData] = useState(null)
    const [showCreate, setShowCreate] = useState(false)
    const [deleting, setDeleting] = useState(null)

    // Fetch proposal list & stats saja — invitation dipisah agar tidak boros request
    const fetchAll = useCallback(() => {
        setLoading(true)
        const params = { page, limit }
        if (search) params.search = search
        if (filterStatus) params.status = filterStatus
        if (filterJenis) params.jenis = filterJenis
        Promise.all([
            proposalDosenApi.getAll(params),
            proposalDosenApi.getStats(),
        ])
            .then(([listRes, statsRes]) => {
                setProposals(listRes.data.data || [])
                setTotal(listRes.data.meta?.total || 0)
                setStats(statsRes.data.data)
            })
            .catch((e) => console.error(e))
            .finally(() => setLoading(false))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, search, filterStatus, filterJenis])

    // Fetch invitation count sekali saat mount — terpisah dari fetchAll
    useEffect(() => {
        proposalDosenApi.getMyInvitations()
            .then(res => {
                const pending = (res.data.data || []).filter(i => i.statusUndangan === 'pending').length
                setInvitationCount(pending)
            })
            .catch(() => { })
    }, [])

    useEffect(() => { fetchAll() }, [page, search, filterStatus, filterJenis]) // eslint-disable-line

    const handleDelete = async (id) => {
        if (!confirm('Hapus proposal ini?')) return
        setDeleting(id)
        try {
            await proposalDosenApi.delete(id)
            fetchAll()
        } catch (e) {
            alert(e.response?.data?.message || 'Gagal menghapus proposal.')
        } finally {
            setDeleting(null)
        }
    }

    const totalPages = Math.ceil(total / limit)

    return (
        <div className="flex-1 overflow-auto bg-gray-50">
            <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-lg font-semibold text-gray-900">Proposal</h1>
                        <p className="text-sm text-gray-400 mt-0.5">Kelola proposal penelitian dan pengabdian</p>
                    </div>
                    {tab === 'proposal' && (
                        <div className="flex items-center gap-2">
                            <a
                                href="/template-proposal.docx"
                                download="Template_Proposal.docx"
                                className="flex items-center gap-1.5 text-sm px-4 py-2 rounded-lg bg-gray-900 text-white hover:bg-gray-700 transition-colors font-medium"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 16v-8m0 8l-3-3m3 3l3-3M4 20h16" />
                                </svg>
                                Download Template
                            </a>
                            <button onClick={() => setShowCreate(true)}
                                className="flex items-center gap-1.5 text-sm px-4 py-2 rounded-lg bg-gray-900 text-white hover:bg-gray-700 transition-colors font-medium">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                                </svg>
                                Buat Proposal
                            </button>
                        </div>
                    )}
                </div>

                {/* Tab */}
                <div className="flex gap-0 border-b border-gray-200">
                    <button
                        onClick={() => setTab('proposal')}
                        className={`text-sm font-medium px-4 py-2.5 border-b-2 transition-colors ${tab === 'proposal' ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                    >
                        Proposal Saya
                    </button>
                    <button
                        onClick={() => setTab('undangan')}
                        className={`text-sm font-medium px-4 py-2.5 border-b-2 transition-colors flex items-center gap-1.5 ${tab === 'undangan' ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                    >
                        Undangan Tim
                        {invitationCount > 0 && (
                            <span className="text-xs font-medium bg-blue-500 text-white rounded-full px-1.5 py-0.5 leading-none">
                                {invitationCount}
                            </span>
                        )}
                    </button>
                </div>

                {/* ── Tab: Proposal Saya ── */}
                {tab === 'proposal' && (
                    <>
                        {/* Stats */}
                        {stats && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                                <StatCard label="Total" value={stats.total} color="bg-gray-300" />
                                <StatCard label="Draft" value={stats.draft} color="bg-gray-400" />
                                <StatCard label="Diajukan" value={stats.diajukan} color="bg-blue-400" />
                                <StatCard label="Revisi" value={stats.revisi} color="bg-yellow-400" />
                                <StatCard label="Disetujui" value={stats.disetujui} color="bg-green-400" />
                                <StatCard label="Ditolak" value={stats.ditolak} color="bg-red-400" />
                            </div>
                        )}

                        {/* Filter */}
                        <div className="flex flex-wrap gap-2 items-center">
                            <input type="text" placeholder="Cari judul atau abstrak..." value={search}
                                onChange={e => setSearch(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter') { setPage(1); fetchAll() } }}
                                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 w-60" />
                            <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1) }}
                                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 bg-white">
                                <option value="">Semua Status</option>
                                {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                            </select>
                            <select value={filterJenis} onChange={e => { setFilterJenis(e.target.value); setPage(1) }}
                                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 bg-white">
                                <option value="">Semua Jenis</option>
                                {Object.entries(JENIS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                            </select>
                            <button onClick={() => { setPage(1); fetchAll() }}
                                className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-700 transition-colors">
                                Cari
                            </button>
                            {(search || filterStatus || filterJenis) && (
                                <button onClick={() => { setSearch(''); setFilterStatus(''); setFilterJenis(''); setPage(1) }}
                                    className="text-xs text-gray-400 hover:text-gray-600 px-2 py-2">
                                    Reset
                                </button>
                            )}
                        </div>

                        {/* Tabel */}
                        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                            {loading ? (
                                <p className="text-sm text-gray-400 py-10 text-center">Memuat data...</p>
                            ) : proposals.length === 0 ? (
                                <div className="py-16 text-center">
                                    <p className="text-sm text-gray-400">Belum ada proposal.</p>
                                    <button onClick={() => setShowCreate(true)} className="mt-3 text-xs text-blue-600 hover:underline">
                                        Buat proposal pertama Anda →
                                    </button>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-100">
                                                <th className="text-left text-xs font-medium text-gray-400 px-5 py-3 uppercase tracking-wider">Judul</th>
                                                <th className="text-left text-xs font-medium text-gray-400 px-4 py-3 uppercase tracking-wider">Jenis</th>
                                                <th className="text-left text-xs font-medium text-gray-400 px-4 py-3 uppercase tracking-wider">Anggota</th>
                                                <th className="text-left text-xs font-medium text-gray-400 px-4 py-3 uppercase tracking-wider">Status</th>
                                                <th className="text-left text-xs font-medium text-gray-400 px-4 py-3 uppercase tracking-wider">Dibuat</th>
                                                <th className="px-4 py-3"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {proposals.map((p) => (
                                                <tr key={p.id} onClick={() => setSelectedId(p.id)} className="hover:bg-gray-50 transition-colors cursor-pointer">
                                                    <td className="px-5 py-3">
                                                        <p className="text-sm font-medium text-gray-900 line-clamp-1 max-w-xs">{p.judul}</p>
                                                        <p className="text-xs text-gray-400 mt-0.5">#{p.id}</p>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <Badge label={JENIS_LABEL[p.jenis] || p.jenis} className="bg-gray-100 text-gray-600" />
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        {p.anggota && p.anggota.length > 0 ? (
                                                            <div className="flex items-center gap-1">
                                                                <div className="flex -space-x-1">
                                                                    {p.anggota.slice(0, 3).map(a => (
                                                                        <div key={a.id} title={a.user?.fullName || a.user?.name}
                                                                            className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-xs font-medium text-gray-600">
                                                                            {(a.user?.name || '?').charAt(0).toUpperCase()}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                                {p.anggota.length > 3 && <span className="text-xs text-gray-400">+{p.anggota.length - 3}</span>}
                                                            </div>
                                                        ) : (
                                                            <span className="text-xs text-gray-300">—</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <Badge label={STATUS_LABEL[p.status] || p.status} className={STATUS_COLOR[p.status] || 'bg-gray-100 text-gray-600'} />
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <p className="text-xs text-gray-400">
                                                            {new Date(p.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                        </p>
                                                    </td>
                                                    <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                                                        <div className="flex items-center gap-1">
                                                            <button onClick={() => setSelectedId(p.id)}
                                                                className="text-xs font-medium text-blue-600 hover:text-blue-800 px-2 py-1 rounded hover:bg-blue-50 transition-colors">
                                                                Detail
                                                            </button>
                                                            {(p.status === 'draft' || p.status === 'revisi') && (
                                                                <>
                                                                    <button onClick={() => setEditData(p)}
                                                                        className="text-xs font-medium text-gray-600 hover:text-gray-900 px-2 py-1 rounded hover:bg-gray-100 transition-colors">
                                                                        Edit
                                                                    </button>
                                                                    <button onClick={() => handleDelete(p.id)} disabled={deleting === p.id}
                                                                        className="text-xs font-medium text-red-500 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors disabled:opacity-40">
                                                                        {deleting === p.id ? '...' : 'Hapus'}
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between">
                                <p className="text-xs text-gray-400">Halaman {page} dari {totalPages} — {total} total</p>
                                <div className="flex gap-1">
                                    <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                                        className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors">
                                        ← Prev
                                    </button>
                                    <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
                                        className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors">
                                        Next →
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* ── Tab: Undangan Tim ── */}
                {tab === 'undangan' && <UndanganSection />}
            </div>

            {/* Modals */}
            {selectedId && <ProposalDetailModal proposalId={selectedId} onClose={() => setSelectedId(null)} onRefresh={fetchAll} />}
            {showCreate && <ProposalFormModal onClose={() => setShowCreate(false)} onSaved={fetchAll} />}
            {editData && <ProposalFormModal editData={editData} onClose={() => setEditData(null)} onSaved={fetchAll} />}
        </div>
    )
}