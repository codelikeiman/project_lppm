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
        <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${cfg.bg} ${cfg.text}`}
        >
            {cfg.label}
        </span>
    )
}

function formatDate(dateStr) {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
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
                const flat = laporanResults
                    .flat()
                    .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))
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
            <main className="flex flex-1 items-center justify-center bg-gray-50 px-6 py-10">
                <section className="w-full max-w-md rounded-2xl border border-gray-200 bg-white px-6 py-10 text-center shadow-sm">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                        <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M12 6v6l4 2"
                            />
                        </svg>
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900">Memuat dashboard</h2>
                    <p className="mt-2 text-base leading-relaxed text-gray-600">
                        Data proposal, undangan, dan laporan sedang disiapkan.
                    </p>
                </section>
            </main>
        )
    }

    const activeProposals = myProposals.filter(p => p.status === 'disetujui')
    const totalLaporan = allLaporan.length

    return (
        <main className="flex-1 overflow-auto bg-gray-50">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div className="space-y-6">
                    {/* Header utama dashboard */}
                    <header className="rounded-2xl border border-gray-200 bg-white shadow-sm">
                        <div className="flex flex-col gap-5 px-6 py-6 lg:flex-row lg:items-start lg:justify-between">
                            <div className="space-y-3">
                                <div>
                                    <p className="text-sm font-medium uppercase tracking-wide text-gray-500">
                                        {greeting}
                                    </p>
                                    <h1 className="mt-2 text-2xl font-semibold text-gray-900">
                                        {displayName} 👋
                                    </h1>
                                </div>
                                <p className="max-w-3xl text-base leading-relaxed text-gray-600">
                                    Pantau keterlibatan Anda dalam proposal, laporan harian, dan undangan tim
                                    penelitian secara ringkas dan terstruktur.
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <Link
                                    to="/laporan-harian"
                                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-900 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-gray-800"
                                >
                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={1.5}
                                            d="M12 4v16m8-8H4"
                                        />
                                    </svg>
                                    Isi Laporan Harian
                                </Link>

                                <Link
                                    to="/undangan"
                                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                                >
                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={1.5}
                                            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                                        />
                                    </svg>
                                    Lihat Undangan
                                </Link>
                            </div>
                        </div>
                    </header>

                    {/* Banner perhatian untuk undangan yang masih pending */}
                    {invitations.length > 0 && (
                        <section className="rounded-2xl border border-yellow-200 bg-yellow-50 shadow-sm">
                            <div className="flex flex-col gap-4 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
                                <div className="flex items-start gap-4">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-yellow-400">
                                        <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                                            />
                                        </svg>
                                    </div>
                                    <div className="space-y-1">
                                        <h2 className="text-lg font-semibold text-yellow-800">
                                            Terdapat {invitations.length} undangan tim yang menunggu respons
                                        </h2>
                                        <p className="text-base leading-relaxed text-yellow-700">
                                            Segera konfirmasi keikutsertaan agar Anda dapat mulai berkontribusi
                                            pada aktivitas tim dan pelaporan.
                                        </p>
                                    </div>
                                </div>

                                <Link
                                    to="/undangan"
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-yellow-100 px-4 py-3 text-sm font-medium text-yellow-800 transition-colors hover:bg-yellow-200"
                                >
                                    Tinjau Undangan Tim
                                </Link>
                            </div>
                        </section>
                    )}

                    {/* Ringkasan statistik utama */}
                    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                        <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                            <div className="flex items-start justify-between gap-4">
                                <div className="space-y-2">
                                    <p className="text-sm font-medium uppercase tracking-wide text-gray-500">
                                        Proposal Diikuti
                                    </p>
                                    <p className="text-3xl font-semibold text-gray-900 tabular-nums">
                                        {myProposals.length}
                                    </p>
                                </div>
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-50">
                                    <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={1.5}
                                            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                                        />
                                    </svg>
                                </div>
                            </div>
                            <p className="mt-4 text-base leading-relaxed text-gray-600">
                                {activeProposals.length} proposal berstatus aktif atau telah disetujui.
                            </p>
                        </article>

                        <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                            <div className="flex items-start justify-between gap-4">
                                <div className="space-y-2">
                                    <p className="text-sm font-medium uppercase tracking-wide text-gray-500">
                                        Laporan Dibuat
                                    </p>
                                    <p className="text-3xl font-semibold text-gray-900 tabular-nums">
                                        {totalLaporan}
                                    </p>
                                </div>
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-50">
                                    <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={1.5}
                                            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                                        />
                                    </svg>
                                </div>
                            </div>
                            <p className="mt-4 text-base leading-relaxed text-gray-600">
                                Diambil dari {myProposals.length > 0 ? Math.min(3, myProposals.length) : 0} proposal
                                terakhir yang tersedia.
                            </p>
                        </article>

                        <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:col-span-2 xl:col-span-1">
                            <div className="flex items-start justify-between gap-4">
                                <div className="space-y-2">
                                    <p className="text-sm font-medium uppercase tracking-wide text-gray-500">
                                        Undangan Menunggu
                                    </p>
                                    <p className={`text-3xl font-semibold tabular-nums ${invitations.length > 0 ? 'text-yellow-600' : 'text-gray-900'}`}>
                                        {invitations.length}
                                    </p>
                                </div>
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-50">
                                    <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={1.5}
                                            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                                        />
                                    </svg>
                                </div>
                            </div>
                            <p className="mt-4 text-base leading-relaxed text-gray-600">
                                Undangan yang belum dikonfirmasi membutuhkan perhatian Anda.
                            </p>
                        </article>
                    </section>

                    {/* Area konten utama: daftar proposal dan panel samping */}
                    <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                        {/* Daftar proposal */}
                        <section className="xl:col-span-7">
                            <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                                <header className="flex flex-col gap-3 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <h2 className="text-lg font-semibold text-gray-900">
                                            Proposal yang Diikuti
                                        </h2>
                                        <p className="mt-1 text-base text-gray-600">
                                            Daftar proposal tempat Anda terdaftar beserta status keterlibatannya.
                                        </p>
                                    </div>
                                    <Link
                                        to="/laporan-harian"
                                        className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                                    >
                                        Buka Laporan Harian
                                    </Link>
                                </header>

                                {myProposals.length === 0 ? (
                                    <div className="px-6 py-12 text-center">
                                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
                                            <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={1.5}
                                                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                                                />
                                            </svg>
                                        </div>
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            Belum ada proposal yang diikuti
                                        </h3>
                                        <p className="mx-auto mt-2 max-w-xl text-base leading-relaxed text-gray-600">
                                            Proposal akan muncul di halaman ini setelah Anda menerima atau bergabung
                                            melalui undangan dari dosen pengusul.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-100">
                                        {myProposals.map((p) => (
                                            <article
                                                key={p.id}
                                                className="px-6 py-5 transition-colors hover:bg-gray-50"
                                            >
                                                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                                    <div className="min-w-0 flex-1">
                                                        <h3 className="text-base font-semibold leading-relaxed text-gray-900">
                                                            {p.judul}
                                                        </h3>
                                                        <div className="mt-2 space-y-1 text-sm text-gray-600">
                                                            <p className="leading-relaxed">
                                                                <span className="font-medium text-gray-700">Pengusul:</span>{' '}
                                                                {p.pengusul?.fullName || p.pengusul?.name || '—'}
                                                            </p>
                                                            <p className="leading-relaxed">
                                                                <span className="font-medium text-gray-700">Periode:</span>{' '}
                                                                {p.periode ? p.periode.nama : '—'}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <aside className="flex flex-col items-start gap-3 lg:items-end">
                                                        <div className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">
                                                            Peran: <span className="font-medium capitalize">{p.peran || '—'}</span>
                                                        </div>
                                                        <Badge status={p.status} />
                                                    </aside>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                )}
                            </article>
                        </section>

                        {/* Panel kanan: laporan terbaru dan menu cepat */}
                        <aside className="space-y-6 xl:col-span-5">
                            <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                                <header className="flex flex-col gap-3 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <h2 className="text-lg font-semibold text-gray-900">
                                            Laporan Terbaru
                                        </h2>
                                        <p className="mt-1 text-base text-gray-600">
                                            Aktivitas pelaporan terbaru dari proposal yang sedang Anda ikuti.
                                        </p>
                                    </div>
                                    <Link
                                        to="/laporan-harian"
                                        className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                                    >
                                        Lihat Semua Laporan
                                    </Link>
                                </header>

                                {allLaporan.length === 0 ? (
                                    <div className="px-6 py-10 text-center">
                                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
                                            <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={1.5}
                                                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                                                />
                                            </svg>
                                        </div>
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            Belum ada laporan harian
                                        </h3>
                                        <p className="mx-auto mt-2 max-w-md text-base leading-relaxed text-gray-600">
                                            Laporan terbaru akan ditampilkan di sini setelah aktivitas pelaporan mulai dibuat.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-100">
                                        {allLaporan.map((l) => (
                                            <article key={l.id} className="px-6 py-4">
                                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                    <div className="min-w-0 flex-1">
                                                        <h3 className="text-base font-medium leading-relaxed text-gray-900 line-clamp-2">
                                                            {l.kegiatan}
                                                        </h3>
                                                        <p className="mt-1 text-sm leading-relaxed text-gray-600">
                                                            {l.proposalJudul}
                                                        </p>
                                                    </div>
                                                    <div className="shrink-0">
                                                        <span className="inline-flex rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-600">
                                                            {formatDate(l.tanggal)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                )}
                            </article>

                            <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                                <header className="border-b border-gray-100 px-6 py-5">
                                    <h2 className="text-lg font-semibold text-gray-900">Menu Cepat</h2>
                                    <p className="mt-1 text-base text-gray-600">
                                        Akses langsung ke fitur yang paling sering digunakan.
                                    </p>
                                </header>

                                <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
                                    {[
                                        { to: '/laporan-harian', label: 'Laporan Harian', desc: 'Buat dan lihat pelaporan kegiatan', icon: '📋' },
                                        { to: '/undangan', label: 'Undangan Tim', desc: 'Tinjau undangan dan konfirmasi', icon: '👥' },
                                    ].map((item) => (
                                        <Link
                                            key={item.to}
                                            to={item.to}
                                            className="flex min-h-[120px] flex-col justify-between rounded-xl border border-gray-200 bg-gray-50 p-4 text-left transition-colors hover:bg-gray-100"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl" aria-hidden="true">
                                                    {item.icon}
                                                </span>
                                                <span className="text-base font-semibold text-gray-900">
                                                    {item.label}
                                                </span>
                                            </div>
                                            <p className="mt-3 text-sm leading-relaxed text-gray-600">
                                                {item.desc}
                                            </p>
                                        </Link>
                                    ))}
                                </div>
                            </article>
                        </aside>
                    </section>
                </div>
            </div>
        </main>
    )
}