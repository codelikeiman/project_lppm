import { useEffect, useState, useCallback } from 'react'
import api from '../../api/axios'
import { openDokumenWithAuth, STATUS_LABEL, STATUS_COLOR, JENIS_LABEL } from './periodeConstants'
import { Badge, Modal, OverlayPanel, SectionLabel } from './periodeComponents'

// ─── Ketua Proposal Detail ────────────────────────────────────────────────────

export default function KetuaProposalDetail({ proposalId, onClose, onBack }) {
    const [proposal, setProposal] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const [activeTab, setActiveTab] = useState('info')
    const [reviews, setReviews] = useState([])
    const [laporan, setLaporan] = useState([])
    const [dokumen, setDokumen] = useState([])
    const [subLoading, setSubLoading] = useState(false)

    const [statusModal, setStatusModal] = useState(false)
    const [statusForm, setStatusForm] = useState({ status: '', catatanRevisi: '' })
    const [statusSubmitting, setStatusSubmitting] = useState(false)
    const [statusError, setStatusError] = useState(null)

    const [reviewerModal, setReviewerModal] = useState(false)
    const [availableReviewers, setAvailableReviewers] = useState([])
    const [reviewerIds, setReviewerIds] = useState([])
    const [reviewerSubmitting, setReviewerSubmitting] = useState(false)
    const [reviewerError, setReviewerError] = useState(null)

    const fetchDetail = useCallback(async () => {
        setLoading(true); setError(null)
        try {
            const res = await api.get(`/proposals/${proposalId}`)
            setProposal(res.data.data)
        } catch {
            setError('Gagal memuat detail proposal')
        } finally {
            setLoading(false)
        }
    }, [proposalId])

    useEffect(() => { fetchDetail() }, [fetchDetail])

    useEffect(() => {
        if (!proposal) return
        const load = async () => {
            setSubLoading(true)
            try {
                if (activeTab === 'reviewer') {
                    const res = await api.get(`/proposals/${proposalId}/reviews`)
                    setReviews(res.data.data || [])
                } else if (activeTab === 'laporan') {
                    const res = await api.get(`/proposals/${proposalId}/laporan`)
                    setLaporan(res.data.data || [])
                } else if (activeTab === 'dokumen') {
                    const res = await api.get(`/proposals/${proposalId}/dokumen`)
                    setDokumen(res.data.data || [])
                }
            } catch { /* ignore */ } finally {
                setSubLoading(false)
            }
        }
        load()
    }, [activeTab, proposal, proposalId])

    const openStatusModal = () => {
        setStatusForm({ status: proposal?.status || '', catatanRevisi: proposal?.catatanRevisi || '' })
        setStatusError(null)
        setStatusModal(true)
    }

    const handleUpdateStatus = async () => {
        if (!statusForm.status) return
        setStatusSubmitting(true); setStatusError(null)
        try {
            await api.patch(`/proposals/${proposalId}/status`, {
                status: statusForm.status,
                ...(statusForm.catatanRevisi ? { catatanRevisi: statusForm.catatanRevisi } : {}),
            })
            setStatusModal(false)
            await fetchDetail()
        } catch (err) {
            setStatusError(err.response?.data?.message || 'Gagal memperbarui status')
        } finally {
            setStatusSubmitting(false)
        }
    }

    const openReviewerModal = async () => {
        setReviewerError(null)
        setReviewerIds(proposal?.reviewerTugasan?.map(r => r.reviewer?.id) || [])
        try {
            const res = await api.get('/users', { params: { role: 'reviewer', limit: 100 } })
            // Kumpulkan semua ID yang terlibat dalam proposal (ketua + anggota)
            const terlibatIds = new Set([
                proposal?.pengusul?.id,
                ...(proposal?.anggota?.map(a => a.user?.id ?? a.userId) ?? []),
            ].filter(Boolean))
            const filtered = (res.data.data || []).filter(r => !terlibatIds.has(r.id))
            setAvailableReviewers(filtered)
        } catch { setAvailableReviewers([]) }
        setReviewerModal(true)
    }

    const handleTugaskanReviewer = async () => {
        if (reviewerIds.length === 0) { setReviewerError('Pilih minimal 1 reviewer'); return }
        setReviewerSubmitting(true); setReviewerError(null)
        try {
            await api.post(`/proposals/${proposalId}/reviewers`, { reviewerIds })
            setReviewerModal(false)
            await fetchDetail()
        } catch (err) {
            setReviewerError(err.response?.data?.message || 'Gagal menugaskan reviewer')
        } finally {
            setReviewerSubmitting(false)
        }
    }

    const handleHapusReviewer = async (reviewerId) => {
        try {
            await api.delete(`/proposals/${proposalId}/reviewers/${reviewerId}`)
            await fetchDetail()
        } catch { /* ignore */ }
    }

    const TABS = [
        { id: 'info', label: 'Info' },
        { id: 'reviewer', label: 'Review' },
        { id: 'laporan', label: 'Laporan' },
        { id: 'dokumen', label: 'Dokumen' },
    ]

    if (loading) {
        return (
            <OverlayPanel onClose={onClose} size="lg">
                <div className="flex items-center justify-center py-20">
                    <p className="text-sm text-gray-400">Memuat...</p>
                </div>
            </OverlayPanel>
        )
    }

    if (error || !proposal) {
        return (
            <OverlayPanel onClose={onClose} size="lg">
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                    <p className="text-sm text-red-500">{error || 'Proposal tidak ditemukan'}</p>
                    <button onClick={onBack} className="text-xs text-gray-400 hover:text-gray-600">← Kembali</button>
                </div>
            </OverlayPanel>
        )
    }

    const p = proposal
    const ketua = p.pengusul
    const anggota = p.anggota || []
    const reviewerTugasan = p.reviewerTugasan || []
    const canChangeStatus = ['diajukan', 'review', 'revisi', 'disetujui', 'ditolak'].includes(p.status)

    return (
        <>
            <OverlayPanel onClose={onClose} size="lg">
                {/* Header */}
                <div className="flex items-start justify-between px-5 py-4 border-b border-gray-100 shrink-0">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                        <button
                            onClick={onBack}
                            className="mt-0.5 shrink-0 text-gray-400 hover:text-gray-700 transition-colors"
                            title="Kembali ke daftar"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-gray-900 leading-snug line-clamp-2">{p.judul}</p>
                            <div className="flex gap-1.5 mt-1.5 flex-wrap">
                                <Badge
                                    label={STATUS_LABEL[p.status] || p.status}
                                    className={STATUS_COLOR[p.status] || 'bg-gray-100 text-gray-500'}
                                />
                                <Badge
                                    label={JENIS_LABEL[p.jenis] || p.jenis}
                                    className={p.jenis === 'penelitian' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}
                                />
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors shrink-0 mt-0.5 ml-3">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 px-5 py-3 border-b border-gray-100 shrink-0">
                    <button
                        onClick={openStatusModal}
                        disabled={!canChangeStatus}
                        className="flex-1 text-xs font-medium border border-gray-200 text-gray-700 py-1.5 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        Ubah Status
                    </button>
                    <button
                        onClick={openReviewerModal}
                        disabled={!['diajukan', 'review'].includes(p.status)}
                        className="flex-1 text-xs font-medium bg-gray-900 text-white py-1.5 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        Tugaskan Reviewer
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-100 shrink-0">
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 text-xs py-2.5 font-medium transition-colors ${activeTab === tab.id
                                ? 'text-gray-900 border-b-2 border-gray-900'
                                : 'text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto px-5 py-5">

                    {/* ── Tab: Info ── */}
                    {activeTab === 'info' && (
                        <div className="space-y-5">
                            <div>
                                <SectionLabel>Abstrak</SectionLabel>
                                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{p.abstrak || '—'}</p>
                            </div>
                            <div>
                                <SectionLabel>Ketua / Pengusul</SectionLabel>
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center shrink-0">
                                        <span className="text-white text-xs font-bold">
                                            {(ketua?.name || ketua?.fullName || '?').charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {ketua?.fullName || ketua?.name || '—'}
                                        </p>
                                        <p className="text-xs text-gray-400 truncate">{ketua?.email || '—'}</p>
                                    </div>
                                </div>
                                {(ketua?.nidn || ketua?.programStudi) && (
                                    <div className="mt-1.5 space-y-0.5">
                                        {ketua?.nidn && <p className="text-xs text-gray-400">NIDN: {ketua.nidn}</p>}
                                        {ketua?.programStudi && <p className="text-xs text-gray-400">Prodi: {ketua.programStudi}</p>}
                                    </div>
                                )}
                            </div>
                            {anggota.length > 0 && (
                                <div>
                                    <SectionLabel>Anggota Tim ({anggota.length})</SectionLabel>
                                    <div className="space-y-2">
                                        {anggota.map((a) => (
                                            <div key={a.id} className="flex items-center gap-2.5">
                                                <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                                                    <span className="text-gray-600 text-xs font-medium">
                                                        {(a.user?.name || '?').charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm text-gray-900 truncate">{a.user?.fullName || a.user?.name || '—'}</p>
                                                    <p className="text-xs text-gray-400">{a.peran || 'anggota'}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            <div>
                                <SectionLabel>Periode</SectionLabel>
                                {p.periode ? (
                                    <p className="text-sm text-gray-900">{p.periode.nama} · {p.periode.tahun}</p>
                                ) : (
                                    <p className="text-sm text-gray-400">—</p>
                                )}
                            </div>
                            <div>
                                <SectionLabel>Anggaran</SectionLabel>
                                <p className="text-sm text-gray-900">
                                    {p.anggaran != null
                                        ? `Rp ${Number(p.anggaran).toLocaleString('id-ID')}`
                                        : '—'}
                                </p>
                            </div>
                            {p.dokumenNama && (
                                <div>
                                    <SectionLabel>Dokumen Proposal</SectionLabel>
                                    <button
                                        onClick={() => openDokumenWithAuth(p.id)}
                                        className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
                                    >
                                        <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        {p.dokumenNama}
                                        {p.dokumenUkuran && (
                                            <span className="text-xs text-gray-400">({(p.dokumenUkuran / 1024).toFixed(1)} KB)</span>
                                        )}
                                    </button>
                                </div>
                            )}
                            {p.catatanRevisi && (
                                <div>
                                    <SectionLabel>Catatan Revisi</SectionLabel>
                                    <div className="bg-yellow-50 border border-yellow-100 rounded-lg px-3 py-2.5">
                                        <p className="text-sm text-yellow-800 leading-relaxed">{p.catatanRevisi}</p>
                                    </div>
                                </div>
                            )}
                            {reviewerTugasan.length > 0 && (
                                <div>
                                    <SectionLabel>Reviewer Ditugaskan</SectionLabel>
                                    <div className="space-y-2">
                                        {reviewerTugasan.map((rt) => (
                                            <div key={rt.id} className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                                                        <span className="text-purple-700 text-xs font-medium">
                                                            {(rt.reviewer?.name || '?').charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-gray-900">
                                                        {rt.reviewer?.fullName || rt.reviewer?.name || '—'}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => handleHapusReviewer(rt.reviewer?.id)}
                                                    className="text-xs text-red-400 hover:text-red-600 transition-colors"
                                                >
                                                    Hapus
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            <div>
                                <SectionLabel>Timeline</SectionLabel>
                                <div className="space-y-1">
                                    <p className="text-xs text-gray-400">
                                        Dibuat: {new Date(p.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                                    </p>
                                    {p.submittedAt && (
                                        <p className="text-xs text-gray-400">
                                            Diajukan: {new Date(p.submittedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                                        </p>
                                    )}
                                    {p.approvedAt && (
                                        <p className="text-xs text-gray-400">
                                            Disetujui: {new Date(p.approvedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── Tab: Review ── */}
                    {activeTab === 'reviewer' && (
                        <div className="space-y-4">
                            {subLoading ? (
                                <p className="text-sm text-gray-400 text-center py-8">Memuat review...</p>
                            ) : reviews.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-sm text-gray-400">Belum ada review</p>
                                    <p className="text-xs text-gray-300 mt-1">Tugaskan reviewer terlebih dahulu</p>
                                </div>
                            ) : (
                                reviews.map((rv) => (
                                    <div key={rv.id} className="border border-gray-100 rounded-lg p-4 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-gray-900">
                                                {rv.reviewer?.fullName || rv.reviewer?.name || '—'}
                                            </p>
                                            <div className="flex items-center gap-1.5">
                                                {rv.isDone ? (
                                                    <Badge label="Selesai" className="bg-green-50 text-green-600" />
                                                ) : (
                                                    <Badge label="Draft" className="bg-gray-100 text-gray-500" />
                                                )}
                                                {rv.rekomendasi && (
                                                    <Badge
                                                        label={STATUS_LABEL[rv.rekomendasi] || rv.rekomendasi}
                                                        className={STATUS_COLOR[rv.rekomendasi] || 'bg-gray-100 text-gray-500'}
                                                    />
                                                )}
                                            </div>
                                        </div>
                                        {(rv.nilaiRelevansi != null || rv.nilaiMetodologi != null || rv.nilaiAnggaran != null || rv.nilaiLuaran != null) && (
                                            <div className="grid grid-cols-2 gap-2">
                                                {[
                                                    ['Relevansi', rv.nilaiRelevansi],
                                                    ['Metodologi', rv.nilaiMetodologi],
                                                    ['Anggaran', rv.nilaiAnggaran],
                                                    ['Luaran', rv.nilaiLuaran],
                                                ].map(([label, val]) => val != null && (
                                                    <div key={label} className="bg-gray-50 rounded-md px-2.5 py-2">
                                                        <p className="text-xs text-gray-400">{label}</p>
                                                        <p className="text-sm font-semibold text-gray-900">{val}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        {rv.catatan && (
                                            <div>
                                                <p className="text-xs text-gray-400 mb-1">Catatan</p>
                                                <p className="text-sm text-gray-700 leading-relaxed">{rv.catatan}</p>
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {/* ── Tab: Laporan ── */}
                    {activeTab === 'laporan' && (
                        <div className="space-y-3">
                            {subLoading ? (
                                <p className="text-sm text-gray-400 text-center py-8">Memuat laporan...</p>
                            ) : laporan.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-sm text-gray-400">Belum ada laporan</p>
                                    <p className="text-xs text-gray-300 mt-1">Laporan tersedia setelah proposal disetujui</p>
                                </div>
                            ) : (
                                laporan.map((l) => (
                                    <div key={l.id} className="border border-gray-100 rounded-lg p-4">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <Badge label={l.jenis} className="bg-gray-100 text-gray-600 mb-1.5" />
                                                <p className="text-sm font-medium text-gray-900">{l.judul}</p>
                                                {l.keterangan && <p className="text-xs text-gray-400 mt-1">{l.keterangan}</p>}
                                            </div>
                                        </div>
                                        <a
                                            href={l.dokumenUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 mt-2.5 text-xs text-blue-600 hover:underline"
                                        >
                                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                            </svg>
                                            Lihat Dokumen
                                        </a>
                                        <p className="text-xs text-gray-300 mt-1">
                                            {new Date(l.createdAt).toLocaleDateString('id-ID')}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {/* ── Tab: Dokumen ── */}
                    {activeTab === 'dokumen' && (
                        <div className="space-y-3">
                            {subLoading ? (
                                <p className="text-sm text-gray-400 text-center py-8">Memuat dokumen...</p>
                            ) : dokumen.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-sm text-gray-400">Belum ada dokumen lampiran</p>
                                </div>
                            ) : (
                                dokumen.map((d) => (
                                    <div key={d.id} className="flex items-center justify-between border border-gray-100 rounded-lg px-4 py-3">
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm text-gray-900 truncate">{d.namaFile}</p>
                                            {d.ukuran && (
                                                <p className="text-xs text-gray-400 mt-0.5">
                                                    {d.ukuran > 1024 * 1024
                                                        ? `${(d.ukuran / 1024 / 1024).toFixed(1)} MB`
                                                        : `${Math.round(d.ukuran / 1024)} KB`}
                                                </p>
                                            )}
                                        </div>
                                        <a
                                            href={d.fileUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="shrink-0 ml-3 text-xs text-blue-600 hover:underline"
                                        >
                                            Unduh
                                        </a>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </OverlayPanel>

            {/* ── Modal: Ubah Status ── */}
            {statusModal && (
                <Modal title="Ubah Status Proposal" onClose={() => setStatusModal(false)}>
                    <div className="space-y-4">
                        {statusError && (
                            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{statusError}</div>
                        )}
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Status Baru</label>
                            <select
                                value={statusForm.status}
                                onChange={(e) => setStatusForm(f => ({ ...f, status: e.target.value }))}
                                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-gray-400 transition-colors bg-gray-50 focus:bg-white"
                            >
                                <option value="">Pilih status...</option>
                                <option value="review">Review</option>
                                <option value="revisi">Revisi</option>
                                <option value="disetujui">Disetujui</option>
                                <option value="ditolak">Ditolak</option>
                            </select>
                        </div>
                        {statusForm.status === 'revisi' && (
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Catatan Revisi</label>
                                <textarea
                                    value={statusForm.catatanRevisi}
                                    onChange={(e) => setStatusForm(f => ({ ...f, catatanRevisi: e.target.value }))}
                                    rows={3}
                                    placeholder="Tulis catatan revisi untuk pengusul..."
                                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-gray-400 transition-colors bg-gray-50 focus:bg-white resize-none"
                                />
                            </div>
                        )}
                        <div className="flex gap-2 pt-1">
                            <button
                                onClick={() => setStatusModal(false)}
                                className="flex-1 text-sm border border-gray-200 text-gray-600 font-medium py-2 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleUpdateStatus}
                                disabled={statusSubmitting || !statusForm.status}
                                className="flex-1 bg-gray-900 text-white text-sm font-medium py-2 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {statusSubmitting ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* ── Modal: Tugaskan Reviewer ── */}
            {reviewerModal && (
                <Modal title="Tugaskan Reviewer" onClose={() => setReviewerModal(false)} wide>
                    <div className="space-y-4">
                        {reviewerError && (
                            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{reviewerError}</div>
                        )}
                        {availableReviewers.length === 0 ? (
                            <div className="text-center py-4 space-y-1">
                                <p className="text-sm text-gray-400">Tidak ada reviewer yang tersedia</p>
                                <p className="text-xs text-gray-300">Semua reviewer terdaftar sebagai anggota tim proposal ini.</p>
                            </div>
                        ) : (
                            <div className="space-y-2 max-h-60 overflow-y-auto">
                                <p className="text-xs text-gray-400 mb-2">Pilih reviewer (bisa lebih dari satu). Anggota tim proposal tidak ditampilkan.</p>
                                {availableReviewers.map((r) => {
                                    const checked = reviewerIds.includes(r.id)
                                    return (
                                        <label
                                            key={r.id}
                                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border cursor-pointer transition-colors ${checked ? 'border-gray-900 bg-gray-50' : 'border-gray-100 hover:border-gray-200'
                                                }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={() => {
                                                    setReviewerIds(prev =>
                                                        prev.includes(r.id) ? prev.filter(id => id !== r.id) : [...prev, r.id]
                                                    )
                                                }}
                                                className="w-4 h-4 accent-gray-900"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm text-gray-900">{r.fullName || r.name}</p>
                                                <p className="text-xs text-gray-400 truncate">{r.email}</p>
                                            </div>
                                        </label>
                                    )
                                })}
                            </div>
                        )}
                        <div className="flex gap-2 pt-1">
                            <button
                                onClick={() => setReviewerModal(false)}
                                className="flex-1 text-sm border border-gray-200 text-gray-600 font-medium py-2 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleTugaskanReviewer}
                                disabled={reviewerSubmitting}
                                className="flex-1 bg-gray-900 text-white text-sm font-medium py-2 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {reviewerSubmitting ? 'Menugaskan...' : `Tugaskan (${reviewerIds.length})`}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </>
    )
}