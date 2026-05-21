import { useEffect, useState, useRef } from 'react'
import api from '../../api/axios'
import { STATUS_LABEL, STATUS_COLOR, JENIS_LABEL } from './periodeConstants'
import { Badge, OverlayPanel } from './periodeComponents'
import KetuaProposalDetail from './KetuaProposalDetail'
import AdminProposalDetail from './AdminProposalDetail'

// ─── Proposal Panel (list) — centered overlay ─────────────────────────────────

export default function ProposalPanel({ periode, isKetua, onClose }) {
    const [proposals, setProposals] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [page, setPage] = useState(1)
    const [meta, setMeta] = useState({ total: 0, limit: 10 })
    const [search, setSearch] = useState('')
    const [searchInput, setSearchInput] = useState('')
    const [statusFilter, setStatusFilter] = useState('')
    const [selectedProposal, setSelectedProposal] = useState(null)
    const debounceRef = useRef(null)

    useEffect(() => {
        let cancelled = false
        const fetch = async () => {
            setLoading(true); setError(null)
            try {
                const params = { periodeId: periode.id, page, limit: 10 }
                if (search) params.search = search
                if (statusFilter) params.status = statusFilter
                const res = await api.get('/proposals', { params })
                if (!cancelled) {
                    setProposals((res.data.data || []).filter(p => p.jenis === periode.jenis))
                    setMeta(res.data.meta || { total: 0, limit: 10 })
                }
            } catch {
                if (!cancelled) setError('Gagal memuat proposal')
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        fetch()
        return () => { cancelled = true }
    }, [periode.id, page, search, statusFilter])

    const handleSearchInput = (val) => {
        setSearchInput(val)
        clearTimeout(debounceRef.current)
        debounceRef.current = setTimeout(() => { setSearch(val); setPage(1) }, 400)
    }

    const totalPages = Math.ceil((meta.total || 0) / (meta.limit || 10))

    // If a proposal is selected, show detail instead of list
    if (selectedProposal !== null) {
        if (isKetua) {
            return (
                <KetuaProposalDetail
                    key={selectedProposal}
                    proposalId={selectedProposal}
                    onClose={onClose}
                    onBack={() => setSelectedProposal(null)}
                />
            )
        } else {
            const found = proposals.find(p => p.id === selectedProposal)
            if (found) {
                return (
                    <AdminProposalDetail
                        proposal={found}
                        onClose={onClose}
                        onBack={() => setSelectedProposal(null)}
                    />
                )
            }
        }
    }

    return (
        <OverlayPanel onClose={onClose} size="xl">
            {/* Header */}
            <div className="flex items-start justify-between px-5 py-4 border-b border-gray-100 shrink-0">
                <div>
                    <p className="text-sm font-semibold text-gray-900">{periode.nama}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{meta.total} proposal</p>
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors mt-0.5">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            {/* Filters */}
            <div className="flex gap-2 px-5 py-3 border-b border-gray-100 shrink-0">
                <input
                    type="text"
                    placeholder="Cari judul..."
                    value={searchInput}
                    onChange={(e) => handleSearchInput(e.target.value)}
                    className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-gray-400 transition-colors"
                />
                <select
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
                    className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-gray-400 transition-colors text-gray-700"
                >
                    <option value="">Semua</option>
                    {Object.entries(STATUS_LABEL).map(([val, label]) => (
                        <option key={val} value={val}>{label}</option>
                    ))}
                </select>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto">
                {loading ? (
                    <p className="px-5 py-10 text-sm text-gray-400 text-center">Memuat...</p>
                ) : error ? (
                    <p className="px-5 py-10 text-sm text-red-500 text-center">{error}</p>
                ) : proposals.length === 0 ? (
                    <div className="px-5 py-10 text-center">
                        <p className="text-sm text-gray-400">Tidak ada proposal</p>
                        <p className="text-xs text-gray-300 mt-1">untuk periode ini</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-50">
                        {proposals.map((p) => (
                            <div
                                key={p.id}
                                onClick={() => setSelectedProposal(p.id)}
                                className="px-5 py-4 cursor-pointer transition-colors hover:bg-gray-50 flex items-start justify-between gap-3"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium text-gray-900 leading-snug line-clamp-2">{p.judul}</p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        {p.pengusul?.name || p.pengusul?.fullName || '—'}
                                        {p.pengusul?.programStudi ? ` · ${p.pengusul.programStudi}` : ''}
                                    </p>
                                    {p.anggaran != null && (
                                        <p className="text-xs text-gray-400 mt-1">
                                            Anggaran: Rp {Number(p.anggaran).toLocaleString('id-ID')}
                                        </p>
                                    )}
                                </div>
                                <div className="shrink-0 flex flex-col items-end gap-1.5">
                                    <Badge label={STATUS_LABEL[p.status] || p.status} className={STATUS_COLOR[p.status] || 'bg-gray-100 text-gray-500'} />
                                    <Badge
                                        label={JENIS_LABEL[p.jenis] || p.jenis}
                                        className={p.jenis === 'penelitian' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}
                                    />
                                </div>
                                <div className="shrink-0 self-center ml-1 text-gray-300">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 shrink-0">
                    <span className="text-xs text-gray-400">{page} / {totalPages}</span>
                    <div className="flex gap-1">
                        <button
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={page <= 1}
                            className="px-3 py-1 text-xs border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >←</button>
                        <button
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            disabled={page >= totalPages}
                            className="px-3 py-1 text-xs border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >→</button>
                    </div>
                </div>
            )}
        </OverlayPanel>
    )
}