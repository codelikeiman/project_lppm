import { JENIS_LABEL, STATUS_LABEL, STATUS_COLOR } from './periodeConstants'
import { Badge, OverlayPanel, SectionLabel } from './periodeComponents'

// ─── Admin Proposal Detail ────────────────────────────────────────────────────

export default function AdminProposalDetail({ proposal, onClose, onBack }) {
    const ketua = proposal.pengusul
    const anggota = proposal.anggota || []

    return (
        <OverlayPanel onClose={onClose} size="md">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onBack}
                        className="text-gray-400 hover:text-gray-700 transition-colors"
                        title="Kembali"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <span className="text-sm font-semibold text-gray-900">Detail Proposal</span>
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
                <div>
                    <SectionLabel>Judul</SectionLabel>
                    <p className="text-sm text-gray-900 leading-relaxed">{proposal.judul}</p>
                    <div className="flex gap-1.5 mt-2 flex-wrap">
                        <Badge label={STATUS_LABEL[proposal.status] || proposal.status} className={STATUS_COLOR[proposal.status] || 'bg-gray-100 text-gray-500'} />
                        <Badge label={JENIS_LABEL[proposal.jenis] || proposal.jenis} className={proposal.jenis === 'penelitian' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'} />
                    </div>
                </div>
                <div>
                    <SectionLabel>Ketua</SectionLabel>
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center shrink-0">
                            <span className="text-white text-xs font-bold">{(ketua?.name || '?').charAt(0).toUpperCase()}</span>
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{ketua?.fullName || ketua?.name || '—'}</p>
                            <p className="text-xs text-gray-400 truncate">{ketua?.email || '—'}</p>
                        </div>
                    </div>
                </div>
                {anggota.length > 0 && (
                    <div>
                        <SectionLabel>Anggota Tim ({anggota.length})</SectionLabel>
                        <div className="space-y-2">
                            {anggota.map((a) => (
                                <div key={a.id} className="flex items-center gap-2.5">
                                    <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                                        <span className="text-gray-600 text-xs font-medium">{(a.user?.name || '?').charAt(0).toUpperCase()}</span>
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm text-gray-900 truncate">{a.user?.fullName || a.user?.name || '—'}</p>
                                        <p className="text-xs text-gray-400">{a.peran || '—'}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                <div>
                    <SectionLabel>Anggaran</SectionLabel>
                    <p className="text-sm text-gray-900">
                        {proposal.anggaran != null ? `Rp ${Number(proposal.anggaran).toLocaleString('id-ID')}` : '—'}
                    </p>
                </div>
            </div>
        </OverlayPanel>
    )
}