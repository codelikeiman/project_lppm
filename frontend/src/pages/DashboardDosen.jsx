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

function StatCard({ label, value, color }) {
    return (
        <article className={`rounded-lg border p-4 shadow-sm ${color}`}>
            <p className="text-sm font-semibold uppercase tracking-wide opacity-80">
                {label}
            </p>
            <p className="mt-2 text-3xl font-semibold leading-none [font-variant-numeric:tabular-nums]">
                {value ?? '—'}
            </p>
        </article>
    )
}

function Badge({ status }) {
    const cfg =
        STATUS_CONFIG[status] || {
            label: status,
            bg: 'bg-gray-100',
            text: 'text-gray-600',
            dot: 'bg-gray-400',
        }

    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${cfg.bg} ${cfg.text}`}
        >
            <span className={`h-2.5 w-2.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
        </span>
    )
}

function SectionCard({ title, action, children }) {
    return (
        <section className="rounded-lg border border-gray-200 bg-white shadow-sm">
            <header className="flex flex-col gap-3 border-b border-gray-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
                {action}
            </header>
            {children}
        </section>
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
    const greeting =
        now.getHours() < 11
            ? 'Selamat pagi'
            : now.getHours() < 15
                ? 'Selamat siang'
                : now.getHours() < 18
                    ? 'Selamat sore'
                    : 'Selamat malam'

    if (loading) {
        return (
            <main className="flex flex-1 items-center justify-center bg-gray-50 px-4 sm:px-6">
                <section className="w-full max-w-md rounded-lg border border-gray-200 bg-white px-6 py-8 text-center shadow-sm">
                    <p className="text-base font-medium text-gray-700">Memuat data...</p>
                </section>
            </main>
        )
    }

    const recentProposals = proposals.slice(0, 5)
    const needsAttention = proposals.filter(
        (p) => p.status === 'revisi' || p.status === 'draft'
    )

    return (
        <main className="flex-1 overflow-auto bg-gray-50">
            <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                <section className="grid gap-4 xl:grid-cols-12">
                    {/* Header and primary actions */}
                    <section className="rounded-lg border border-gray-200 bg-white shadow-sm xl:col-span-12">
                        <div className="flex flex-col gap-4 px-4 py-4 sm:px-5 lg:flex-row lg:items-start lg:justify-between">
                            <header className="min-w-0">
                                <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                                    {greeting}
                                </p>
                                <h1 className="mt-1 text-xl font-semibold text-gray-900 sm:text-2xl">
                                    Dashboard Proposal Dosen
                                </h1>
                                <p className="mt-1 text-base font-medium text-gray-800">
                                    {displayName}
                                </p>
                            </header>

                            <nav className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row" aria-label="Aksi utama dashboard">
                                <Link
                                    to="/proposal-saya"
                                    className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-50 px-5 py-3 text-sm font-semibold text-blue-700 transition-colors duration-150 hover:bg-blue-100"
                                >
                                    Lihat Semua Proposal
                                </Link>
                                <Link
                                    to="/proposal-saya"
                                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-colors duration-150 hover:bg-gray-50"
                                >
                                    Buat Proposal Baru
                                </Link>
                            </nav>
                        </div>
                    </section>

                    {/* Top summary */}
                    <section className="grid gap-4 xl:col-span-9 sm:grid-cols-2 xl:grid-cols-5">
                        <StatCard
                            label="Total"
                            value={stats?.total ?? 0}
                            color="bg-white border-gray-200 text-gray-900"
                        />
                        <StatCard
                            label="Draft"
                            value={stats?.draft ?? 0}
                            color="bg-white border-gray-200 text-gray-700"
                        />
                        <StatCard
                            label="Diajukan"
                            value={stats?.diajukan ?? 0}
                            color="bg-blue-50 border-blue-100 text-blue-700"
                        />
                        <StatCard
                            label="Disetujui"
                            value={stats?.disetujui ?? 0}
                            color="bg-green-50 border-green-100 text-green-700"
                        />
                        <StatCard
                            label="Revisi"
                            value={stats?.revisi ?? 0}
                            color="bg-orange-50 border-orange-100 text-orange-700"
                        />
                    </section>

                    <aside className="xl:col-span-3">
                        <section className="rounded-lg border border-gray-200 bg-white shadow-sm">
                            <header className="border-b border-gray-200 px-4 py-4 sm:px-5">
                                <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                                    Perhatian
                                </p>
                                <p className="mt-2 text-3xl font-semibold leading-none text-gray-900 [font-variant-numeric:tabular-nums]">
                                    {needsAttention.length}
                                </p>
                            </header>
                            <div className="grid grid-cols-2 gap-4 px-4 py-4 sm:px-5">
                                <article>
                                    <p className="text-sm font-medium text-gray-500">Draft</p>
                                    <p className="mt-1 text-xl font-semibold text-gray-900 [font-variant-numeric:tabular-nums]">
                                        {proposals.filter((p) => p.status === 'draft').length}
                                    </p>
                                </article>
                                <article>
                                    <p className="text-sm font-medium text-gray-500">Revisi</p>
                                    <p className="mt-1 text-xl font-semibold text-gray-900 [font-variant-numeric:tabular-nums]">
                                        {proposals.filter((p) => p.status === 'revisi').length}
                                    </p>
                                </article>
                            </div>
                        </section>
                    </aside>

                    {invitations.length > 0 && (
                        <section className="rounded-lg border border-yellow-200 bg-yellow-50 shadow-sm xl:col-span-12">
                            <div className="flex flex-col gap-4 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
                                <header>
                                    <h2 className="text-lg font-semibold text-yellow-800">
                                        Undangan Tim Menunggu Respons
                                    </h2>
                                    <p className="mt-1 text-base leading-relaxed text-yellow-800">
                                        {invitations.length} undangan belum dikonfirmasi.
                                    </p>
                                </header>

                                <Link
                                    to="/undangan"
                                    className="inline-flex min-h-11 items-center justify-center rounded-lg bg-yellow-100 px-5 py-3 text-sm font-semibold text-yellow-800 transition-colors duration-150 hover:bg-yellow-200"
                                >
                                    Lihat Undangan
                                </Link>
                            </div>
                        </section>
                    )}

                    {/* Main workspace */}
                    <section className="xl:col-span-8">
                        <SectionCard title="Proposal Terbaru">
                            {recentProposals.length === 0 ? (
                                <div className="px-4 py-8 sm:px-5">
                                    <div className="text-center">
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            Belum Ada Proposal
                                        </h3>
                                        <p className="mx-auto mt-2 max-w-2xl text-base leading-relaxed text-gray-600">
                                            Riwayat proposal akan tampil di halaman ini setelah Anda membuat pengajuan pertama.
                                        </p>
                                        <div className="mt-4">
                                            <Link
                                                to="/proposal-saya"
                                                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-colors duration-150 hover:bg-gray-50"
                                            >
                                                Buat Proposal Pertama
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-200">
                                    {recentProposals.map((p) => (
                                        <article
                                            key={p.id}
                                            className="px-4 py-4 sm:px-5"
                                        >
                                            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                                                <header className="min-w-0">
                                                    <h3 className="text-base font-semibold leading-relaxed text-gray-900 sm:text-lg">
                                                        {p.judul}
                                                    </h3>
                                                    <p className="mt-1 flex flex-wrap items-center gap-2 text-base text-gray-600 leading-relaxed">
                                                        <span>{p.jenis}</span>
                                                        <span className="text-gray-300" aria-hidden="true">•</span>
                                                        <span>{p.periode?.nama || 'Belum ada periode'}</span>
                                                    </p>
                                                </header>
                                                <div className="shrink-0">
                                                    <Badge status={p.status} />
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </SectionCard>
                    </section>

                    <aside className="space-y-4 xl:col-span-4">
                        <SectionCard title="Perlu Tindakan">
                            {needsAttention.length === 0 ? (
                                <div className="px-4 py-6 text-center sm:px-5">
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        Tidak Ada Tindakan Mendesak
                                    </h3>
                                    <p className="mt-2 text-base leading-relaxed text-gray-600">
                                        Seluruh proposal berada pada status yang aman untuk dipantau.
                                    </p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-200">
                                    {needsAttention.slice(0, 4).map((p) => (
                                        <article key={p.id} className="px-4 py-4 sm:px-5">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <h3 className="text-base font-semibold leading-relaxed text-gray-900">
                                                        {p.judul}
                                                    </h3>
                                                    <p className="mt-2 text-base leading-relaxed text-gray-600">
                                                        {p.status === 'revisi'
                                                            ? 'Memerlukan tindak lanjut revisi.'
                                                            : 'Masih berstatus draft dan belum diajukan.'}
                                                    </p>
                                                </div>
                                                <div className="shrink-0">
                                                    <Badge status={p.status} />
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </SectionCard>

                        <SectionCard title="Menu Cepat">
                            <nav className="grid gap-3 p-4" aria-label="Menu cepat dashboard">
                                {[
                                    {
                                        to: '/proposal-saya',
                                        label: 'Proposal Saya',
                                        desc: 'Kelola seluruh proposal penelitian.',
                                    },
                                    {
                                        to: '/undangan',
                                        label: 'Undangan Tim',
                                        desc: 'Tinjau dan respons undangan kolaborasi.',
                                    },
                                ].map((item) => (
                                    <Link
                                        key={item.to}
                                        to={item.to}
                                        className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-4 transition-colors duration-150 hover:bg-gray-100"
                                    >
                                        <p className="text-base font-semibold text-gray-900">
                                            {item.label}
                                        </p>
                                        <p className="mt-1 text-base leading-relaxed text-gray-600">
                                            {item.desc}
                                        </p>
                                    </Link>
                                ))}
                            </nav>
                        </SectionCard>
                    </aside>
                </section>
            </div>
        </main>
    )
}