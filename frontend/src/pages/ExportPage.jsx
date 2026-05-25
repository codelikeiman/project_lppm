import { useEffect, useState, useCallback } from 'react'
import { exportApi } from '../api/export'
import { periodeApi } from '../api/periode'
import { exportToPDF } from '../utils/exportPDF'
import { exportToExcel } from '../utils/exportExcel'

// ─── Konstanta ─────────────────────────────────────────────────────────────────

const STATUS_OPTIONS = [
  { value: '', label: 'Semua Status' },
  { value: 'draft', label: 'Draft' },
  { value: 'diajukan', label: 'Diajukan' },
  { value: 'review', label: 'Sedang Direview' },
  { value: 'revisi', label: 'Revisi' },
  { value: 'disetujui', label: 'Disetujui' },
  { value: 'ditolak', label: 'Ditolak' },
]

const JENIS_OPTIONS = [
  { value: '', label: 'Semua Jenis' },
  { value: 'penelitian', label: 'Penelitian' },
  { value: 'pengabdian', label: 'Pengabdian' },
]

const STATUS_STYLE = {
  draft: 'bg-gray-100 text-gray-600',
  diajukan: 'bg-blue-50 text-blue-700',
  review: 'bg-yellow-50 text-yellow-700',
  revisi: 'bg-orange-50 text-orange-700',
  disetujui: 'bg-green-50 text-green-700',
  ditolak: 'bg-red-50 text-red-700',
}

const STATUS_LABEL = {
  draft: 'Draft',
  diajukan: 'Diajukan',
  review: 'Sedang Direview',
  revisi: 'Revisi',
  disetujui: 'Disetujui',
  ditolak: 'Ditolak',
}

// ─── Sub-komponen ───────────────────────────────────────────────────────────────

function Badge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[status] || 'bg-gray-100 text-gray-600'}`}>
      {STATUS_LABEL[status] || status}
    </span>
  )
}

function FilterBar({ filter, periodes, onChange, onSearch, loading }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
        Filter Data
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Periode */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Periode</label>
          <select
            value={filter.periodeId}
            onChange={(e) => onChange('periodeId', e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
          >
            <option value="">Semua Periode</option>
            {periodes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nama} ({p.tahun})
              </option>
            ))}
          </select>
        </div>

        {/* Jenis */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Jenis Kegiatan</label>
          <select
            value={filter.jenis}
            onChange={(e) => onChange('jenis', e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
          >
            {JENIS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Status</label>
          <select
            value={filter.status}
            onChange={(e) => onChange('status', e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* Tahun — hanya tampil kalau periode belum dipilih */}
        {!filter.periodeId && (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Tahun</label>
            <input
              type="number"
              value={filter.tahun}
              onChange={(e) => onChange('tahun', e.target.value)}
              placeholder="Contoh: 2025"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
            />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          onClick={onSearch}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-60"
        >
          {loading ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Memuat...
            </>
          ) : (
            <>
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Tampilkan Data
            </>
          )}
        </button>
      </div>
    </div>
  )
}

function RingkasanCards({ ringkasan }) {
  if (!ringkasan) return null

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {/* Per Status */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Per Status</h3>
        <ul className="space-y-2">
          {ringkasan.perStatus.map((s) => (
            <li key={s.label} className="flex items-center justify-between text-sm">
              <span className="text-gray-700">{s.label}</span>
              <span className="font-semibold tabular-nums text-gray-900">{s.count}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Per Jenis */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Per Jenis</h3>
        <ul className="space-y-2">
          {ringkasan.perJenis.map((j) => (
            <li key={j.label} className="flex items-center justify-between text-sm">
              <span className="text-gray-700">{j.label}</span>
              <span className="font-semibold tabular-nums text-gray-900">{j.count}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Per Prodi */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Per Program Studi</h3>
        <ul className="space-y-1.5">
          {ringkasan.perProdi.slice(0, 6).map((p) => (
            <li key={p.programStudi} className="flex items-center justify-between text-sm">
              <span className="truncate text-gray-700">{p.programStudi}</span>
              <span className="ml-2 shrink-0 font-semibold tabular-nums text-gray-900">{p.count}</span>
            </li>
          ))}
          {ringkasan.perProdi.length > 6 && (
            <li className="text-xs text-gray-400">+{ringkasan.perProdi.length - 6} prodi lainnya</li>
          )}
        </ul>
      </div>
    </div>
  )
}

function DataTable({ rows }) {
  if (!rows || rows.length === 0) return null

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <header className="border-b border-gray-100 px-5 py-4">
        <h2 className="text-base font-semibold text-gray-900">Daftar Proposal</h2>
        <p className="mt-0.5 text-sm text-gray-500">{rows.length} proposal ditemukan</p>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="py-3 pl-5 pr-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">No</th>
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Judul</th>
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Jenis</th>
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Pengusul</th>
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Prodi</th>
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Periode</th>
              <th className="px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">Anggaran</th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">Status</th>
              <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">Diajukan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50">
                <td className="py-3 pl-5 pr-3 text-gray-400">{row.no}</td>
                <td className="max-w-xs px-3 py-3">
                  <p className="line-clamp-2 font-medium text-gray-900">{row.judul}</p>
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-gray-600">{row.jenis}</td>
                <td className="px-3 py-3">
                  <p className="font-medium text-gray-900">{row.pengusul}</p>
                  {row.nidn !== '-' && <p className="text-xs text-gray-400">{row.nidn}</p>}
                </td>
                <td className="px-3 py-3 text-gray-600">{row.programStudi}</td>
                <td className="px-3 py-3 text-gray-600">{row.periode}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right text-gray-600">
                  {row.anggaran !== '-' ? `Rp ${row.anggaran}` : '-'}
                </td>
                <td className="px-3 py-3 text-center">
                  <Badge status={row.status.toLowerCase().replace('sedang direview', 'review')} />
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-center text-gray-500">{row.submittedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Main Page ──────────────────────────────────────────────────────────────────

const EMPTY_FILTER = { periodeId: '', jenis: '', status: '', tahun: '' }

export default function ExportPage() {
  const [filter, setFilter] = useState(EMPTY_FILTER)
  const [periodes, setPeriodes] = useState([])
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(null) // 'pdf' | 'excel'
  const [error, setError] = useState(null)

  // Load daftar periode untuk dropdown
  useEffect(() => {
    periodeApi.getAll().then((res) => {
      setPeriodes(res.data.data || [])
    }).catch(() => {})
  }, [])

  const handleFilterChange = (key, value) => {
    setFilter((prev) => ({
      ...prev,
      [key]: value,
      // Kalau pilih periode, kosongkan tahun (tidak relevan lagi)
      ...(key === 'periodeId' && value ? { tahun: '' } : {}),
    }))
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {}
      if (filter.periodeId) params.periodeId = filter.periodeId
      if (filter.jenis) params.jenis = filter.jenis
      if (filter.status) params.status = filter.status
      if (filter.tahun) params.tahun = filter.tahun

      const res = await exportApi.getProposals(params)
      setData(res.data.data)
    } catch {
      setError('Gagal memuat data. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }, [filter])

  // Bangun konteks filter untuk nama di file
  const buildFilterContext = () => {
    const periodeObj = periodes.find((p) => String(p.id) === String(filter.periodeId))
    return {
      periodeNama: periodeObj ? `${periodeObj.nama} (${periodeObj.tahun})` : '',
      jenis: filter.jenis,
      status: filter.status,
      tahun: filter.tahun,
    }
  }

  const handleExportPDF = async () => {
    if (!data) return
    setExporting('pdf')
    try {
      exportToPDF(data, buildFilterContext())
    } finally {
      setExporting(null)
    }
  }

  const handleExportExcel = async () => {
    if (!data) return
    setExporting('excel')
    try {
      exportToExcel(data, buildFilterContext())
    } finally {
      setExporting(null)
    }
  }

  return (
    <div className="min-h-full bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Page header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">Laporan</p>
            <h1 className="text-2xl font-semibold text-gray-900">Export Rekapitulasi Proposal</h1>
            <p className="mt-1 text-sm text-gray-500">
              Atur filter, tampilkan data, lalu unduh sebagai PDF atau Excel.
            </p>
          </div>

          {/* Tombol export — hanya muncul jika data sudah ada */}
          {data && (
            <div className="flex shrink-0 gap-2">
              <button
                onClick={handleExportExcel}
                disabled={exporting !== null}
                className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
              >
                {exporting === 'excel' ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-transparent" />
                ) : (
                  <svg className="h-4 w-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                )}
                Unduh Excel
              </button>

              <button
                onClick={handleExportPDF}
                disabled={exporting !== null}
                className="flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-60"
              >
                {exporting === 'pdf' ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                )}
                Unduh PDF
              </button>
            </div>
          )}
        </div>

        <div className="space-y-5">
          {/* Filter */}
          <FilterBar
            filter={filter}
            periodes={periodes}
            onChange={handleFilterChange}
            onSearch={fetchData}
            loading={loading}
          />

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Ringkasan */}
          {data && <RingkasanCards ringkasan={data.ringkasan} />}

          {/* Empty state */}
          {data && data.total === 0 && (
            <div className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center shadow-sm">
              <p className="text-sm font-medium text-gray-500">Tidak ada data proposal yang cocok dengan filter ini.</p>
            </div>
          )}

          {/* Tabel preview */}
          {data && data.total > 0 && <DataTable rows={data.rows} />}

          {/* Info total */}
          {data && data.total > 0 && (
            <p className="text-right text-xs text-gray-400">
              Data diambil pada {new Date(data.generatedAt).toLocaleString('id-ID')}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
