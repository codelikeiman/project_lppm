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
        <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${className}`}>
            {label}
        </span>
    )
}

function EmptyState() {
    return (
        <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </div>
            <p className="text-sm font-medium text-gray-600">Tidak ada undangan</p>
            <p className="text-xs text-gray-400 mt-1">Anda akan menerima undangan saat ditambahkan sebagai anggota tim proposal.</p>
        </div>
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
        <div className={`bg-white border rounded-xl overflow-hidden ${isPending ? 'border-gray-200' : 'border-gray-100'}`}>
            {/* Status bar tipis di kiri */}
            <div className="flex">
                <div className={`w-1 shrink-0 ${u.statusUndangan === 'pending' ? 'bg-yellow-400' : u.statusUndangan === 'diterima' ? 'bg-green-400' : 'bg-red-300'}`} />
                <div className="flex-1 p-4">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                        {/* Info proposal */}
                        <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-center gap-2 flex-wrap">
                                <Badge
                                    label={STATUS_LABEL[u.statusUndangan] || u.statusUndangan}
                                    className={`border ${STATUS_COLOR[u.statusUndangan] || 'bg-gray-100 text-gray-500 border-gray-100'}`}
                                />
                                <Badge label={JENIS_LABEL[u.proposal.jenis] || u.proposal.jenis} className="bg-gray-100 text-gray-500" />
                                <Badge label={`Peran: ${u.peran}`} className="bg-blue-50 text-blue-600" />
                            </div>

                            <p className="text-sm font-semibold text-gray-900 leading-snug">{u.proposal.judul}</p>

                            <div className="flex items-center gap-1.5 text-xs text-gray-400">
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <span>Diusulkan oleh <span className="font-medium text-gray-600">{u.proposal.pengusul.fullName || u.proposal.pengusul.name}</span></span>
                                {u.proposal.periode && (
                                    <>
                                        <span className="text-gray-300">·</span>
                                        <span>{u.proposal.periode.nama} {u.proposal.periode.tahun}</span>
                                    </>
                                )}
                            </div>

                            <p className="text-xs text-gray-300">
                                Undangan diterima {new Date(u.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                            </p>
                        </div>

                        {/* Tombol respons (hanya jika pending) */}
                        {isPending && (
                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    onClick={() => handle('diterima')}
                                    disabled={responding === u.id}
                                    className="text-xs px-4 py-1.5 rounded-lg bg-gray-900 text-white hover:bg-gray-700 font-medium transition-colors disabled:opacity-50"
                                >
                                    {responding === u.id ? '...' : 'Terima'}
                                </button>
                                <button
                                    onClick={() => handle('ditolak')}
                                    disabled={responding === u.id}
                                    className="text-xs px-4 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
                                >
                                    Tolak
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Pesan feedback */}
                    {msg && (
                        <p className={`text-xs mt-2 ${msg.includes('Gagal') ? 'text-red-500' : 'text-green-600'}`}>{msg}</p>
                    )}
                </div>
            </div>
        </div>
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
        <div className="flex-1 overflow-auto bg-gray-50">
            <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">

                {/* Header */}
                <div>
                    <h1 className="text-lg font-semibold text-gray-900">Undangan Tim</h1>
                    <p className="text-sm text-gray-400 mt-0.5">Terima atau tolak undangan sebagai anggota tim proposal</p>
                </div>

                {loading ? (
                    <div className="py-16 text-center">
                        <p className="text-sm text-gray-400">Memuat undangan...</p>
                    </div>
                ) : undangan.length === 0 ? (
                    <div className="bg-white border border-gray-200 rounded-xl">
                        <EmptyState />
                    </div>
                ) : (
                    <div className="space-y-6">

                        {/* Menunggu Respons */}
                        {pending.length > 0 && (
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Menunggu Respons</h2>
                                    <span className="text-xs font-medium bg-yellow-400 text-white rounded-full px-1.5 py-0.5 leading-none">
                                        {pending.length}
                                    </span>
                                </div>
                                <div className="space-y-3">
                                    {pending.map(u => (
                                        <UndanganCard
                                            key={u.id}
                                            undangan={u}
                                            onRespond={handleRespond}
                                            responding={responding}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Riwayat */}
                        {riwayat.length > 0 && (
                            <div className="space-y-3">
                                <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Riwayat</h2>
                                <div className="space-y-2">
                                    {riwayat.map(u => (
                                        <UndanganCard
                                            key={u.id}
                                            undangan={u}
                                            onRespond={handleRespond}
                                            responding={responding}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                    </div>
                )}

            </div>
        </div>
    )
}