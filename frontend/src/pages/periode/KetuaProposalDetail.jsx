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
        { id: 'info', label: 'Informasi Proposal' },
        { id: 'reviewer', label: 'Hasil Review' },
        { id: 'laporan', label: 'Laporan Kegiatan' },
        { id: 'dokumen', label: 'Dokumen Pendukung' },
    ]

    if (loading) {
        return (
            <OverlayPanel onClose={onClose} size="lg">
                <div className="flex items-center justify-center py-24">
                    <p className="text-base text-gray-500">Memuat detail proposal...</p>
                </div>
            </OverlayPanel>
        )
    }

    if (error || !proposal) {
        return (
            <OverlayPanel onClose={onClose} size="lg">
                <div className="flex flex-col items-center justify-center gap-4 py-24">
                    <p className="text-base font-medium text-red-500">{error || 'Proposal tidak ditemukan'}</p>
                    <button
                        onClick={onBack}
                        className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-50"
                    >
                        Kembali ke daftar proposal
                    </button>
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
                {/* Header utama panel */}
                <header className="border-b border-gray-100 px-6 py-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-3">
                                <button
                                    onClick={onBack}
                                    className="inline-flex items-center rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-50"
                                    title="Kembali ke daftar"
                                >
                                    Kembali ke daftar
                                </button>
                                <span className="text-sm font-semibold text-gray-500">Detail Proposal</span>
                            </div>

                            <h1 className="mt-4 text-xl font-semibold leading-snug text-gray-900">
                                {p.judul}
                            </h1>

                            <div className="mt-4 flex flex-wrap gap-2">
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

                        <button
                            onClick={onClose}
                            className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition-colors duration-200 hover:bg-gray-50 hover:text-gray-900"
                        >
                            Tutup Panel
                        </button>
                    </div>
                </header>

                {/* Aksi utama */}
                <section className="border-b border-gray-100 px-6 py-4">
                    <div className="grid gap-3 md:grid-cols-2">
                        <button
                            onClick={openStatusModal}
                            disabled={!canChangeStatus}
                            className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition-colors duration-200 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Ubah Status Proposal
                        </button>
                        <button
                            onClick={openReviewerModal}
                            disabled={!['diajukan', 'review'].includes(p.status)}
                            className="inline-flex items-center justify-center rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Tugaskan Reviewer
                        </button>
                    </div>
                </section>

                {/* Navigasi tab */}
                <nav className="border-b border-gray-100 px-6 py-3">
                    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                        {TABS.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`rounded-lg border px-4 py-3 text-sm font-medium transition-colors duration-200 ${activeTab === tab.id
                                        ? 'border-gray-900 bg-gray-900 text-white'
                                        : 'border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </nav>

                <main className="flex-1 overflow-y-auto px-6 py-6">
                    {activeTab === 'info' && (
                        <div className="space-y-6">
                            <section className="rounded-xl border border-gray-100 p-5">
                                <SectionLabel>Ringkasan Proposal</SectionLabel>
                                <p className="text-base leading-relaxed text-gray-800 whitespace-pre-wrap">
                                    {p.abstrak || '—'}
                                </p>
                            </section>

                            <section className="grid gap-6 lg:grid-cols-2">
                                <article className="rounded-xl border border-gray-100 p-5">
                                    <SectionLabel>Ketua Pengusul</SectionLabel>
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-900">
                                            <span className="text-base font-bold text-white">
                                                {(ketua?.name || ketua?.fullName || '?').charAt(0).toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-base font-semibold text-gray-900">
                                                {ketua?.fullName || ketua?.name || '—'}
                                            </p>
                                            <p className="mt-1 text-sm text-gray-500">{ketua?.email || '—'}</p>
                                            {(ketua?.nidn || ketua?.programStudi) && (
                                                <div className="mt-3 space-y-1 text-sm text-gray-500">
                                                    {ketua?.nidn && <p>NIDN: {ketua.nidn}</p>}
                                                    {ketua?.programStudi && <p>Program Studi: {ketua.programStudi}</p>}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </article>

                                <article className="rounded-xl border border-gray-100 p-5">
                                    <SectionLabel>Informasi Pengajuan</SectionLabel>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="rounded-lg border border-gray-100 px-4 py-4">
                                            <p className="text-sm font-medium text-gray-500">Periode</p>
                                            {p.periode ? (
                                                <p className="mt-2 text-base font-semibold text-gray-900">{p.periode.nama} · {p.periode.tahun}</p>
                                            ) : (
                                                <p className="mt-2 text-base text-gray-500">—</p>
                                            )}
                                        </div>
                                        <div className="rounded-lg border border-gray-100 px-4 py-4">
                                            <p className="text-sm font-medium text-gray-500">Anggaran</p>
                                            <p className="mt-2 text-base font-semibold text-gray-900">
                                                {p.anggaran != null ? `Rp ${Number(p.anggaran).toLocaleString('id-ID')}` : '—'}
                                            </p>
                                        </div>
                                    </div>
                                </article>
                            </section>

                            {anggota.length > 0 && (
                                <section className="rounded-xl border border-gray-100 p-5">
                                    <SectionLabel>Anggota Tim</SectionLabel>
                                    <div className="mb-4 text-sm text-gray-500">Jumlah anggota tim: {anggota.length}</div>
                                    <div className="grid gap-3 md:grid-cols-2">
                                        {anggota.map((a) => (
                                            <article key={a.id} className="rounded-lg border border-gray-100 px-4 py-4">
                                                <div className="flex items-start gap-4">
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                                                        <span className="text-sm font-medium text-gray-700">
                                                            {(a.user?.name || '?').charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-base font-medium text-gray-900">
                                                            {a.user?.fullName || a.user?.name || '—'}
                                                        </p>
                                                        <p className="mt-1 text-sm text-gray-500">{a.peran || 'anggota'}</p>
                                                    </div>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {p.dokumenNama && (
                                <section className="rounded-xl border border-gray-100 p-5">
                                    <SectionLabel>Dokumen Proposal</SectionLabel>
                                    <div className="flex flex-col gap-3 rounded-lg border border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="min-w-0">
                                            <p className="text-base font-medium text-gray-900 break-words">{p.dokumenNama}</p>
                                            {p.dokumenUkuran && (
                                                <p className="mt-1 text-sm text-gray-500">Ukuran file: {(p.dokumenUkuran / 1024).toFixed(1)} KB</p>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => openDokumenWithAuth(p.id)}
                                            className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-blue-600 transition-colors duration-200 hover:bg-gray-50"
                                        >
                                            Lihat Dokumen
                                        </button>
                                    </div>
                                </section>
                            )}

                            {p.catatanRevisi && (
                                <section className="rounded-xl border border-yellow-100 bg-yellow-50 p-5">
                                    <SectionLabel>Catatan Revisi</SectionLabel>
                                    <p className="text-base leading-relaxed text-yellow-800">{p.catatanRevisi}</p>
                                </section>
                            )}

                            {reviewerTugasan.length > 0 && (
                                <section className="rounded-xl border border-gray-100 p-5">
                                    <SectionLabel>Reviewer Ditugaskan</SectionLabel>
                                    <div className="space-y-3">
                                        {reviewerTugasan.map((rt) => (
                                            <article key={rt.id} className="flex flex-col gap-3 rounded-lg border border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
                                                        <span className="text-sm font-medium text-purple-700">
                                                            {(rt.reviewer?.name || '?').charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                    <p className="text-base font-medium text-gray-900">
                                                        {rt.reviewer?.fullName || rt.reviewer?.name || '—'}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => handleHapusReviewer(rt.reviewer?.id)}
                                                    className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-red-500 transition-colors duration-200 hover:bg-gray-50"
                                                >
                                                    Hapus Reviewer
                                                </button>
                                            </article>
                                        ))}
                                    </div>
                                </section>
                            )}

                            <section className="rounded-xl border border-gray-100 p-5">
                                <SectionLabel>Timeline Proposal</SectionLabel>
                                <div className="grid gap-3 md:grid-cols-3">
                                    <div className="rounded-lg border border-gray-100 px-4 py-4">
                                        <p className="text-sm font-medium text-gray-500">Tanggal dibuat</p>
                                        <p className="mt-2 text-base font-semibold text-gray-900">
                                            {new Date(p.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                                        </p>
                                    </div>
                                    {p.submittedAt && (
                                        <div className="rounded-lg border border-gray-100 px-4 py-4">
                                            <p className="text-sm font-medium text-gray-500">Tanggal diajukan</p>
                                            <p className="mt-2 text-base font-semibold text-gray-900">
                                                {new Date(p.submittedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                                            </p>
                                        </div>
                                    )}
                                    {p.approvedAt && (
                                        <div className="rounded-lg border border-gray-100 px-4 py-4">
                                            <p className="text-sm font-medium text-gray-500">Tanggal disetujui</p>
                                            <p className="mt-2 text-base font-semibold text-gray-900">
                                                {new Date(p.approvedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </section>
                        </div>
                    )}

                    {activeTab === 'reviewer' && (
                        <div className="space-y-4">
                            {subLoading ? (
                                <p className="py-10 text-center text-base text-gray-500">Memuat hasil review...</p>
                            ) : reviews.length === 0 ? (
                                <div className="rounded-xl border border-gray-100 px-6 py-10 text-center">
                                    <p className="text-base font-medium text-gray-500">Belum ada review</p>
                                    <p className="mt-2 text-sm text-gray-400">Tugaskan reviewer terlebih dahulu.</p>
                                </div>
                            ) : (
                                reviews.map((rv) => (
                                    <article key={rv.id} className="space-y-4 rounded-xl border border-gray-100 p-5">
                                        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                                            <div>
                                                <p className="text-base font-semibold text-gray-900">
                                                    {rv.reviewer?.fullName || rv.reviewer?.name || '—'}
                                                </p>
                                                <p className="mt-1 text-sm text-gray-500">Hasil penilaian reviewer</p>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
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
                                            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                                                {[
                                                    ['Relevansi', rv.nilaiRelevansi],
                                                    ['Metodologi', rv.nilaiMetodologi],
                                                    ['Anggaran', rv.nilaiAnggaran],
                                                    ['Luaran', rv.nilaiLuaran],
                                                ].map(([label, val]) => val != null && (
                                                    <div key={label} className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-4">
                                                        <p className="text-sm font-medium text-gray-500">{label}</p>
                                                        <p className="mt-2 text-base font-semibold text-gray-900">{val}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {rv.catatan && (
                                            <section className="rounded-lg border border-gray-100 px-4 py-4">
                                                <p className="text-sm font-medium text-gray-500">Catatan Reviewer</p>
                                                <p className="mt-2 text-base leading-relaxed text-gray-800">{rv.catatan}</p>
                                            </section>
                                        )}
                                    </article>
                                ))
                            )}
                        </div>
                    )}

                    {activeTab === 'laporan' && (
                        <div className="space-y-4">
                            {subLoading ? (
                                <p className="py-10 text-center text-base text-gray-500">Memuat laporan...</p>
                            ) : laporan.length === 0 ? (
                                <div className="rounded-xl border border-gray-100 px-6 py-10 text-center">
                                    <p className="text-base font-medium text-gray-500">Belum ada laporan</p>
                                    <p className="mt-2 text-sm text-gray-400">Laporan tersedia setelah proposal disetujui.</p>
                                </div>
                            ) : (
                                laporan.map((l) => (
                                    <article key={l.id} className="rounded-xl border border-gray-100 p-5">
                                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                            <div className="min-w-0 flex-1">
                                                <Badge label={l.jenis} className="bg-gray-100 text-gray-600" />
                                                <p className="mt-3 text-base font-semibold text-gray-900">{l.judul}</p>
                                                {l.keterangan && (
                                                    <p className="mt-2 text-sm leading-relaxed text-gray-500">{l.keterangan}</p>
                                                )}
                                                <p className="mt-3 text-sm text-gray-400">
                                                    Tanggal unggah: {new Date(l.createdAt).toLocaleDateString('id-ID')}
                                                </p>
                                            </div>

                                            <a
                                                href={l.dokumenUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-blue-600 transition-colors duration-200 hover:bg-gray-50"
                                            >
                                                Lihat Dokumen
                                            </a>
                                        </div>
                                    </article>
                                ))
                            )}
                        </div>
                    )}

                    {activeTab === 'dokumen' && (
                        <div className="space-y-4">
                            {subLoading ? (
                                <p className="py-10 text-center text-base text-gray-500">Memuat dokumen...</p>
                            ) : dokumen.length === 0 ? (
                                <div className="rounded-xl border border-gray-100 px-6 py-10 text-center">
                                    <p className="text-base font-medium text-gray-500">Belum ada dokumen lampiran</p>
                                </div>
                            ) : (
                                dokumen.map((d) => (
                                    <article key={d.id} className="flex flex-col gap-4 rounded-xl border border-gray-100 p-5 md:flex-row md:items-center md:justify-between">
                                        <div className="min-w-0 flex-1">
                                            <p className="text-base font-medium text-gray-900 break-words">{d.namaFile}</p>
                                            {d.ukuran && (
                                                <p className="mt-2 text-sm text-gray-500">
                                                    Ukuran file:{' '}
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
                                            className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-blue-600 transition-colors duration-200 hover:bg-gray-50"
                                        >
                                            Unduh Dokumen
                                        </a>
                                    </article>
                                ))
                            )}
                        </div>
                    )}
                </main>
            </OverlayPanel>

            {statusModal && (
                <Modal title="Ubah Status Proposal" onClose={() => setStatusModal(false)}>
                    <div className="space-y-5">
                        {statusError && (
                            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                                {statusError}
                            </div>
                        )}

                        <section>
                            <label className="mb-2 block text-sm font-medium text-gray-700">Status Baru</label>
                            <select
                                value={statusForm.status}
                                onChange={(e) => setStatusForm(f => ({ ...f, status: e.target.value }))}
                                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-800 outline-none transition-colors duration-200 focus:border-gray-400 focus:bg-white"
                            >
                                <option value="">Pilih status...</option>
                                <option value="review">Review</option>
                                <option value="revisi">Revisi</option>
                                <option value="disetujui">Disetujui</option>
                                <option value="ditolak">Ditolak</option>
                            </select>
                        </section>

                        {statusForm.status === 'revisi' && (
                            <section>
                                <label className="mb-2 block text-sm font-medium text-gray-700">Catatan Revisi</label>
                                <textarea
                                    value={statusForm.catatanRevisi}
                                    onChange={(e) => setStatusForm(f => ({ ...f, catatanRevisi: e.target.value }))}
                                    rows={4}
                                    placeholder="Tulis catatan revisi untuk pengusul..."
                                    className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-800 outline-none transition-colors duration-200 focus:border-gray-400 focus:bg-white"
                                />
                            </section>
                        )}

                        <div className="grid gap-3 sm:grid-cols-2">
                            <button
                                onClick={() => setStatusModal(false)}
                                className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 transition-colors duration-200 hover:bg-gray-50"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleUpdateStatus}
                                disabled={statusSubmitting || !statusForm.status}
                                className="inline-flex items-center justify-center rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {statusSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {reviewerModal && (
                <Modal title="Tugaskan Reviewer" onClose={() => setReviewerModal(false)} wide>
                    <div className="space-y-5">
                        {reviewerError && (
                            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                                {reviewerError}
                            </div>
                        )}

                        {availableReviewers.length === 0 ? (
                            <div className="rounded-xl border border-gray-100 px-6 py-10 text-center">
                                <p className="text-base font-medium text-gray-500">Tidak ada reviewer yang tersedia</p>
                                <p className="mt-2 text-sm text-gray-400">
                                    Semua reviewer terdaftar sebagai anggota tim proposal ini.
                                </p>
                            </div>
                        ) : (
                            <section className="space-y-4">
                                <p className="text-sm leading-relaxed text-gray-500">
                                    Pilih reviewer yang akan ditugaskan. Anggota tim proposal tidak ditampilkan dalam daftar ini.
                                </p>

                                <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                                    {availableReviewers.map((r) => {
                                        const checked = reviewerIds.includes(r.id)
                                        return (
                                            <label
                                                key={r.id}
                                                className={`flex cursor-pointer items-start gap-4 rounded-xl border px-4 py-4 transition-colors duration-200 ${checked ? 'border-gray-900 bg-gray-50' : 'border-gray-100 hover:border-gray-200'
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
                                                    className="mt-1 h-5 w-5 accent-gray-900"
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-base font-medium text-gray-900">{r.fullName || r.name}</p>
                                                    <p className="mt-1 text-sm text-gray-500 break-all">{r.email}</p>
                                                </div>
                                            </label>
                                        )
                                    })}
                                </div>
                            </section>
                        )}

                        <div className="grid gap-3 sm:grid-cols-2">
                            <button
                                onClick={() => setReviewerModal(false)}
                                className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 transition-colors duration-200 hover:bg-gray-50"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleTugaskanReviewer}
                                disabled={reviewerSubmitting}
                                className="inline-flex items-center justify-center rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {reviewerSubmitting ? 'Menugaskan...' : `Tugaskan Reviewer (${reviewerIds.length})`}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </>
    )
}