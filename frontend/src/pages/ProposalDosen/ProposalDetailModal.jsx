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
        { key: 'info', label: 'Informasi Proposal' },
        { key: 'anggota', label: 'Anggota Tim' },
        { key: 'review', label: 'Hasil Review' },
        { key: 'laporan', label: 'Laporan' },
        { key: 'dokumen', label: 'Dokumen' },
    ]

    return (
        <Modal title="Detail Proposal" onClose={onClose} wide>
            {loading ? (
                <div className="rounded-2xl border border-gray-200 bg-white px-5 py-10 text-center">
                    <p className="text-base text-gray-500">Memuat detail proposal...</p>
                </div>
            ) : !detail ? (
                <div className="rounded-2xl border border-red-100 bg-red-50 px-5 py-10 text-center">
                    <p className="text-base font-medium text-red-600">Gagal memuat data proposal.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Header ringkas proposal */}
                    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-gray-500">Ringkasan proposal</p>
                                <h2 className="mt-2 text-2xl font-semibold leading-snug text-gray-900">{detail.judul}</h2>

                                <div className="mt-4 flex flex-wrap items-center gap-2">
                                    <Badge label={JENIS_LABEL[detail.jenis] || detail.jenis} className="bg-gray-100 text-gray-600" />
                                    <Badge label={STATUS_LABEL[detail.status] || detail.status} className={STATUS_COLOR[detail.status] || 'bg-gray-100 text-gray-600'} />
                                    {detail.periode && (
                                        <Badge label={`${detail.periode.nama} ${detail.periode.tahun}`} className="bg-blue-50 text-blue-600" />
                                    )}
                                </div>
                            </div>

                            {(detail.status === 'draft' || detail.status === 'revisi') && (
                                <aside className="w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 lg:max-w-sm">
                                    <p className="text-base font-semibold text-gray-900">Aksi proposal</p>
                                    <p className="mt-1 text-sm leading-relaxed text-gray-500">
                                        Proposal dapat diajukan ke PRPM setelah seluruh anggota menyetujui undangan.
                                    </p>

                                    <div className="mt-4 flex flex-col gap-3">
                                        <button
                                            onClick={handleSubmit}
                                            disabled={submitting || !bisaDiajukan}
                                            title={!bisaDiajukan ? 'Semua anggota harus menyetujui undangan sebelum proposal bisa diajukan' : ''}
                                            className={`inline-flex items-center justify-center rounded-xl px-4 py-3 text-base font-medium transition-colors ${bisaDiajukan ? 'bg-gray-900 text-white hover:bg-gray-700' : 'cursor-not-allowed bg-gray-200 text-gray-400'} disabled:opacity-50`}
                                        >
                                            {submitting ? 'Mengajukan proposal...' : 'Ajukan ke PRPM'}
                                        </button>

                                        {msg && (
                                            <p className={`text-sm ${msg.includes('berhasil') ? 'text-green-600' : 'text-red-600'}`}>
                                                {msg}
                                            </p>
                                        )}
                                    </div>
                                </aside>
                            )}
                        </div>

                        {!bisaDiajukan && (detail.status === 'draft' || detail.status === 'revisi') && (
                            <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50 px-4 py-4">
                                <p className="text-base font-semibold text-amber-700">Proposal belum dapat diajukan</p>
                                <p className="mt-1 text-sm leading-relaxed text-amber-700">
                                    {anggotaPending.length > 0 && (
                                        <span><strong>{anggotaPending.length} anggota</strong> belum merespons undangan.</span>
                                    )}
                                    {anggotaDitolak.length > 0 && (
                                        <span> <strong>{anggotaDitolak.length} anggota</strong> menolak undangan — hapus atau ganti anggota tersebut.</span>
                                    )}
                                </p>
                            </div>
                        )}

                        {detail.catatanRevisi && (
                            <div className="mt-4 rounded-2xl border border-yellow-100 bg-yellow-50 px-4 py-4">
                                <p className="text-base font-semibold text-yellow-700">Catatan revisi</p>
                                <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-yellow-800">{detail.catatanRevisi}</p>
                            </div>
                        )}
                    </section>

                    {/* Tab navigasi */}
                    <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
                        <div
                            role="tablist"
                            aria-label="Navigasi detail proposal"
                            className="flex gap-2 overflow-x-auto border-b border-gray-100 px-4 py-3"
                        >
                            {TABS.map(tab => (
                                <button
                                    key={tab.key}
                                    role="tab"
                                    aria-selected={activeTab === tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors ${activeTab === tab.key
                                        ? 'bg-gray-900 text-white'
                                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className="p-5">
                            {activeTab === 'info' && (
                                <div className="space-y-4">
                                    <SectionBox title="Data Umum Proposal">
                                        <InfoRow label="ID Proposal" value={`#${detail.id}`} />
                                        <InfoRow label="Judul Proposal" value={detail.judul} />
                                        <InfoRow label="Jenis Kegiatan" value={JENIS_LABEL[detail.jenis] || detail.jenis} />
                                        <InfoRow label="Status Proposal" value={STATUS_LABEL[detail.status] || detail.status} />
                                        <InfoRow label="Anggaran" value={detail.anggaran ? `Rp ${Number(detail.anggaran).toLocaleString('id-ID')}` : '—'} />
                                        <InfoRow label="Periode" value={detail.periode ? `${detail.periode.nama} (${detail.periode.tahun})` : '—'} />
                                        <InfoRow label="Tanggal Diajukan" value={detail.submittedAt ? new Date(detail.submittedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '—'} />
                                        <InfoRow label="Tanggal Dibuat" value={new Date(detail.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })} />
                                    </SectionBox>

                                    <SectionBox title="Abstrak Proposal">
                                        <p className="text-base leading-relaxed text-gray-700 whitespace-pre-line">{detail.abstrak || '—'}</p>
                                    </SectionBox>

                                    {(detail.dokumenUrl || detail.dokumenNama) && (
                                        <SectionBox title="Dokumen Utama Proposal">
                                            {detail.dokumenNama ? (
                                                <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-4 md:flex-row md:items-center">
                                                    <div className="flex items-start gap-4 min-w-0 flex-1">
                                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100">
                                                            <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                            </svg>
                                                        </div>

                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-base font-semibold text-gray-900">{detail.dokumenNama}</p>
                                                            {detail.dokumenUkuran && (
                                                                <p className="mt-1 text-sm text-gray-500">
                                                                    {(detail.dokumenUkuran / 1024).toFixed(1)} KB · {detail.dokumenMime?.includes('pdf') ? 'PDF' : 'DOCX'}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <a
                                                        href={proposalDosenApi.getDokumenUrl(detail.id)}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex shrink-0 items-center justify-center rounded-xl bg-blue-50 px-4 py-3 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-100 hover:text-blue-800"
                                                    >
                                                        Lihat dokumen
                                                    </a>
                                                </div>
                                            ) : (
                                                <a
                                                    href={detail.dokumenUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-base text-blue-600 hover:underline break-all"
                                                >
                                                    {detail.dokumenUrl}
                                                </a>
                                            )}
                                        </SectionBox>
                                    )}
                                </div>
                            )}

                            {activeTab === 'anggota' && (
                                <div className="space-y-4">
                                    {!detail.anggota || detail.anggota.length === 0 ? (
                                        <div className="rounded-2xl border border-gray-200 bg-white px-5 py-8 text-center">
                                            <p className="text-base font-medium text-gray-700">Tidak ada anggota tim</p>
                                            <p className="mt-1 text-sm text-gray-500">Proposal ini belum memiliki anggota tambahan.</p>
                                        </div>
                                    ) : (
                                        <>
                                            {(detail.status === 'draft' || detail.status === 'revisi') && (
                                                <div className={`rounded-2xl border px-4 py-4 text-sm leading-relaxed ${bisaDiajukan ? 'border-green-100 bg-green-50 text-green-700' : 'border-amber-100 bg-amber-50 text-amber-700'}`}>
                                                    {bisaDiajukan
                                                        ? 'Semua anggota telah menyetujui undangan. Proposal siap diajukan ke PRPM.'
                                                        : 'Masih ada anggota yang belum menyetujui undangan. Proposal belum dapat diajukan.'}
                                                </div>
                                            )}

                                            <div className="space-y-3">
                                                {detail.anggota.map((a) => (
                                                    <article key={a.id} className="rounded-2xl border border-gray-200 bg-white p-4">
                                                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                                                            <div className="flex items-center gap-4">
                                                                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 text-base font-semibold text-gray-600">
                                                                    {(a.user?.name || '?').charAt(0).toUpperCase()}
                                                                </div>
                                                                <div>
                                                                    <p className="text-base font-semibold text-gray-900">{a.user?.fullName || a.user?.name}</p>
                                                                    <p className="mt-1 text-sm text-gray-500">{a.user?.email}</p>
                                                                </div>
                                                            </div>

                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <Badge label={a.peran} className="bg-gray-100 text-gray-600" />
                                                                <Badge
                                                                    label={a.statusUndangan === 'diterima' ? 'Diterima' : a.statusUndangan === 'ditolak' ? 'Ditolak' : 'Menunggu respons'}
                                                                    className={UNDANGAN_COLOR[a.statusUndangan] || 'bg-gray-100 text-gray-500'}
                                                                />
                                                            </div>
                                                        </div>
                                                    </article>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {activeTab === 'review' && (
                                <div>
                                    {!detail.reviews || detail.reviews.length === 0 ? (
                                        <div className="rounded-2xl border border-gray-200 bg-white px-5 py-8 text-center">
                                            <p className="text-base font-medium text-gray-700">Belum ada hasil review</p>
                                            <p className="mt-1 text-sm text-gray-500">Penilaian reviewer akan tampil pada bagian ini setelah tersedia.</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {detail.reviews.map((rv) => (
                                                <article key={rv.id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                                                    <header className="flex flex-col gap-3 border-b border-gray-100 bg-gray-50 px-5 py-4 md:flex-row md:items-center md:justify-between">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="text-base font-semibold text-gray-800">{rv.reviewer?.fullName || rv.reviewer?.name}</span>
                                                            {rv.isDone && <Badge label="Final" className="bg-green-50 text-green-600" />}
                                                        </div>
                                                        {rv.rekomendasi && (
                                                            <span className="text-sm font-medium text-gray-600">
                                                                Rekomendasi: {STATUS_LABEL[rv.rekomendasi] || rv.rekomendasi}
                                                            </span>
                                                        )}
                                                    </header>

                                                    <div className="space-y-4 px-5 py-5">
                                                        {[{ label: 'Relevansi', val: rv.nilaiRelevansi }, { label: 'Metodologi', val: rv.nilaiMetodologi }, { label: 'Anggaran', val: rv.nilaiAnggaran }, { label: 'Luaran', val: rv.nilaiLuaran }]
                                                            .filter(n => n.val !== null && n.val !== undefined).map(n => (
                                                                <div key={n.label} className="grid grid-cols-1 gap-2 md:grid-cols-[140px_minmax(0,1fr)_40px] md:items-center">
                                                                    <span className="text-sm font-medium text-gray-600">{n.label}</span>
                                                                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                                                                        <div className="h-full rounded-full bg-gray-900" style={{ width: `${(n.val / 5) * 100}%` }} />
                                                                    </div>
                                                                    <span className="text-sm font-semibold text-gray-900">{n.val}</span>
                                                                </div>
                                                            ))}

                                                        {rv.catatan && (
                                                            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                                                                <p className="text-sm font-semibold text-gray-700">Catatan reviewer</p>
                                                                <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-gray-700">{rv.catatan}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </article>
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
                    </section>
                </div>
            )}
        </Modal>
    )
}