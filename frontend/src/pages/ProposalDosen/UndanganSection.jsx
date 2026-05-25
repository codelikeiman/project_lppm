import { useState, useCallback, useEffect } from 'react'
import { proposalDosenApi } from '../../api/Proposaldosen'
import { Badge } from './components'
import { JENIS_LABEL, UNDANGAN_COLOR } from './constants'

// ── Tab Undangan Saya ─────────────────────────────────────────────────────────

export function UndanganSection() {
    const [undangan, setUndangan] = useState([])
    const [loading, setLoading] = useState(true)
    const [responding, setResponding] = useState(null)
    const [msg, setMsg] = useState({})

    const fetchUndangan = useCallback(() => {
        setLoading(true)
        proposalDosenApi.getMyInvitations()
            .then(res => setUndangan(res.data.data || []))
            .catch(() => setUndangan([]))
            .finally(() => setLoading(false))
    }, [])

    useEffect(() => { fetchUndangan() }, [])

    const respond = async (id, status) => {
        setResponding(id); setMsg(m => ({ ...m, [id]: '' }))
        try {
            await proposalDosenApi.respondInvitation(id, status)
            setMsg(m => ({ ...m, [id]: status === 'diterima' ? 'Undangan diterima.' : 'Undangan ditolak.' }))
            fetchUndangan()
        } catch (e) {
            setMsg(m => ({ ...m, [id]: e.response?.data?.message || 'Gagal merespons.' }))
        } finally {
            setResponding(null)
        }
    }

    if (loading) return <p className="text-sm text-gray-400 py-10 text-center">Memuat undangan...</p>

    if (undangan.length === 0) {
        return (
            <div className="bg-white border border-gray-200 rounded-xl py-16 text-center">
                <p className="text-sm text-gray-400">Tidak ada undangan saat ini.</p>
                <p className="text-xs text-gray-300 mt-1">Anda akan menerima undangan saat ditambahkan sebagai anggota tim proposal.</p>
            </div>
        )
    }

    return (
        <div className="space-y-3">
            {undangan.map((u) => {
                const isPending = u.statusUndangan === 'pending'
                return (
                    <div key={u.id} className="bg-white border border-gray-200 rounded-xl p-4">
                        <div className="flex items-start justify-between gap-3 flex-wrap">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap mb-1">
                                    <Badge
                                        label={u.statusUndangan === 'diterima' ? 'Diterima' : u.statusUndangan === 'ditolak' ? 'Ditolak' : 'Menunggu Respons'}
                                        className={UNDANGAN_COLOR[u.statusUndangan] || 'bg-gray-100 text-gray-500'}
                                    />
                                    <Badge label={JENIS_LABEL[u.proposal.jenis] || u.proposal.jenis} className="bg-gray-100 text-gray-500" />
                                    <Badge label={`Peran: ${u.peran}`} className="bg-blue-50 text-blue-600" />
                                </div>
                                <p className="text-sm font-medium text-gray-900 leading-snug">{u.proposal.judul}</p>
                                <p className="text-xs text-gray-400 mt-1">
                                    Diusulkan oleh {u.proposal.pengusul.fullName || u.proposal.pengusul.name}
                                    {u.proposal.periode && ` · ${u.proposal.periode.nama} ${u.proposal.periode.tahun}`}
                                </p>
                                <p className="text-xs text-gray-300 mt-0.5">
                                    Undangan dikirim {new Date(u.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                </p>
                            </div>
                            {isPending && (
                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        onClick={() => respond(u.id, 'diterima')}
                                        disabled={responding === u.id}
                                        className="text-xs px-3 py-1.5 rounded-lg bg-gray-900 text-white hover:bg-gray-700 transition-colors font-medium disabled:opacity-50"
                                    >
                                        {responding === u.id ? '...' : 'Terima'}
                                    </button>
                                    <button
                                        onClick={() => respond(u.id, 'ditolak')}
                                        disabled={responding === u.id}
                                        className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
                                    >
                                        Tolak
                                    </button>
                                </div>
                            )}
                        </div>
                        {msg[u.id] && (
                            <p className={`text-xs mt-2 ${msg[u.id].includes('Gagal') ? 'text-red-500' : 'text-green-600'}`}>{msg[u.id]}</p>
                        )}
                    </div>
                )
            })}
        </div>
    )
}