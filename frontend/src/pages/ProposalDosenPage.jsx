import { useEffect, useState, useCallback } from 'react'
import { proposalDosenApi } from '../api/Proposaldosen'
import { StatCard, Badge } from './ProposalDosen/components'
import { ProposalDetailModal } from './ProposalDosen/ProposalDetailModal'
import { ProposalFormModal } from './ProposalDosen/ProposalFormModal'
import { UndanganSection } from './ProposalDosen/UndanganSection'
import { JENIS_LABEL, STATUS_LABEL, STATUS_COLOR } from './ProposalDosen/constants'

function TabButton({ active, children, badge, onClick }) {
    return (
        <button
            onClick={onClick}
            className={`group inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium transition-all ${active
                ? 'bg-gray-900 text-white shadow-sm'
                : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50 hover:text-gray-900'
                }`}
        >
            <span>{children}</span>
            {typeof badge === 'number' && badge > 0 && (
                <span
                    className={`inline-flex min-w-[1.35rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${active ? 'bg-white/15 text-white' : 'bg-blue-500 text-white'
                        }`}
                >
                    {badge}
                </span>
            )}
        </button>
    )
}

function FilterChip({ active, children, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`rounded-xl px-3 py-2 text-sm font-medium transition-colors ${active
                ? 'bg-gray-900 text-white'
                : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
        >
            {children}
        </button>
    )
}

function ProposalTableSkeleton() {
    return (
        <div className="divide-y divide-gray-100">
            {[...Array(6)].map((_, i) => (
                <div key={i} className="grid grid-cols-12 gap-4 px-5 py-4 animate-pulse">
                    <div className="col-span-4 space-y-2">
                        <div className="h-4 w-48 rounded bg-gray-200" />
                        <div className="h-3 w-16 rounded bg-gray-100" />
                    </div>
                    <div className="col-span-2">
                        <div className="h-6 w-24 rounded-full bg-gray-100" />
                    </div>
                    <div className="col-span-2">
                        <div className="flex -space-x-2">
                            <div className="h-7 w-7 rounded-full bg-gray-200" />
                            <div className="h-7 w-7 rounded-full bg-gray-100" />
                            <div className="h-7 w-7 rounded-full bg-gray-200" />
                        </div>
                    </div>
                    <div className="col-span-2">
                        <div className="h-6 w-24 rounded-full bg-gray-100" />
                    </div>
                    <div className="col-span-1">
                        <div className="h-3 w-16 rounded bg-gray-100" />
                    </div>
                    <div className="col-span-1 flex justify-end">
                        <div className="h-8 w-20 rounded-lg bg-gray-100" />
                    </div>
                </div>
            ))}
        </div>
    )
}

function EmptyProposalState({ onCreate }) {
    return (
        <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-500">
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6M7 4h7l5 5v11a1 1 0 01-1 1H7a1 1 0 01-1-1V5a1 1 0 011-1z" />
                </svg>
            </div>
            <h3 className="mt-4 text-base font-semibold text-gray-900">Belum ada proposal</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                Mulai buat proposal penelitian atau pengabdian untuk mengelola dokumen, anggota tim, dan proses pengajuan
                dalam satu tempat.
            </p>
            <button
                onClick={onCreate}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-gray-700"
            >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                </svg>
                Buat Proposal
            </button>
        </div>
    )
}

function HeaderButton({ href, download, onClick, children, dark = false }) {
    const className = dark
        ? 'inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-gray-700'
        : 'inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50'

    if (href) {
        return (
            <a href={href} download={download} className={className}>
                {children}
            </a>
        )
    }

    return (
        <button onClick={onClick} className={className}>
            {children}
        </button>
    )
}

export default function ProposalDosenPage() {
    const [tab, setTab] = useState('proposal')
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

    const fetchAll = useCallback(() => {
        setLoading(true)
        const params = { page, limit }
        if (search) params.search = search
        if (filterStatus) params.status = filterStatus
        if (filterJenis) params.jenis = filterJenis

        Promise.all([proposalDosenApi.getAll(params), proposalDosenApi.getStats()])
            .then(([listRes, statsRes]) => {
                setProposals(listRes.data.data || [])
                setTotal(listRes.data.meta?.total || 0)
                setStats(statsRes.data.data)
            })
            .catch((e) => console.error(e))
            .finally(() => setLoading(false))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, search, filterStatus, filterJenis])

    useEffect(() => {
        proposalDosenApi
            .getMyInvitations()
            .then((res) => {
                const pending = (res.data.data || []).filter((i) => i.statusUndangan === 'pending').length
                setInvitationCount(pending)
            })
            .catch(() => { })
    }, [])

    useEffect(() => {
        fetchAll()
    }, [page, search, filterStatus, filterJenis]) // eslint-disable-line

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

    const activeFiltersCount = [search, filterStatus, filterJenis].filter(Boolean).length

    return (
        <div className="flex-1 overflow-auto bg-gray-50">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Hero header */}
                <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
                    <div className="border-b border-gray-100 bg-gradient-to-b from-white to-gray-50/80 px-6 py-6">
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                            <div className="space-y-3">
                                <div className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500">
                                    <span className="h-2 w-2 rounded-full bg-gray-900" />
                                    Workspace Proposal
                                </div>

                                <div>
                                    <h1 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
                                        Kelola proposal penelitian dan pengabdian
                                    </h1>
                                    <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
                                        Pantau status proposal, buka detail pengajuan, kelola draft, dan tindak lanjuti undangan tim
                                        dari satu halaman kerja yang rapi.
                                    </p>
                                </div>
                            </div>

                            {tab === 'proposal' && (
                                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                                    <HeaderButton href="/template-proposal.docx" download="Template_Proposal.docx">
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 16v-8m0 8l-3-3m3 3l3-3M4 20h16" />
                                        </svg>
                                        Download Template
                                    </HeaderButton>

                                    <HeaderButton onClick={() => setShowCreate(true)} dark>
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                                        </svg>
                                        Buat Proposal
                                    </HeaderButton>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex flex-wrap gap-2">
                            <TabButton active={tab === 'proposal'} onClick={() => setTab('proposal')}>
                                Proposal Saya
                            </TabButton>
                            <TabButton active={tab === 'undangan'} badge={invitationCount} onClick={() => setTab('undangan')}>
                                Undangan Tim
                            </TabButton>
                        </div>

                        {tab === 'proposal' && (
                            <div className="text-xs text-gray-500">
                                {total > 0 ? (
                                    <span>
                                        Menampilkan data proposal dengan filter dan pagination aktif.
                                    </span>
                                ) : (
                                    <span>Belum ada data proposal untuk ditampilkan.</span>
                                )}
                            </div>
                        )}
                    </div>
                </section>

                {tab === 'proposal' && (
                    <>
                        {/* Stats */}
                        {stats && (
                            <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
                                <StatCard label="Total" value={stats.total} color="bg-gray-300" />
                                <StatCard label="Draft" value={stats.draft} color="bg-gray-400" />
                                <StatCard label="Diajukan" value={stats.diajukan} color="bg-blue-400" />
                                <StatCard label="Revisi" value={stats.revisi} color="bg-yellow-400" />
                                <StatCard label="Disetujui" value={stats.disetujui} color="bg-green-400" />
                                <StatCard label="Ditolak" value={stats.ditolak} color="bg-red-400" />
                            </section>
                        )}

                        {/* Filter workspace */}
                        <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
                            <div className="border-b border-gray-100 px-5 py-4 sm:px-6">
                                <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                                    <div>
                                        <h2 className="text-base font-semibold text-gray-900">Daftar proposal</h2>
                                        <p className="mt-1 text-sm text-gray-500">
                                            Cari proposal berdasarkan judul atau abstrak, lalu sempitkan hasil dengan status dan jenis.
                                        </p>
                                    </div>

                                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                                        <div className="relative min-w-[260px]">
                                            <svg
                                                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="m21 21-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" />
                                            </svg>
                                            <input
                                                type="text"
                                                placeholder="Cari judul atau abstrak..."
                                                value={search}
                                                onChange={(e) => {
                                                    setSearch(e.target.value)
                                                    setPage(1)
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        setPage(1)
                                                        fetchAll()
                                                    }
                                                }}
                                                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-sm text-gray-700 outline-none transition-colors placeholder:text-gray-400 focus:border-gray-400 focus:bg-white"
                                            />
                                        </div>

                                        <select
                                            value={filterStatus}
                                            onChange={(e) => {
                                                setFilterStatus(e.target.value)
                                                setPage(1)
                                            }}
                                            className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors focus:border-gray-400"
                                        >
                                            <option value="">Semua Status</option>
                                            {Object.entries(STATUS_LABEL).map(([k, v]) => (
                                                <option key={k} value={k}>
                                                    {v}
                                                </option>
                                            ))}
                                        </select>

                                        <select
                                            value={filterJenis}
                                            onChange={(e) => {
                                                setFilterJenis(e.target.value)
                                                setPage(1)
                                            }}
                                            className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors focus:border-gray-400"
                                        >
                                            <option value="">Semua Jenis</option>
                                            {Object.entries(JENIS_LABEL).map(([k, v]) => (
                                                <option key={k} value={k}>
                                                    {v}
                                                </option>
                                            ))}
                                        </select>

                                        <button
                                            onClick={() => {
                                                setPage(1)
                                                fetchAll()
                                            }}
                                            className="rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-gray-700"
                                        >
                                            Cari
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="border-b border-gray-100 bg-gray-50/80 px-5 py-3 sm:px-6">
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="text-xs text-gray-500">
                                            Total <span className="font-semibold text-gray-700">{total}</span> proposal
                                        </p>
                                        {activeFiltersCount > 0 && (
                                            <span className="rounded-full bg-gray-900 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                                                {activeFiltersCount} filter aktif
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <FilterChip active={filterStatus === ''} onClick={() => { setFilterStatus(''); setPage(1) }}>
                                            Semua Status
                                        </FilterChip>
                                        <FilterChip active={filterStatus === 'draft'} onClick={() => { setFilterStatus('draft'); setPage(1) }}>
                                            Draft
                                        </FilterChip>
                                        <FilterChip active={filterStatus === 'diajukan'} onClick={() => { setFilterStatus('diajukan'); setPage(1) }}>
                                            Diajukan
                                        </FilterChip>
                                        <FilterChip active={filterStatus === 'revisi'} onClick={() => { setFilterStatus('revisi'); setPage(1) }}>
                                            Revisi
                                        </FilterChip>

                                        {(search || filterStatus || filterJenis) && (
                                            <button
                                                onClick={() => {
                                                    setSearch('')
                                                    setFilterStatus('')
                                                    setFilterJenis('')
                                                    setPage(1)
                                                }}
                                                className="rounded-xl px-3 py-2 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-900"
                                            >
                                                Reset
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Table/list */}
                            <div className="min-h-[360px]">
                                {loading ? (
                                    <ProposalTableSkeleton />
                                ) : proposals.length === 0 ? (
                                    <EmptyProposalState onCreate={() => setShowCreate(true)} />
                                ) : (
                                    <>
                                        <div className="hidden grid-cols-12 gap-4 border-b border-gray-100 bg-gray-50 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500 lg:grid">
                                            <span className="col-span-4">Proposal</span>
                                            <span className="col-span-2">Jenis</span>
                                            <span className="col-span-2">Anggota</span>
                                            <span className="col-span-2">Status</span>
                                            <span className="col-span-1">Dibuat</span>
                                            <span className="col-span-1 text-right">Aksi</span>
                                        </div>

                                        <div className="divide-y divide-gray-100">
                                            {proposals.map((p) => (
                                                <div
                                                    key={p.id}
                                                    onClick={() => setSelectedId(p.id)}
                                                    className="group cursor-pointer px-4 py-4 transition-colors hover:bg-gray-50 sm:px-5"
                                                >
                                                    {/* Desktop */}
                                                    <div className="hidden grid-cols-12 items-center gap-4 lg:grid">
                                                        <div className="col-span-4 min-w-0">
                                                            <p className="line-clamp-1 text-sm font-semibold text-gray-900">{p.judul}</p>
                                                            <div className="mt-1 flex items-center gap-2 text-xs text-gray-400">
                                                                <span>#{p.id}</span>
                                                                {p.createdAt && <span>•</span>}
                                                                {p.createdAt && (
                                                                    <span>
                                                                        {new Date(p.createdAt).toLocaleDateString('id-ID', {
                                                                            day: '2-digit',
                                                                            month: 'short',
                                                                            year: 'numeric',
                                                                        })}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="col-span-2">
                                                            <Badge
                                                                label={JENIS_LABEL[p.jenis] || p.jenis}
                                                                className="bg-gray-100 text-gray-600 border border-gray-200"
                                                            />
                                                        </div>

                                                        <div className="col-span-2">
                                                            {p.anggota && p.anggota.length > 0 ? (
                                                                <div className="flex items-center gap-2">
                                                                    <div className="flex -space-x-2">
                                                                        {p.anggota.slice(0, 3).map((a) => (
                                                                            <div
                                                                                key={a.id}
                                                                                title={a.user?.fullName || a.user?.name}
                                                                                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-gray-200 text-xs font-semibold text-gray-600"
                                                                            >
                                                                                {(a.user?.name || a.user?.fullName || '?').charAt(0).toUpperCase()}
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                    {p.anggota.length > 3 && (
                                                                        <span className="text-xs font-medium text-gray-400">+{p.anggota.length - 3}</span>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <span className="text-xs text-gray-300">Belum ada anggota</span>
                                                            )}
                                                        </div>

                                                        <div className="col-span-2">
                                                            <Badge
                                                                label={STATUS_LABEL[p.status] || p.status}
                                                                className={STATUS_COLOR[p.status] || 'bg-gray-100 text-gray-600'}
                                                            />
                                                        </div>

                                                        <div className="col-span-1">
                                                            <p className="text-xs text-gray-500">
                                                                {new Date(p.createdAt).toLocaleDateString('id-ID', {
                                                                    day: '2-digit',
                                                                    month: 'short',
                                                                    year: 'numeric',
                                                                })}
                                                            </p>
                                                        </div>

                                                        <div className="col-span-1" onClick={(e) => e.stopPropagation()}>
                                                            <div className="flex items-center justify-end gap-1">
                                                                <button
                                                                    onClick={() => setSelectedId(p.id)}
                                                                    className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-800"
                                                                >
                                                                    Detail
                                                                </button>

                                                                {(p.status === 'draft' || p.status === 'revisi') && (
                                                                    <>
                                                                        <button
                                                                            onClick={() => setEditData(p)}
                                                                            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                                                                        >
                                                                            Edit
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleDelete(p.id)}
                                                                            disabled={deleting === p.id}
                                                                            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-500 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
                                                                        >
                                                                            {deleting === p.id ? '...' : 'Hapus'}
                                                                        </button>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Mobile / tablet card */}
                                                    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm lg:hidden">
                                                        <div className="flex items-start justify-between gap-3">
                                                            <div className="min-w-0">
                                                                <p className="line-clamp-2 text-sm font-semibold text-gray-900">{p.judul}</p>
                                                                <p className="mt-1 text-xs text-gray-400">#{p.id}</p>
                                                            </div>

                                                            <Badge
                                                                label={STATUS_LABEL[p.status] || p.status}
                                                                className={STATUS_COLOR[p.status] || 'bg-gray-100 text-gray-600'}
                                                            />
                                                        </div>

                                                        <div className="mt-4 flex flex-wrap gap-2">
                                                            <Badge
                                                                label={JENIS_LABEL[p.jenis] || p.jenis}
                                                                className="bg-gray-100 text-gray-600 border border-gray-200"
                                                            />
                                                            <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600">
                                                                {new Date(p.createdAt).toLocaleDateString('id-ID', {
                                                                    day: '2-digit',
                                                                    month: 'short',
                                                                    year: 'numeric',
                                                                })}
                                                            </span>
                                                        </div>

                                                        <div className="mt-4 flex items-center justify-between gap-4">
                                                            <div>
                                                                {p.anggota && p.anggota.length > 0 ? (
                                                                    <div className="flex items-center gap-2">
                                                                        <div className="flex -space-x-2">
                                                                            {p.anggota.slice(0, 3).map((a) => (
                                                                                <div
                                                                                    key={a.id}
                                                                                    title={a.user?.fullName || a.user?.name}
                                                                                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-gray-200 text-xs font-semibold text-gray-600"
                                                                                >
                                                                                    {(a.user?.name || a.user?.fullName || '?').charAt(0).toUpperCase()}
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                        {p.anggota.length > 3 && (
                                                                            <span className="text-xs font-medium text-gray-400">+{p.anggota.length - 3}</span>
                                                                        )}
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-xs text-gray-300">Belum ada anggota</span>
                                                                )}
                                                            </div>

                                                            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                                                <button
                                                                    onClick={() => setSelectedId(p.id)}
                                                                    className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-800"
                                                                >
                                                                    Detail
                                                                </button>
                                                                {(p.status === 'draft' || p.status === 'revisi') && (
                                                                    <>
                                                                        <button
                                                                            onClick={() => setEditData(p)}
                                                                            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                                                                        >
                                                                            Edit
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleDelete(p.id)}
                                                                            disabled={deleting === p.id}
                                                                            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-500 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
                                                                        >
                                                                            {deleting === p.id ? '...' : 'Hapus'}
                                                                        </button>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="border-t border-gray-100 bg-gray-50/70 px-5 py-4 sm:px-6">
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <p className="text-xs text-gray-500">
                                            Halaman <span className="font-semibold text-gray-700">{page}</span> dari{' '}
                                            <span className="font-semibold text-gray-700">{totalPages}</span> — total{' '}
                                            <span className="font-semibold text-gray-700">{total}</span> proposal
                                        </p>

                                        <div className="flex gap-2">
                                            <button
                                                disabled={page <= 1}
                                                onClick={() => setPage((p) => p - 1)}
                                                className="rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                ← Prev
                                            </button>
                                            <button
                                                disabled={page >= totalPages}
                                                onClick={() => setPage((p) => p + 1)}
                                                className="rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                Next →
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </section>
                    </>
                )}

                {tab === 'undangan' && (
                    <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
                        <div className="border-b border-gray-100 px-6 py-4">
                            <h2 className="text-base font-semibold text-gray-900">Undangan tim</h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Tinjau undangan kolaborasi yang masuk dan respons sesuai peran Anda di proposal.
                            </p>
                        </div>
                        <div className="p-0">
                            <UndanganSection />
                        </div>
                    </section>
                )}
            </div>

            {selectedId && (
                <ProposalDetailModal
                    proposalId={selectedId}
                    onClose={() => setSelectedId(null)}
                    onRefresh={fetchAll}
                />
            )}

            {showCreate && <ProposalFormModal onClose={() => setShowCreate(false)} onSaved={fetchAll} />}

            {editData && (
                <ProposalFormModal
                    editData={editData}
                    onClose={() => setEditData(null)}
                    onSaved={fetchAll}
                />
            )}
        </div>
    )
}