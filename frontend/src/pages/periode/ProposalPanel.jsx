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
            {/* Header daftar proposal */}
            <header className="border-b border-gray-100 px-6 py-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                        <p className="text-sm font-semibold tracking-wide text-gray-500 uppercase">Daftar Proposal</p>
                        <h1 className="mt-2 text-xl font-semibold text-gray-900">{periode.nama}</h1>
                        <p className="mt-2 text-base text-gray-500">
                            Total proposal pada periode ini: {meta.total}
                        </p>
                    </div>

                    <button
                        onClick={onClose}
                        className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition-colors duration-200 hover:bg-gray-50 hover:text-gray-900"
                    >
                        Tutup Panel
                    </button>
                </div>
            </header>

            {/* Filter dan pencarian */}
            <section className="border-b border-gray-100 px-6 py-4">
                <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_240px]">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">Cari Judul Proposal</label>
                        <input
                            type="text"
                            placeholder="Masukkan judul proposal..."
                            value={searchInput}
                            onChange={(e) => handleSearchInput(e.target.value)}
                            className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base text-gray-800 outline-none transition-colors duration-200 focus:border-gray-400"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">Filter Status</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
                            className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base text-gray-700 outline-none transition-colors duration-200 focus:border-gray-400"
                        >
                            <option value="">Semua</option>
                            {Object.entries(STATUS_LABEL).map(([val, label]) => (
                                <option key={val} value={val}>{label}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </section>

            <main className="flex-1 overflow-y-auto px-6 py-6">
                {loading ? (
                    <div className="rounded-xl border border-gray-100 px-6 py-12 text-center">
                        <p className="text-base text-gray-500">Memuat daftar proposal...</p>
                    </div>
                ) : error ? (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-12 text-center">
                        <p className="text-base font-medium text-red-500">{error}</p>
                    </div>
                ) : proposals.length === 0 ? (
                    <div className="rounded-xl border border-gray-100 px-6 py-12 text-center">
                        <p className="text-base font-medium text-gray-500">Tidak ada proposal</p>
                        <p className="mt-2 text-sm text-gray-400">Belum ada data proposal untuk periode ini.</p>
                    </div>
                ) : (
                    <section className="space-y-4">
                        {proposals.map((p) => (
                            <article
                                key={p.id}
                                onClick={() => setSelectedProposal(p.id)}
                                className="cursor-pointer rounded-xl border border-gray-100 p-5 transition-colors duration-200 hover:bg-gray-50"
                            >
                                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                                    <div className="min-w-0 flex-1">
                                        <h2 className="text-lg font-semibold leading-snug text-gray-900">
                                            {p.judul}
                                        </h2>

                                        <div className="mt-3 space-y-2 text-sm text-gray-500">
                                            <p>
                                                Pengusul: {p.pengusul?.name || p.pengusul?.fullName || '—'}
                                                {p.pengusul?.programStudi ? ` · ${p.pengusul.programStudi}` : ''}
                                            </p>
                                            {p.anggaran != null && (
                                                <p>Anggaran: Rp {Number(p.anggaran).toLocaleString('id-ID')}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3 xl:items-end">
                                        <div className="flex flex-wrap gap-2">
                                            <Badge
                                                label={STATUS_LABEL[p.status] || p.status}
                                                className={STATUS_COLOR[p.status] || 'bg-gray-100 text-gray-500'}
                                            />
                                            <Badge
                                                label={JENIS_LABEL[p.jenis] || p.jenis}
                                                className={p.jenis === 'penelitian' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}
                                            />
                                        </div>

                                        <span className="inline-flex items-center text-sm font-medium text-gray-500">
                                            Lihat detail proposal
                                        </span>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </section>
                )}
            </main>

            {totalPages > 1 && (
                <footer className="border-t border-gray-100 px-6 py-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <span className="text-sm text-gray-500">
                            Halaman {page} dari {totalPages}
                        </span>
                        <div className="grid grid-cols-2 gap-3 sm:flex">
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page <= 1}
                                className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition-colors duration-200 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Halaman Sebelumnya
                            </button>
                            <button
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                disabled={page >= totalPages}
                                className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition-colors duration-200 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Halaman Berikutnya
                            </button>
                        </div>
                    </div>
                </footer>
            )}
        </OverlayPanel>
    )
}