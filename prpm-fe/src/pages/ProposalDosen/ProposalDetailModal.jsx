import { useEffect, useState } from 'react'
import { proposalDosenApi } from '../../api/Proposaldosen'
import { Modal, Badge, InfoRow, SectionBox } from './components'
import { JENIS_LABEL, STATUS_LABEL, STATUS_COLOR, UNDANGAN_COLOR } from './constants'
import { LaporanTab } from './LaporanTab'
import { DokumenTab } from './DokumenTab'

// ── Modal Detail Proposal ─────────────────────────────────────────────────────

export function ProposalDetailModal({ proposalId, onClose, onRefresh }) {
    const [detail, setDetail] = useState(null)
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('info')
    const [submitting, setSubmitting] = useState(false)
    const [msg, setMsg] = useState('')

    useEffect(() => {
        proposalDosenApi.getById(proposalId)
            .then(res => setDetail(res.data.data))
            .catch(() => setDetail(null))
            .finally(() => setLoading(false))
    }, [proposalId])

    // Cek apakah ada anggota yang belum merespons undangan
    const anggotaPending = (detail?.anggota || []).filter(a => a.statusUndangan === 'pending')
    const anggotaDitolak = (detail?.anggota || []).filter(a => a.statusUndangan === 'ditolak')
    const semuaAnggotaSetuju = anggotaPending.length === 0 && anggotaDitolak.length === 0
    const adaAnggota = (detail?.anggota || []).length > 0
    const bisaDiajukan = !adaAnggota || semuaAnggotaSetuju

    const handleSubmit = async () => {
        if (!bisaDiajukan) return
        if (!confirm('Ajukan proposal ini ke PRPM?')) return
        setSubmitting(true); setMsg('')
        try {
            await proposalDosenApi.submit(proposalId)
            setMsg('Proposal berhasil diajukan!')
            onRefresh?.()
            const res = await proposalDosenApi.getById(proposalId)
            setDetail(res.data.data)
        } catch (e) {
            setMsg(e.response?.data?.message || 'Gagal mengajukan proposal.')
        } finally {
            setSubmitting(false)
        }
    }

    const TABS = [
        { key: 'info', label: 'Informasi' },
        { key: 'anggota', label: 'Anggota Tim' },
        { key: 'review', label: 'Hasil Review' },
        { key: 'laporan', label: 'Laporan' },
        { key: 'dokumen', label: 'Dokumen' },
    ]

    return (
        <Modal title="Detail Proposal" onClose={onClose} wide>
            {loading ? (
                <p className="text-sm text-gray-400 py-8 text-center">Memuat detail...</p>
            ) : !detail ? (
                <p className="text-sm text-red-500 py-8 text-center">Gagal memuat data.</p>
            ) : (
                <div className="space-y-4">
                    <div>
                        <h2 className="text-base font-semibold text-gray-900 leading-snug">{detail.judul}</h2>
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                            <Badge label={JENIS_LABEL[detail.jenis] || detail.jenis} className="bg-gray-100 text-gray-600" />
                            <Badge label={STATUS_LABEL[detail.status] || detail.status} className={STATUS_COLOR[detail.status] || 'bg-gray-100 text-gray-600'} />
                            {detail.periode && (
                                <Badge label={`${detail.periode.nama} ${detail.periode.tahun}`} className="bg-blue-50 text-blue-600" />
                            )}
                        </div>
                    </div>

                    {(detail.status === 'draft' || detail.status === 'revisi') && (
                        <div className="space-y-2">
                            <div className="flex items-center gap-3 flex-wrap">
                                <button
                                    onClick={handleSubmit}
                                    disabled={submitting || !bisaDiajukan}
                                    title={!bisaDiajukan ? 'Semua anggota harus menyetujui undangan sebelum proposal bisa diajukan' : ''}
                                    className={`text-xs px-4 py-1.5 rounded-lg font-medium transition-colors ${bisaDiajukan ? 'bg-gray-900 text-white hover:bg-gray-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'} disabled:opacity-50`}
                                >
                                    {submitting ? 'Mengajukan...' : 'Ajukan ke PRPM'}
                                </button>
                                {msg && <p className={`text-xs ${msg.includes('berhasil') ? 'text-green-600' : 'text-red-600'}`}>{msg}</p>}
                            </div>
                            {!bisaDiajukan && (
                                <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                                    <svg className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                                    </svg>
                                    <p className="text-xs text-amber-700">
                                        Proposal belum dapat diajukan.{' '}
                                        {anggotaPending.length > 0 && (
                                            <span><strong>{anggotaPending.length} anggota</strong> belum merespons undangan.</span>
                                        )}
                                        {anggotaDitolak.length > 0 && (
                                            <span> <strong>{anggotaDitolak.length} anggota</strong> menolak undangan — hapus atau ganti anggota tersebut.</span>
                                        )}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {detail.catatanRevisi && (
                        <div className="bg-yellow-50 border border-yellow-100 rounded-lg px-4 py-3">
                            <p className="text-xs font-semibold text-yellow-700 mb-1">Catatan Revisi</p>
                            <p className="text-sm text-yellow-800 whitespace-pre-line">{detail.catatanRevisi}</p>
                        </div>
                    )}

                    <div className="border-b border-gray-100 flex gap-0 overflow-x-auto">
                        {TABS.map(tab => (
                            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                                className={`text-xs font-medium px-3 py-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.key ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {activeTab === 'info' && (
                        <div className="space-y-3">
                            <SectionBox title="Data Umum">
                                <InfoRow label="ID Proposal" value={`#${detail.id}`} />
                                <InfoRow label="Judul" value={detail.judul} />
                                <InfoRow label="Jenis Kegiatan" value={JENIS_LABEL[detail.jenis] || detail.jenis} />
                                <InfoRow label="Status" value={STATUS_LABEL[detail.status] || detail.status} />
                                <InfoRow label="Anggaran" value={detail.anggaran ? `Rp ${Number(detail.anggaran).toLocaleString('id-ID')}` : '—'} />
                                <InfoRow label="Periode" value={detail.periode ? `${detail.periode.nama} (${detail.periode.tahun})` : '—'} />
                                <InfoRow label="Tanggal Diajukan" value={detail.submittedAt ? new Date(detail.submittedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '—'} />
                                <InfoRow label="Dibuat" value={new Date(detail.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })} />
                            </SectionBox>
                            <SectionBox title="Abstrak">
                                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{detail.abstrak || '—'}</p>
                            </SectionBox>
                            {(detail.dokumenUrl || detail.dokumenNama) && (
                                <SectionBox title="Dokumen Utama">
                                    {detail.dokumenNama ? (
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                                                <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">{detail.dokumenNama}</p>
                                                {detail.dokumenUkuran && (
                                                    <p className="text-xs text-gray-400">{(detail.dokumenUkuran / 1024).toFixed(1)} KB · {detail.dokumenMime?.includes('pdf') ? 'PDF' : 'DOCX'}</p>
                                                )}
                                            </div>
                                            <a
                                                href={proposalDosenApi.getDokumenUrl(detail.id)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs font-medium text-blue-600 hover:text-blue-800 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors shrink-0"
                                            >
                                                Unduh / Lihat
                                            </a>
                                        </div>
                                    ) : (
                                        <a href={detail.dokumenUrl} target="_blank" rel="noopener noreferrer"
                                            className="text-sm text-blue-600 hover:underline break-all">{detail.dokumenUrl}</a>
                                    )}
                                </SectionBox>
                            )}
                        </div>
                    )}

                    {activeTab === 'anggota' && (
                        <div className="space-y-3">
                            {!detail.anggota || detail.anggota.length === 0 ? (
                                <p className="text-sm text-gray-400 py-4 text-center">Tidak ada anggota tim.</p>
                            ) : (
                                <>
                                    {(detail.status === 'draft' || detail.status === 'revisi') && (
                                        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs ${bisaDiajukan ? 'bg-green-50 border-green-100 text-green-700' : 'bg-amber-50 border-amber-100 text-amber-700'}`}>
                                            {bisaDiajukan ? (
                                                <>
                                                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                    Semua anggota telah menyetujui — proposal siap diajukan.
                                                </>
                                            ) : (
                                                <>
                                                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                    Menunggu persetujuan anggota sebelum proposal bisa diajukan ke PRPM.
                                                </>
                                            )}
                                        </div>
                                    )}
                                    <div className="space-y-2">
                                        {detail.anggota.map((a) => (
                                            <div key={a.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-600">
                                                        {(a.user?.name || '?').charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900">{a.user?.fullName || a.user?.name}</p>
                                                        <p className="text-xs text-gray-400">{a.user?.email}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Badge label={a.peran} className="bg-gray-100 text-gray-600" />
                                                    <Badge
                                                        label={a.statusUndangan === 'diterima' ? 'Diterima' : a.statusUndangan === 'ditolak' ? 'Ditolak' : 'Menunggu'}
                                                        className={UNDANGAN_COLOR[a.statusUndangan] || 'bg-gray-100 text-gray-500'}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    {activeTab === 'review' && (
                        <div>
                            {!detail.reviews || detail.reviews.length === 0 ? (
                                <p className="text-sm text-gray-400 py-4 text-center">Belum ada hasil review.</p>
                            ) : (
                                <div className="space-y-4">
                                    {detail.reviews.map((rv) => (
                                        <div key={rv.id} className="border border-gray-100 rounded-lg overflow-hidden">
                                            <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-semibold text-gray-700">{rv.reviewer?.fullName || rv.reviewer?.name}</span>
                                                    {rv.isDone && <Badge label="Final" className="bg-green-50 text-green-600" />}
                                                </div>
                                                {rv.rekomendasi && <span className="text-xs font-medium text-gray-600">Rekomendasi: {STATUS_LABEL[rv.rekomendasi] || rv.rekomendasi}</span>}
                                            </div>
                                            <div className="px-4 py-3 space-y-2">
                                                {[{ label: 'Relevansi', val: rv.nilaiRelevansi }, { label: 'Metodologi', val: rv.nilaiMetodologi }, { label: 'Anggaran', val: rv.nilaiAnggaran }, { label: 'Luaran', val: rv.nilaiLuaran }]
                                                    .filter(n => n.val !== null && n.val !== undefined).map(n => (
                                                        <div key={n.label} className="flex items-center gap-3">
                                                            <span className="text-xs text-gray-400 w-24">{n.label}</span>
                                                            <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                                <div className="h-full bg-gray-900 rounded-full" style={{ width: `${(n.val / 5) * 100}%` }} />
                                                            </div>
                                                            <span className="text-xs font-medium text-gray-900 w-4">{n.val}</span>
                                                        </div>
                                                    ))}
                                                {rv.catatan && <div className="pt-1"><p className="text-xs text-gray-400 mb-1">Catatan:</p><p className="text-sm text-gray-700 whitespace-pre-line">{rv.catatan}</p></div>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'laporan' && (
                        <LaporanTab
                            proposalId={detail.id}
                            laporan={detail.laporan || []}
                            status={detail.status}
                            onRefresh={async () => {
                                const res = await proposalDosenApi.getById(proposalId)
                                setDetail(res.data.data)
                                onRefresh?.()
                            }}
                        />
                    )}

                    {activeTab === 'dokumen' && (
                        <DokumenTab
                            proposalId={detail.id}
                            dokumenLampiran={detail.dokumenLampiran || []}
                            status={detail.status}
                            onRefresh={async () => {
                                const res = await proposalDosenApi.getById(proposalId)
                                setDetail(res.data.data)
                                onRefresh?.()
                            }}
                        />
                    )}
                </div>
            )}
        </Modal>
    )
}