import { useEffect, useState, useCallback } from 'react'
import { proposalDosenApi } from '../api/Proposaldosen'
import { refreshInvitationBadge } from '../components/Sidebar'

// ── Konstanta ─────────────────────────────────────────────────────────────────

const JENIS_LABEL = { penelitian: 'Penelitian', pengabdian: 'Pengabdian' }

const STATUS_COLOR = {
    pending: 'bg-yellow-50 text-yellow-700 border-yellow-100',
    diterima: 'bg-green-50 text-green-700 border-green-100',
    ditolak: 'bg-red-50 text-red-600 border-red-100',
}

const STATUS_LABEL = {
    pending: 'Menunggu Respons',
    diterima: 'Diterima',
    ditolak: 'Ditolak',
}

// ── Komponen kecil ────────────────────────────────────────────────────────────

function Badge({ label, className }) {
    return (
        <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium leading-5 ${className}`}
        >
            {label}
        </span>
    )
}

function EmptyState() {
    return (
        <section className="flex flex-col items-center justify-center px-6 py-16 text-center sm:px-10">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100">
                <svg className="h-7 w-7 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                </svg>
            </div>

            <h2 className="text-lg font-semibold text-gray-900">Belum ada undangan tim</h2>
            <p className="mt-2 max-w-xl text-base leading-relaxed text-gray-600">
                Anda akan menerima undangan ketika ditambahkan sebagai anggota tim proposal oleh pengusul.
            </p>
        </section>
    )
}

// ── Kartu Undangan ────────────────────────────────────────────────────────────

function UndanganCard({ undangan: u, onRespond, responding }) {
    const [msg, setMsg] = useState('')
    const isPending = u.statusUndangan === 'pending'

    const handle = async (status) => {
        setMsg('')
        await onRespond(u.id, status, (m) => setMsg(m))
    }

    return (
        <article
            className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-colors duration-200 ${
                isPending ? 'border-gray-200' : 'border-gray-100'
            }`}
        >
            <div className="flex h-full">
                <div
                    className={`w-1.5 shrink-0 ${
                        u.statusUndangan === 'pending'
                            ? 'bg-yellow-400'
                            : u.statusUndangan === 'diterima'
                            ? 'bg-green-400'
                            : 'bg-red-300'
                    }`}
                />

                <div className="flex-1 p-5 sm:p-6">
                    {/* Layout utama card: informasi proposal + panel aksi/status */}
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 flex-1 space-y-4">
                            <header className="space-y-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge
                                        label={STATUS_LABEL[u.statusUndangan] || u.statusUndangan}
                                        className={`${
                                            STATUS_COLOR[u.statusUndangan] ||
                                            'bg-gray-100 text-gray-500 border-gray-100'
                                        }`}
                                    />
                                    <Badge
                                        label={JENIS_LABEL[u.proposal.jenis] || u.proposal.jenis}
                                        className="bg-gray-100 text-gray-700 border-gray-200"
                                    />
                                    <Badge
                                        label={`Peran Tim: ${u.peran}`}
                                        className="bg-blue-50 text-blue-600 border-blue-100"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <h3 className="text-lg font-semibold leading-snug text-gray-900 sm:text-xl">
                                        {u.proposal.judul}
                                    </h3>
                                    <p className="text-base leading-relaxed text-gray-700">
                                        Proposal ini diajukan oleh{' '}
                                        <span className="font-semibold text-gray-900">
                                            {u.proposal.pengusul.fullName || u.proposal.pengusul.name}
                                        </span>
                                        {u.proposal.periode && (
                                            <span className="text-gray-600">
                                                {' '}
                                                untuk periode {u.proposal.periode.nama} {u.proposal.periode.tahun}
                                            </span>
                                        )}
                                        .
                                    </p>
                                </div>
                            </header>

                            <dl className="grid grid-cols-1 gap-3 text-base text-gray-600 sm:grid-cols-2">
                                <div className="rounded-xl bg-gray-50 px-4 py-3">
                                    <dt className="text-sm font-medium text-gray-500">Status Undangan</dt>
                                    <dd className="mt-1 font-semibold text-gray-900">
                                        {STATUS_LABEL[u.statusUndangan] || u.statusUndangan}
                                    </dd>
                                </div>

                                <div className="rounded-xl bg-gray-50 px-4 py-3">
                                    <dt className="text-sm font-medium text-gray-500">Tanggal Diterima</dt>
                                    <dd className="mt-1 font-semibold text-gray-900">
                                        {new Date(u.createdAt).toLocaleDateString('id-ID', {
                                            day: '2-digit',
                                            month: 'long',
                                            year: 'numeric',
                                        })}
                                    </dd>
                                </div>
                            </dl>

                            {msg && (
                                <p
                                    className={`text-sm font-medium leading-relaxed ${
                                        msg.includes('Gagal') ? 'text-red-500' : 'text-green-600'
                                    }`}
                                >
                                    {msg}
                                </p>
                            )}
                        </div>

                        {/* Panel aksi dipisah agar CTA lebih eksplisit dan mudah dipindai */}
                        <aside className="w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 sm:p-5 lg:w-72">
                            <div className="space-y-4">
                                <div>
                                    <p className="text-sm font-medium uppercase tracking-wide text-gray-500">
                                        Tindakan
                                    </p>
                                    <p className="mt-1 text-base leading-relaxed text-gray-700">
                                        {isPending
                                            ? 'Tinjau undangan ini dan pilih respons yang sesuai.'
                                            : 'Undangan ini sudah memiliki keputusan akhir.'}
                                    </p>
                                </div>

                                {isPending ? (
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                                        <button
                                            onClick={() => handle('diterima')}
                                            disabled={responding === u.id}
                                            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-gray-700 disabled:opacity-50"
                                        >
                                            {responding === u.id ? 'Memproses Penerimaan...' : 'Terima Undangan'}
                                        </button>
                                        <button
                                            onClick={() => handle('ditolak')}
                                            disabled={responding === u.id}
                                            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors duration-200 hover:bg-gray-50 disabled:opacity-50"
                                        >
                                            Tolak Undangan
                                        </button>
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                                        <p className="text-sm font-medium text-gray-500">Keputusan</p>
                                        <p className="mt-1 text-base font-semibold text-gray-900">
                                            {STATUS_LABEL[u.statusUndangan] || u.statusUndangan}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </aside>
                    </div>
                </div>
            </div>
        </article>
    )
}

// ── Halaman Utama ─────────────────────────────────────────────────────────────

export default function UndanganPage() {
    const [undangan, setUndangan] = useState([])
    const [loading, setLoading] = useState(true)
    const [responding, setResponding] = useState(null)

    const fetchUndangan = useCallback(() => {
        setLoading(true)
        proposalDosenApi.getMyInvitations()
            .then(res => setUndangan(res.data.data || []))
            .catch(() => setUndangan([]))
            .finally(() => setLoading(false))
    }, [])

    useEffect(() => { fetchUndangan() }, [fetchUndangan])

    const handleRespond = async (id, status, setMsg) => {
        setResponding(id)
        try {
            await proposalDosenApi.respondInvitation(id, status)
            setMsg(status === 'diterima' ? 'Undangan berhasil diterima.' : 'Undangan ditolak.')
            fetchUndangan()
            refreshInvitationBadge() // update badge di sidebar
        } catch (e) {
            setMsg(e.response?.data?.message || 'Gagal merespons undangan.')
        } finally {
            setResponding(null)
        }
    }

    const pending = undangan.filter(u => u.statusUndangan === 'pending')
    const riwayat = undangan.filter(u => u.statusUndangan !== 'pending')

    return (
        <main className="flex-1 overflow-auto bg-gray-50">
            <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div className="space-y-6">
                    {/* Header halaman */}
                    <header className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                            <div className="max-w-3xl space-y-3">
                                <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                                    Manajemen Kolaborasi Proposal
                                </p>
                                <div className="space-y-2">
                                    <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl">
                                        Undangan Tim Proposal
                                    </h1>
                                    <p className="text-base leading-relaxed text-gray-600 sm:text-lg">
                                        Tinjau, terima, atau tolak undangan sebagai anggota tim proposal secara jelas
                                        dan terstruktur.
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:min-w-[420px]">
                                <section className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
                                    <p className="text-sm font-medium text-gray-500">Total Undangan</p>
                                    <p className="mt-2 text-2xl font-semibold text-gray-900">{undangan.length}</p>
                                </section>
                                <section className="rounded-xl border border-gray-200 bg-yellow-50 px-4 py-4">
                                    <p className="text-sm font-medium text-yellow-700">Menunggu Respons</p>
                                    <p className="mt-2 text-2xl font-semibold text-yellow-700">{pending.length}</p>
                                </section>
                                <section className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
                                    <p className="text-sm font-medium text-gray-500">Riwayat Keputusan</p>
                                    <p className="mt-2 text-2xl font-semibold text-gray-900">{riwayat.length}</p>
                                </section>
                            </div>
                        </div>
                    </header>

                    {loading ? (
                        <section className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
                            <p className="text-base font-medium text-gray-500">Memuat data undangan tim...</p>
                        </section>
                    ) : undangan.length === 0 ? (
                        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
                            <EmptyState />
                        </section>
                    ) : (
                        <div className="space-y-8">
                            {pending.length > 0 && (
                                <section className="space-y-4">
                                    <header className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <h2 className="text-xl font-semibold text-gray-900">Undangan Menunggu Respons</h2>
                                            <p className="mt-1 text-base leading-relaxed text-gray-600">
                                                Bagian ini menampilkan undangan yang masih memerlukan keputusan Anda.
                                            </p>
                                        </div>
                                        <div className="inline-flex items-center rounded-full bg-yellow-400 px-4 py-2 text-sm font-semibold text-white">
                                            {pending.length} Undangan Aktif
                                        </div>
                                    </header>

                                    <div className="space-y-4">
                                        {pending.map(u => (
                                            <UndanganCard
                                                key={u.id}
                                                undangan={u}
                                                onRespond={handleRespond}
                                                responding={responding}
                                            />
                                        ))}
                                    </div>
                                </section>
                            )}

                            {riwayat.length > 0 && (
                                <section className="space-y-4">
                                    <header className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                                        <h2 className="text-xl font-semibold text-gray-900">Riwayat Respons Undangan</h2>
                                        <p className="mt-1 text-base leading-relaxed text-gray-600">
                                            Bagian ini berisi undangan yang sudah diterima atau ditolak sebelumnya.
                                        </p>
                                    </header>

                                    <div className="space-y-4">
                                        {riwayat.map(u => (
                                            <UndanganCard
                                                key={u.id}
                                                undangan={u}
                                                onRespond={handleRespond}
                                                responding={responding}
                                            />
                                        ))}
                                    </div>
                                </section>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}