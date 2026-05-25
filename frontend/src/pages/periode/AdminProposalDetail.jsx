import { JENIS_LABEL, STATUS_LABEL, STATUS_COLOR } from './periodeConstants'
import { Badge, OverlayPanel, SectionLabel } from './periodeComponents'

// ─── Admin Proposal Detail ────────────────────────────────────────────────────

export default function AdminProposalDetail({ proposal, onClose, onBack }) {
    const ketua = proposal.pengusul
    const anggota = proposal.anggota || []

    return (
        <OverlayPanel onClose={onClose} size="md">
            {/* Header detail */}
            <header className="border-b border-gray-100 px-6 py-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                            <button
                                onClick={onBack}
                                className="inline-flex items-center rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-50"
                                title="Kembali"
                            >
                                Kembali ke daftar
                            </button>
                            <span className="text-sm font-semibold text-gray-500">Detail Proposal</span>
                        </div>

                        <h1 className="mt-4 text-xl font-semibold leading-snug text-gray-900">
                            {proposal.judul}
                        </h1>

                        <div className="mt-4 flex flex-wrap gap-2">
                            <Badge
                                label={STATUS_LABEL[proposal.status] || proposal.status}
                                className={STATUS_COLOR[proposal.status] || 'bg-gray-100 text-gray-500'}
                            />
                            <Badge
                                label={JENIS_LABEL[proposal.jenis] || proposal.jenis}
                                className={proposal.jenis === 'penelitian' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}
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

            <main className="flex-1 overflow-y-auto px-6 py-6">
                <div className="space-y-6">
                    <section className="rounded-xl border border-gray-100 bg-white p-5">
                        <SectionLabel>Ketua Pengusul</SectionLabel>
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-900">
                                <span className="text-base font-bold text-white">
                                    {(ketua?.name || '?').charAt(0).toUpperCase()}
                                </span>
                            </div>
                            <div className="min-w-0">
                                <p className="text-base font-semibold text-gray-900">
                                    {ketua?.fullName || ketua?.name || '—'}
                                </p>
                                <p className="mt-1 text-sm text-gray-500">{ketua?.email || '—'}</p>
                            </div>
                        </div>
                    </section>

                    {anggota.length > 0 && (
                        <section className="rounded-xl border border-gray-100 bg-white p-5">
                            <SectionLabel>Anggota Tim</SectionLabel>
                            <div className="mb-4 text-sm text-gray-500">Jumlah anggota: {anggota.length}</div>
                            <div className="space-y-3">
                                {anggota.map((a) => (
                                    <article key={a.id} className="flex items-start gap-4 rounded-lg border border-gray-100 px-4 py-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                                            <span className="text-sm font-medium text-gray-700">
                                                {(a.user?.name || '?').charAt(0).toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-base font-medium text-gray-900">
                                                {a.user?.fullName || a.user?.name || '—'}
                                            </p>
                                            <p className="mt-1 text-sm text-gray-500">{a.peran || '—'}</p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </section>
                    )}

                    <section className="rounded-xl border border-gray-100 bg-white p-5">
                        <SectionLabel>Ringkasan Pengajuan</SectionLabel>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="rounded-lg border border-gray-100 px-4 py-4">
                                <p className="text-sm font-medium text-gray-500">Jenis Proposal</p>
                                <p className="mt-2 text-base font-semibold text-gray-900">
                                    {JENIS_LABEL[proposal.jenis] || proposal.jenis}
                                </p>
                            </div>

                            <div className="rounded-lg border border-gray-100 px-4 py-4">
                                <p className="text-sm font-medium text-gray-500">Anggaran</p>
                                <p className="mt-2 text-base font-semibold text-gray-900">
                                    {proposal.anggaran != null ? `Rp ${Number(proposal.anggaran).toLocaleString('id-ID')}` : '—'}
                                </p>
                            </div>
                        </div>
                    </section>
                </div>
            </main>
        </OverlayPanel>
    )
}