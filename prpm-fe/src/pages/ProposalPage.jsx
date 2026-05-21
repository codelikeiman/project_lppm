import { useEffect, useState, useCallback } from 'react'
import { proposalApi } from '../api/proposal'
import { usersApi } from '../api/users'
import useAuthStore from '../store/authStore'

const openDokumenWithAuth = async (proposalId) => {
  const token = localStorage.getItem('accessToken')
  const base = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1'
  const res = await fetch(`${base}/proposals/${proposalId}/dokumen-utama`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  if (!res.ok) { alert('Gagal membuka dokumen'); return }
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank')
}

// ── Konstanta ─────────────────────────────────────────────────────────────────

const JENIS_LABEL = { penelitian: 'Penelitian', pengabdian: 'Pengabdian' }

const STATUS_LABEL = {
  draft: 'Draft',
  diajukan: 'Diajukan',
  review: 'Review',
  revisi: 'Revisi',
  disetujui: 'Disetujui',
  ditolak: 'Ditolak',
}

const STATUS_COLOR = {
  draft: 'bg-gray-100 text-gray-500',
  diajukan: 'bg-blue-50 text-blue-600',
  review: 'bg-purple-50 text-purple-600',
  revisi: 'bg-yellow-50 text-yellow-700',
  disetujui: 'bg-green-50 text-green-600',
  ditolak: 'bg-red-50 text-red-600',
}

const REKOMENDASI_COLOR = {
  disetujui: 'text-green-600',
  ditolak: 'text-red-600',
  revisi: 'text-yellow-600',
}

// ── Komponen Kecil ────────────────────────────────────────────────────────────

function Badge({ label, className }) {
  return (
    <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${className}`}>
      {label}
    </span>
  )
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-6 overflow-auto">
      <div className={`bg-white rounded-xl border border-gray-200 w-full shadow-lg flex flex-col max-h-[90vh] ${wide ? 'max-w-3xl' : 'max-w-md'}`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-5 py-4 overflow-auto">{children}</div>
      </div>
    </div>
  )
}

function InfoRow({ label, value }) {
  if (value === undefined || value === null || value === '') return null
  return (
    <div className="flex gap-3 py-2 border-b border-gray-50 last:border-0">
      <span className="text-xs text-gray-400 w-36 shrink-0 pt-0.5">{label}</span>
      <span className="text-sm text-gray-900 break-words flex-1">{value}</span>
    </div>
  )
}

function SectionBox({ title, children }) {
  return (
    <div className="border border-gray-100 rounded-lg overflow-hidden">
      <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100">
        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{title}</h4>
      </div>
      <div className="px-4 py-3">{children}</div>
    </div>
  )
}

function NilaiBar({ label, nilai }) {
  if (nilai === null || nilai === undefined) return null
  const pct = Math.min(100, Math.round((nilai / 100) * 100))
  return (
    <div className="mb-2">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-500">{label}</span>
        <span className="font-medium text-gray-900">{nilai}</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full bg-gray-900 rounded-full" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

// ── Modal Detail Proposal ─────────────────────────────────────────────────────

function ProposalDetailModal({ proposal, onClose, onStatusUpdated, reviewerList }) {
  const { user } = useAuthStore()
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('info')

  // Form update status
  const [showStatusForm, setShowStatusForm] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [catatanRevisi, setCatatanRevisi] = useState('')
  const [saving, setSaving] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')

  // Form tugaskan reviewer
  const [showReviewerForm, setShowReviewerForm] = useState(false)
  const [selectedReviewer, setSelectedReviewer] = useState('')
  const [savingReviewer, setSavingReviewer] = useState(false)

  const fetchDetail = useCallback(async () => {
    try {
      setLoading(true)
      const res = await proposalApi.getById(proposal.id)
      setDetail(res.data.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [proposal.id])

  useEffect(() => { fetchDetail() }, [fetchDetail])

  const handleUpdateStatus = async () => {
    if (!newStatus) return
    setSaving(true)
    setStatusMsg('')
    try {
      await proposalApi.updateStatus(proposal.id, {
        status: newStatus,
        ...(catatanRevisi ? { catatanRevisi } : {}),
      })
      setStatusMsg('Status berhasil diperbarui.')
      setShowStatusForm(false)
      await fetchDetail()
      onStatusUpdated?.()
    } catch (e) {
      setStatusMsg(e.response?.data?.message || 'Gagal memperbarui status.')
    } finally {
      setSaving(false)
    }
  }

  const handleTugaskanReviewer = async () => {
    if (!selectedReviewer) return
    setSavingReviewer(true)
    try {
      await proposalApi.tugaskanReviewer(proposal.id, {
        reviewerIds: [Number(selectedReviewer)],
      })
      setShowReviewerForm(false)
      setSelectedReviewer('')
      await fetchDetail()
    } catch (e) {
      alert(e.response?.data?.message || 'Gagal menugaskan reviewer.')
    } finally {
      setSavingReviewer(false)
    }
  }

  const handleHapusReviewer = async (reviewerId) => {
    if (!confirm('Hapus reviewer ini dari proposal?')) return
    try {
      await proposalApi.hapusReviewer(proposal.id, reviewerId)
      await fetchDetail()
    } catch (e) {
      alert(e.response?.data?.message || 'Gagal menghapus reviewer.')
    }
  }

  const roleNames = user?.roles
    ? (typeof user.roles[0] === 'string' ? user.roles : user.roles.map(r => r.role?.name || r.name || ''))
    : []
  const isKetua = roleNames.includes('ketua_prpm')
  const isAdmin = roleNames.includes('admin')
  const canManage = isKetua || isAdmin

  const TABS = [
    { key: 'info', label: 'Informasi' },
    { key: 'anggota', label: 'Anggota Tim' },
    { key: 'reviewer', label: 'Reviewer' },
    { key: 'review', label: 'Hasil Review' },
    { key: 'laporan', label: 'Laporan' },
    { key: 'dokumen', label: 'Dokumen' },
  ]

  return (
    <Modal title="Detail Proposal" onClose={onClose} wide>
      {loading ? (
        <p className="text-sm text-gray-400 py-6 text-center">Memuat detail...</p>
      ) : !detail ? (
        <p className="text-sm text-red-500 py-6 text-center">Gagal memuat data.</p>
      ) : (
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h2 className="text-base font-semibold text-gray-900 leading-snug">{detail.judul}</h2>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <Badge label={JENIS_LABEL[detail.jenis] || detail.jenis} className="bg-gray-100 text-gray-600" />
                <Badge label={STATUS_LABEL[detail.status] || detail.status} className={STATUS_COLOR[detail.status] || 'bg-gray-100 text-gray-600'} />
                {detail.periode && (
                  <Badge label={`${detail.periode.nama} ${detail.periode.tahun}`} className="bg-blue-50 text-blue-600" />
                )}
              </div>
            </div>
          </div>

          {/* Action buttons (ketua/admin) */}
          {canManage && (
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => { setShowStatusForm(!showStatusForm); setStatusMsg('') }}
                className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors font-medium"
              >
                Ubah Status
              </button>
              {(detail.status === 'diajukan' || detail.status === 'review') && (
                <button
                  onClick={() => setShowReviewerForm(!showReviewerForm)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-gray-900 text-white hover:bg-gray-700 transition-colors font-medium"
                >
                  + Tugaskan Reviewer
                </button>
              )}
            </div>
          )}

          {/* Form ubah status */}
          {showStatusForm && (
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 space-y-3">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Ubah Status Proposal</p>
              <select
                value={newStatus}
                onChange={e => setNewStatus(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 bg-white"
              >
                <option value="">-- Pilih Status --</option>
                {['diajukan', 'review', 'revisi', 'disetujui', 'ditolak'].map(s => (
                  <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                ))}
              </select>
              {newStatus === 'revisi' && (
                <textarea
                  placeholder="Catatan revisi (opsional)..."
                  value={catatanRevisi}
                  onChange={e => setCatatanRevisi(e.target.value)}
                  rows={3}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 resize-none"
                />
              )}
              {statusMsg && (
                <p className={`text-xs ${statusMsg.includes('berhasil') ? 'text-green-600' : 'text-red-600'}`}>{statusMsg}</p>
              )}
              <div className="flex gap-2">
                <button
                  onClick={handleUpdateStatus}
                  disabled={saving || !newStatus}
                  className="text-xs px-4 py-1.5 rounded-lg bg-gray-900 text-white hover:bg-gray-700 transition-colors font-medium disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
                <button onClick={() => setShowStatusForm(false)} className="text-xs px-4 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-white transition-colors">
                  Batal
                </button>
              </div>
            </div>
          )}

          {/* Form tugaskan reviewer */}
          {showReviewerForm && (
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 space-y-3">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Tugaskan Reviewer</p>
              {(() => {
                // Kumpulkan semua ID yang terlibat dalam proposal (ketua + anggota)
                const terlibatIds = new Set([
                  detail?.pengusul?.id,
                  ...(detail?.anggota?.map(a => a.user?.id ?? a.userId) ?? []),
                ].filter(Boolean))

                const eligibleReviewers = reviewerList.filter(r => !terlibatIds.has(r.id))
                const alreadyAssigned = detail?.reviewerTugasan?.map(rt => rt.reviewer?.id ?? rt.reviewerId) ?? []

                return (
                  <>
                    <select
                      value={selectedReviewer}
                      onChange={e => setSelectedReviewer(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 bg-white"
                    >
                      <option value="">-- Pilih Reviewer --</option>
                      {eligibleReviewers.map(r => (
                        <option key={r.id} value={r.id} disabled={alreadyAssigned.includes(r.id)}>
                          {r.fullName || r.name} ({r.email}){alreadyAssigned.includes(r.id) ? ' — sudah ditugaskan' : ''}
                        </option>
                      ))}
                    </select>
                    {eligibleReviewers.length === 0 && (
                      <p className="text-xs text-amber-600">Tidak ada reviewer yang tersedia — semua reviewer terdaftar sebagai anggota tim proposal ini.</p>
                    )}
                    {terlibatIds.size > 0 && (
                      <p className="text-xs text-gray-400">
                        {terlibatIds.size} anggota tim (termasuk ketua) tidak dapat ditugaskan sebagai reviewer.
                      </p>
                    )}
                  </>
                )
              })()}
              <div className="flex gap-2">
                <button
                  onClick={handleTugaskanReviewer}
                  disabled={savingReviewer || !selectedReviewer}
                  className="text-xs px-4 py-1.5 rounded-lg bg-gray-900 text-white hover:bg-gray-700 transition-colors font-medium disabled:opacity-50"
                >
                  {savingReviewer ? 'Menugaskan...' : 'Tugaskan'}
                </button>
                <button onClick={() => setShowReviewerForm(false)} className="text-xs px-4 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-white transition-colors">
                  Batal
                </button>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="border-b border-gray-100 flex gap-0 overflow-x-auto">
            {TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`text-xs font-medium px-3 py-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.key
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab: Informasi */}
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
                <InfoRow label="Tanggal Disetujui" value={detail.approvedAt ? new Date(detail.approvedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '—'} />
                <InfoRow label="Dibuat" value={new Date(detail.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })} />
                <InfoRow label="Diperbarui" value={new Date(detail.updatedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })} />
              </SectionBox>

              <SectionBox title="Abstrak">
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{detail.abstrak || '—'}</p>
              </SectionBox>

              {detail.catatanRevisi && (
                <SectionBox title="Catatan Revisi">
                  <p className="text-sm text-yellow-700 leading-relaxed whitespace-pre-line">{detail.catatanRevisi}</p>
                </SectionBox>
              )}

              {detail.dokumenNama && (
                <SectionBox title="Dokumen Utama">
                  <button
                    onClick={() => openDokumenWithAuth(detail.id)}
                    className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    {detail.dokumenNama}
                    {detail.dokumenUkuran && (
                      <span className="text-xs text-gray-400">({(detail.dokumenUkuran / 1024).toFixed(1)} KB)</span>
                    )}
                  </button>
                </SectionBox>
              )}

              <SectionBox title="Data Ketua / Pengusul">
                <InfoRow label="Nama" value={detail.pengusul?.fullName || detail.pengusul?.name} />
                <InfoRow label="Username" value={detail.pengusul?.name} />
                <InfoRow label="Email" value={detail.pengusul?.email} />
                <InfoRow label="NIDN" value={detail.pengusul?.nidn} />
                <InfoRow label="Program Studi" value={detail.pengusul?.programStudi} />
              </SectionBox>
            </div>
          )}

          {/* Tab: Anggota Tim */}
          {activeTab === 'anggota' && (
            <div>
              {!detail.anggota || detail.anggota.length === 0 ? (
                <p className="text-sm text-gray-400 py-4 text-center">Tidak ada anggota tim.</p>
              ) : (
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
                      <Badge label={a.peran} className="bg-gray-100 text-gray-600" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab: Reviewer */}
          {activeTab === 'reviewer' && (
            <div>
              {!detail.reviewerTugasan || detail.reviewerTugasan.length === 0 ? (
                <p className="text-sm text-gray-400 py-4 text-center">Belum ada reviewer ditugaskan.</p>
              ) : (
                <div className="space-y-2">
                  {detail.reviewerTugasan.map((rt) => (
                    <div key={rt.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center text-xs font-medium text-purple-600">
                          {(rt.reviewer?.name || '?').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{rt.reviewer?.fullName || rt.reviewer?.name}</p>
                          <p className="text-xs text-gray-400">
                            Ditugaskan {new Date(rt.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                      </div>
                      {canManage && (
                        <button
                          onClick={() => handleHapusReviewer(rt.reviewer?.id || rt.reviewerId)}
                          className="text-xs text-red-500 hover:text-red-700 transition-colors px-2 py-1 rounded hover:bg-red-50"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab: Hasil Review */}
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
                          {rv.isDone && <Badge label="Finalisasi" className="bg-green-50 text-green-600" />}
                        </div>
                        {rv.rekomendasi && (
                          <span className={`text-xs font-semibold ${REKOMENDASI_COLOR[rv.rekomendasi] || 'text-gray-600'}`}>
                            Rekomendasi: {STATUS_LABEL[rv.rekomendasi] || rv.rekomendasi}
                          </span>
                        )}
                      </div>
                      <div className="px-4 py-3 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <NilaiBar label="Relevansi" nilai={rv.nilaiRelevansi} />
                          <NilaiBar label="Metodologi" nilai={rv.nilaiMetodologi} />
                          <NilaiBar label="Anggaran" nilai={rv.nilaiAnggaran} />
                          <NilaiBar label="Luaran" nilai={rv.nilaiLuaran} />
                        </div>
                        {rv.catatan && (
                          <div>
                            <p className="text-xs text-gray-400 mb-1">Catatan:</p>
                            <p className="text-sm text-gray-700 whitespace-pre-line">{rv.catatan}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab: Laporan */}
          {activeTab === 'laporan' && (
            <div>
              {!detail.laporan || detail.laporan.length === 0 ? (
                <p className="text-sm text-gray-400 py-4 text-center">Belum ada laporan diunggah.</p>
              ) : (
                <div className="space-y-2">
                  {detail.laporan.map((l) => (
                    <div key={l.id} className="p-3 border border-gray-100 rounded-lg">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">{l.judul}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{l.jenis}</p>
                          {l.keterangan && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{l.keterangan}</p>}
                        </div>
                        <a href={l.dokumenUrl} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:underline shrink-0 mt-0.5">
                          Unduh
                        </a>
                      </div>
                      <p className="text-xs text-gray-300 mt-2">
                        {new Date(l.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab: Dokumen Lampiran */}
          {activeTab === 'dokumen' && (
            <div>
              {!detail.dokumenLampiran || detail.dokumenLampiran.length === 0 ? (
                <p className="text-sm text-gray-400 py-4 text-center">Belum ada dokumen lampiran.</p>
              ) : (
                <div className="space-y-2">
                  {detail.dokumenLampiran.map((d) => (
                    <div key={d.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                          <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{d.namaFile}</p>
                          {d.ukuran && (
                            <p className="text-xs text-gray-400">{(d.ukuran / 1024).toFixed(1)} KB</p>
                          )}
                        </div>
                      </div>
                      <a href={d.fileUrl} target="_blank" rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:underline">
                        Unduh
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}

// ── Halaman Utama ProposalPage ────────────────────────────────────────────────

export default function ProposalPage() {
  const [proposals, setProposals] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  // Filter & paginasi
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterJenis, setFilterJenis] = useState('')
  const [page, setPage] = useState(1)
  const limit = 10

  // Modal detail
  const [selectedProposal, setSelectedProposal] = useState(null)

  // List reviewer untuk form tugaskan
  const [reviewerList, setReviewerList] = useState([])

  const fetchProposals = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit }
      if (search) params.search = search
      if (filterStatus) params.status = filterStatus
      if (filterJenis) params.jenis = filterJenis
      const res = await proposalApi.getAll(params)
      setProposals(res.data.data || [])
      setTotal(res.data.meta?.total || 0)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [page, search, filterStatus, filterJenis])

  useEffect(() => { fetchProposals() }, [fetchProposals])

  // Fetch daftar calon reviewer: dosen dan reviewer, deduplikasi by id
  useEffect(() => {
    Promise.all([
      usersApi.search({ role: 'dosen', limit: 100 }),
      usersApi.search({ role: 'reviewer', limit: 100 }),
    ]).then(([r1, r2]) => {
      const all = [...(r1.data.data || []), ...(r2.data.data || [])]
      const seen = new Set()
      setReviewerList(all.filter(u => seen.has(u.id) ? false : seen.add(u.id)))
    }).catch(() => { })
  }, [])

  const totalPages = Math.ceil(total / limit)

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    fetchProposals()
  }

  return (
    <div className="flex-1 overflow-auto bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Manajemen Proposal</h1>
            <p className="text-sm text-gray-400 mt-0.5">{total} proposal ditemukan</p>
          </div>
        </div>

        {/* Filter Bar */}
        <form onSubmit={handleSearch} className="flex flex-wrap gap-2 items-center">
          <input
            type="text"
            placeholder="Cari judul atau abstrak..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 w-60"
          />
          <select
            value={filterStatus}
            onChange={e => { setFilterStatus(e.target.value); setPage(1) }}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 bg-white"
          >
            <option value="">Semua Status</option>
            {Object.entries(STATUS_LABEL).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <select
            value={filterJenis}
            onChange={e => { setFilterJenis(e.target.value); setPage(1) }}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 bg-white"
          >
            <option value="">Semua Jenis</option>
            {Object.entries(JENIS_LABEL).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-700 transition-colors"
          >
            Cari
          </button>
          {(search || filterStatus || filterJenis) && (
            <button
              type="button"
              onClick={() => { setSearch(''); setFilterStatus(''); setFilterJenis(''); setPage(1) }}
              className="text-xs text-gray-400 hover:text-gray-600 px-2 py-2"
            >
              Reset
            </button>
          )}
        </form>

        {/* Tabel Proposal */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          {loading ? (
            <p className="text-sm text-gray-400 py-10 text-center">Memuat data...</p>
          ) : proposals.length === 0 ? (
            <p className="text-sm text-gray-400 py-10 text-center">Tidak ada proposal ditemukan.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left text-xs font-medium text-gray-400 px-5 py-3 uppercase tracking-wider">Judul</th>
                    <th className="text-left text-xs font-medium text-gray-400 px-4 py-3 uppercase tracking-wider">Ketua</th>
                    <th className="text-left text-xs font-medium text-gray-400 px-4 py-3 uppercase tracking-wider">Jenis</th>
                    <th className="text-left text-xs font-medium text-gray-400 px-4 py-3 uppercase tracking-wider">Anggaran</th>
                    <th className="text-left text-xs font-medium text-gray-400 px-4 py-3 uppercase tracking-wider">Status</th>
                    <th className="text-left text-xs font-medium text-gray-400 px-4 py-3 uppercase tracking-wider">Anggota</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {proposals.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3">
                        <p className="text-sm font-medium text-gray-900 line-clamp-1 max-w-xs">{p.judul}</p>
                        <p className="text-xs text-gray-400 mt-0.5">#{p.id}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-gray-900">{p.pengusul?.fullName || p.pengusul?.name || '—'}</p>
                        <p className="text-xs text-gray-400">{p.pengusul?.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge label={JENIS_LABEL[p.jenis] || p.jenis} className="bg-gray-100 text-gray-600" />
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-gray-900">
                          {p.anggaran ? `Rp ${Number(p.anggaran).toLocaleString('id-ID')}` : '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge label={STATUS_LABEL[p.status] || p.status} className={STATUS_COLOR[p.status] || 'bg-gray-100 text-gray-600'} />
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-gray-600">{p.anggota?.length ?? 0} orang</p>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setSelectedProposal(p)}
                          className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors px-2 py-1 rounded hover:bg-blue-50"
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400">
              Halaman {page} dari {totalPages} — {total} total
            </p>
            <div className="flex gap-1">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors"
              >
                ← Prev
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(p => p + 1)}
                className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Detail */}
      {selectedProposal && (
        <ProposalDetailModal
          proposal={selectedProposal}
          onClose={() => setSelectedProposal(null)}
          onStatusUpdated={fetchProposals}
          reviewerList={reviewerList}
        />
      )}
    </div>
  )
}