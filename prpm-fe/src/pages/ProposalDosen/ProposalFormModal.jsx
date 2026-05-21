import { useEffect, useState, useCallback } from 'react'
import { proposalDosenApi } from '../../api/Proposaldosen'
import { periodeApi } from '../../api/periode'
import { Modal, FormField } from './components'
import { AnggotaSearch } from './AnggotaSearch'
import { PERAN_OPTIONS } from './constants'

// ── Aturan Validasi ────────────────────────────────────────────────────────────

const RULES = {
    judul: {
        minLength: 20,
        maxLength: 200,
        validate: (v) => {
            const s = v.trim()
            if (!s) return 'Judul proposal wajib diisi.'
            if (s.length < 20) return `Judul minimal 20 karakter (sekarang ${s.length}).`
            if (s.length > 200) return `Judul maksimal 200 karakter.`
            return null
        },
    },
    abstrak: {
        minLength: 100,
        maxLength: 2000,
        validate: (v) => {
            const s = v.trim()
            if (!s) return 'Abstrak proposal wajib diisi.'
            if (s.length < 100) return `Abstrak minimal 100 karakter (sekarang ${s.length}).`
            if (s.length > 2000) return `Abstrak maksimal 2000 karakter.`
            return null
        },
    },
    jenis: {
        validate: (v) => (!v ? 'Jenis kegiatan wajib dipilih.' : null),
    },
    anggaran: {
        validate: (v) => {
            if (!v) return null // opsional
            const n = Number(v)
            if (isNaN(n) || n <= 0) return 'Anggaran harus berupa angka positif.'
            if (n > 999_999_999_999) return 'Anggaran terlalu besar.'
            return null
        },
    },
    periodeId: {
        validate: (v) => (!v ? 'Periode wajib dipilih.' : null),
    },
    dokumen: {
        validate: (file, existing) => {
            if (!file && !existing) return null // opsional
            if (file) {
                const maxBytes = 10 * 1024 * 1024
                if (file.size > maxBytes) return 'Ukuran file melebihi batas 10 MB.'
                const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
                if (!allowed.includes(file.type)) return 'Format file harus PDF atau DOCX.'
            }
            return null
        },
    },
}

// ── Komponen Helper ────────────────────────────────────────────────────────────

function FieldError({ message }) {
    if (!message) return null
    return (
        <div className="flex items-center gap-1.5 mt-1">
            <svg className="w-3 h-3 text-red-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <p className="text-xs text-red-500">{message}</p>
        </div>
    )
}

function FieldSuccess({ show }) {
    if (!show) return null
    return (
        <div className="flex items-center gap-1.5 mt-1">
            <svg className="w-3 h-3 text-green-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <p className="text-xs text-green-500">Terlihat bagus!</p>
        </div>
    )
}

function CharCounter({ value, min, max }) {
    const len = value.trim().length
    const isDanger = len > max
    const isWarning = len > 0 && len < min
    const isOk = len >= min && len <= max
    return (
        <div className={`text-xs mt-1 text-right tabular-nums ${isDanger ? 'text-red-500' : isOk ? 'text-green-500' : 'text-gray-400'}`}>
            {len}/{max}
            {isWarning && <span className="text-amber-500 ml-1">(min {min})</span>}
        </div>
    )
}

function ProgressBar({ completed, total }) {
    const pct = total === 0 ? 0 : Math.round((completed / total) * 100)
    return (
        <div className="mb-4">
            <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-gray-500 font-medium">Kelengkapan Form</span>
                <span className={`text-xs font-semibold ${pct === 100 ? 'text-green-600' : pct >= 60 ? 'text-amber-600' : 'text-gray-400'}`}>
                    {pct}%
                </span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${pct === 100 ? 'bg-green-500' : pct >= 60 ? 'bg-amber-400' : 'bg-gray-300'}`}
                    style={{ width: `${pct}%` }}
                />
            </div>
        </div>
    )
}

function StyledInput({ error, touched, className = '', ...props }) {
    const borderClass = touched
        ? error
            ? 'border-red-300 focus:ring-red-200 bg-red-50/30'
            : 'border-green-300 focus:ring-green-200'
        : 'border-gray-200 focus:ring-gray-300'
    return (
        <input
            {...props}
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 transition-colors ${borderClass} ${className}`}
        />
    )
}

function StyledTextarea({ error, touched, className = '', ...props }) {
    const borderClass = touched
        ? error
            ? 'border-red-300 focus:ring-red-200 bg-red-50/30'
            : 'border-green-300 focus:ring-green-200'
        : 'border-gray-200 focus:ring-gray-300'
    return (
        <textarea
            {...props}
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 transition-colors resize-none ${borderClass} ${className}`}
        />
    )
}

function StyledSelect({ error, touched, className = '', ...props }) {
    const borderClass = touched
        ? error
            ? 'border-red-300 focus:ring-red-200 bg-red-50/30'
            : 'border-green-300 focus:ring-green-200'
        : 'border-gray-200 focus:ring-gray-300'
    return (
        <select
            {...props}
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 transition-colors bg-white ${borderClass} ${className}`}
        />
    )
}

// ── Modal Form Buat / Edit Proposal ──────────────────────────────────────────

export function ProposalFormModal({ editData, onClose, onSaved }) {
    const isEdit = !!editData

    const [form, setForm] = useState({
        judul: editData?.judul || '',
        abstrak: editData?.abstrak || '',
        jenis: editData?.jenis || 'penelitian',
        anggaran: editData?.anggaran ? String(Number(editData.anggaran)) : '',
        periodeId: editData?.periodeId || editData?.periode?.id || '',
    })

    // Touched state untuk validasi on-blur
    const [touched, setTouched] = useState({
        judul: false,
        abstrak: false,
        jenis: false,
        anggaran: false,
        periodeId: false,
        dokumen: false,
    })

    const [dokumenFile, setDokumenFile] = useState(null)
    const [dokumenExisting, setDokumenExisting] = useState(
        editData?.dokumenNama ? { nama: editData.dokumenNama, mime: editData.dokumenMime, ukuran: editData.dokumenUkuran } : null
    )
    const [dragOver, setDragOver] = useState(false)

    const [anggotaList, setAnggotaList] = useState(() => {
        if (!editData?.anggota) return []
        return editData.anggota.map(a => ({
            id: a.user.id,
            name: a.user.name,
            fullName: a.user.fullName,
            email: a.user.email,
            peran: a.peran,
        }))
    })

    const [saving, setSaving] = useState(false)
    const [submitError, setSubmitError] = useState('')
    const [periodeList, setPeriodeList] = useState([])
    const [loadingPeriode, setLoadingPeriode] = useState(true)
    const [showAnggota, setShowAnggota] = useState(anggotaList.length > 0)

    useEffect(() => {
        periodeApi.getAll({ limit: 100, isAktif: true })
            .then(res => setPeriodeList(res.data.data || []))
            .catch(() => { })
            .finally(() => setLoadingPeriode(false))
    }, [])

    // ── Komputasi error ──────────────────────────────────────────────────────

    const errors = {
        judul: RULES.judul.validate(form.judul),
        abstrak: RULES.abstrak.validate(form.abstrak),
        jenis: RULES.jenis.validate(form.jenis),
        anggaran: RULES.anggaran.validate(form.anggaran),
        periodeId: RULES.periodeId.validate(form.periodeId),
        dokumen: RULES.dokumen.validate(dokumenFile, dokumenExisting),
    }

    const requiredFields = ['judul', 'abstrak', 'jenis', 'periodeId']
    const requiredCompleted = requiredFields.filter(f => !errors[f]).length
    const isFormValid = requiredFields.every(f => !errors[f]) && !errors.anggaran && !errors.dokumen

    // ── Handlers ─────────────────────────────────────────────────────────────

    const setField = (key) => (e) => {
        setForm(f => ({ ...f, [key]: e.target.value }))
    }

    const touchField = (key) => () => {
        setTouched(t => ({ ...t, [key]: true }))
    }

    const touchAll = () => {
        setTouched({ judul: true, abstrak: true, jenis: true, anggaran: true, periodeId: true, dokumen: true })
    }

    const handleFileChange = (file) => {
        if (!file) return
        setDokumenFile(file)
        setTouched(t => ({ ...t, dokumen: true }))
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setDragOver(false)
        const file = e.dataTransfer.files?.[0]
        if (file) handleFileChange(file)
    }

    const addAnggota = (user) => {
        setAnggotaList(prev => [...prev, { ...user, peran: 'anggota' }])
    }

    const removeAnggota = (userId) => {
        setAnggotaList(prev => prev.filter(a => a.id !== userId))
    }

    const setPeran = (userId, peran) => {
        setAnggotaList(prev => prev.map(a => a.id === userId ? { ...a, peran } : a))
    }

    const formatRupiah = (val) => {
        if (!val) return ''
        const num = val.replace(/\D/g, '')
        return num ? Number(num).toLocaleString('id-ID') : ''
    }

    const handleSave = async () => {
        touchAll()
        setSubmitError('')

        if (!isFormValid) {
            setSubmitError('Harap perbaiki semua kesalahan di atas sebelum menyimpan.')
            return
        }

        setSaving(true)
        try {
            const payload = {
                judul: form.judul.trim(),
                abstrak: form.abstrak.trim(),
                jenis: form.jenis,
                ...(form.anggaran ? { anggaran: Number(form.anggaran) } : {}),
                periodeId: Number(form.periodeId),
                anggotaIds: anggotaList.map(a => ({ userId: a.id, peran: a.peran })),
            }
            let savedId
            if (isEdit) {
                await proposalDosenApi.update(editData.id, payload)
                savedId = editData.id
            } else {
                const res = await proposalDosenApi.create(payload)
                savedId = res.data.data?.id
            }
            if (dokumenFile && savedId) {
                await proposalDosenApi.uploadDokumen(savedId, dokumenFile)
            }
            onSaved?.()
            onClose()
        } catch (e) {
            setSubmitError(e.response?.data?.message || 'Gagal menyimpan proposal. Silakan coba lagi.')
        } finally {
            setSaving(false)
        }
    }

    const addedIds = anggotaList.map(a => a.id)
    const anggaranDisplay = form.anggaran ? `Rp ${formatRupiah(form.anggaran)}` : ''

    const dokumenError = touched.dokumen ? errors.dokumen : null

    return (
        <Modal title={isEdit ? 'Edit Proposal' : 'Buat Proposal Baru'} onClose={onClose} wide>
            <div className="space-y-5">

                {/* Progress Bar */}
                <ProgressBar completed={requiredCompleted} total={requiredFields.length} />

                {/* ── Judul Proposal ───────────────────────────────────────── */}
                <div>
                    <FormField label="Judul Proposal" required>
                        <StyledInput
                            type="text"
                            value={form.judul}
                            onChange={setField('judul')}
                            onBlur={touchField('judul')}
                            placeholder="Masukkan judul proposal yang deskriptif..."
                            maxLength={200}
                            error={touched.judul ? errors.judul : null}
                            touched={touched.judul}
                        />
                    </FormField>
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            {touched.judul && errors.judul
                                ? <FieldError message={errors.judul} />
                                : touched.judul && !errors.judul
                                    ? <FieldSuccess show />
                                    : <p className="text-xs text-gray-400 mt-1">Minimal 20 karakter, maksimal 200 karakter.</p>
                            }
                        </div>
                        <CharCounter value={form.judul} min={RULES.judul.minLength} max={RULES.judul.maxLength} />
                    </div>
                </div>

                {/* ── Jenis Kegiatan ───────────────────────────────────────── */}
                <div>
                    <FormField label="Jenis Kegiatan" required>
                        <StyledSelect
                            value={form.jenis}
                            onChange={e => { setForm(f => ({ ...f, jenis: e.target.value, periodeId: '' })); touchField('jenis')() }}
                            onBlur={touchField('jenis')}
                            error={touched.jenis ? errors.jenis : null}
                            touched={touched.jenis}
                        >
                            <option value="penelitian">Penelitian</option>
                            <option value="pengabdian">Pengabdian</option>
                        </StyledSelect>
                    </FormField>
                    {touched.jenis && errors.jenis && <FieldError message={errors.jenis} />}
                </div>

                {/* ── Abstrak ─────────────────────────────────────────────── */}
                <div>
                    <FormField label="Abstrak" required>
                        <StyledTextarea
                            value={form.abstrak}
                            onChange={setField('abstrak')}
                            onBlur={touchField('abstrak')}
                            placeholder="Tulis abstrak proposal secara ringkas dan jelas. Jelaskan latar belakang, tujuan, dan metode penelitian..."
                            rows={5}
                            maxLength={2000}
                            error={touched.abstrak ? errors.abstrak : null}
                            touched={touched.abstrak}
                        />
                    </FormField>
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            {touched.abstrak && errors.abstrak
                                ? <FieldError message={errors.abstrak} />
                                : touched.abstrak && !errors.abstrak
                                    ? <FieldSuccess show />
                                    : <p className="text-xs text-gray-400 mt-1">Minimal 100 karakter. Deskripsikan latar belakang, tujuan, dan metode.</p>
                            }
                        </div>
                        <CharCounter value={form.abstrak} min={RULES.abstrak.minLength} max={RULES.abstrak.maxLength} />
                    </div>
                </div>

                {/* ── Anggaran & Periode ──────────────────────────────────── */}
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <FormField label="Anggaran (Rp)">
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none">Rp</span>
                                <StyledInput
                                    type="number"
                                    value={form.anggaran}
                                    onChange={setField('anggaran')}
                                    onBlur={touchField('anggaran')}
                                    placeholder="5000000"
                                    min={0}
                                    className="pl-8"
                                    error={touched.anggaran ? errors.anggaran : null}
                                    touched={touched.anggaran && !!form.anggaran}
                                />
                            </div>
                        </FormField>
                        {touched.anggaran && errors.anggaran
                            ? <FieldError message={errors.anggaran} />
                            : form.anggaran && !errors.anggaran
                                ? <p className="text-xs text-green-500 mt-1">{anggaranDisplay}</p>
                                : <p className="text-xs text-gray-400 mt-1">Opsional. Masukkan angka saja.</p>
                        }
                    </div>

                    <div>
                        <FormField label="Periode" required>
                            <StyledSelect
                                value={form.periodeId}
                                onChange={setField('periodeId')}
                                onBlur={touchField('periodeId')}
                                disabled={loadingPeriode}
                                error={touched.periodeId ? errors.periodeId : null}
                                touched={touched.periodeId}
                                className="disabled:opacity-50"
                            >
                                <option value="">-- Pilih Periode --</option>
                                {periodeList
                                    .filter(p => !form.jenis || p.jenis === form.jenis)
                                    .map(p => (
                                        <option key={p.id} value={p.id}>
                                            {p.nama || `Periode #${p.id}`}
                                        </option>
                                    ))}
                            </StyledSelect>
                        </FormField>
                        {touched.periodeId && errors.periodeId
                            ? <FieldError message={errors.periodeId} />
                            : touched.periodeId && !errors.periodeId && form.periodeId
                                ? <FieldSuccess show />
                                : <p className="text-xs text-gray-400 mt-1">
                                    {loadingPeriode
                                        ? 'Memuat periode...'
                                        : periodeList.filter(p => !form.jenis || p.jenis === form.jenis).length === 0
                                            ? 'Tidak ada periode aktif untuk jenis ini.'
                                            : 'Hanya periode aktif yang ditampilkan.'}
                                </p>
                        }
                    </div>
                </div>

                {/* ── Dokumen Proposal ─────────────────────────────────────── */}
                <div>
                    <FormField label="Dokumen Proposal (PDF / DOCX)">
                        <div className="mt-1 space-y-2">
                            {/* File existing */}
                            {dokumenExisting && !dokumenFile && (
                                <div className="flex items-center gap-3 px-3 py-2.5 bg-emerald-50 border border-emerald-200 rounded-lg">
                                    <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
                                        <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-emerald-800 truncate">{dokumenExisting.nama}</p>
                                        {dokumenExisting.ukuran && (
                                            <p className="text-xs text-emerald-600">{(dokumenExisting.ukuran / 1024).toFixed(1)} KB</p>
                                        )}
                                    </div>
                                    <button type="button" onClick={() => setDokumenExisting(null)}
                                        className="text-xs text-emerald-600 hover:text-red-500 font-medium transition-colors shrink-0 px-2 py-1 rounded hover:bg-red-50">
                                        Ganti
                                    </button>
                                </div>
                            )}

                            {/* File baru dipilih */}
                            {dokumenFile && (
                                <div className="flex items-center gap-3 px-3 py-2.5 bg-blue-50 border border-blue-200 rounded-lg">
                                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                                        <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-blue-800 truncate">{dokumenFile.name}</p>
                                        <p className="text-xs text-blue-600">{(dokumenFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                                    </div>
                                    <button type="button" onClick={() => { setDokumenFile(null); setTouched(t => ({ ...t, dokumen: true })) }}
                                        className="text-xs text-blue-600 hover:text-red-500 font-medium transition-colors shrink-0 px-2 py-1 rounded hover:bg-red-50">
                                        Hapus
                                    </button>
                                </div>
                            )}

                            {/* Drop zone */}
                            {(!dokumenExisting || dokumenFile !== null) && !dokumenFile && (
                                <label
                                    className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-lg px-4 py-6 cursor-pointer transition-all ${dragOver
                                        ? 'border-blue-400 bg-blue-50'
                                        : dokumenError
                                            ? 'border-red-300 bg-red-50/30 hover:border-red-400'
                                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                        }`}
                                    onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                                    onDragLeave={() => setDragOver(false)}
                                    onDrop={handleDrop}
                                >
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${dragOver ? 'bg-blue-100' : 'bg-gray-100'}`}>
                                        <svg className={`w-5 h-5 ${dragOver ? 'text-blue-500' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-xs font-medium text-gray-600">
                                            {dragOver ? 'Lepaskan file di sini' : 'Drag & drop atau klik untuk pilih file'}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-0.5">PDF atau DOCX — Maks. 10 MB</p>
                                    </div>
                                    <input
                                        type="file"
                                        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                        className="sr-only"
                                        onChange={(e) => {
                                            const f = e.target.files?.[0]
                                            if (f) handleFileChange(f)
                                            e.target.value = ''
                                        }}
                                    />
                                </label>
                            )}
                        </div>
                    </FormField>
                    {dokumenError && <FieldError message={dokumenError} />}
                </div>

                {/* ── Anggota Tim ─────────────────────────────────────────── */}
                <div className="border border-gray-100 rounded-lg overflow-hidden">
                    <button
                        type="button"
                        onClick={() => setShowAnggota(v => !v)}
                        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Anggota Tim</span>
                            {anggotaList.length > 0 && (
                                <span className="text-xs font-medium bg-gray-900 text-white rounded-full px-1.5 py-0.5 leading-none">
                                    {anggotaList.length}
                                </span>
                            )}
                        </div>
                        <svg className={`w-4 h-4 text-gray-400 transition-transform ${showAnggota ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    {showAnggota && (
                        <div className="px-4 py-3 space-y-3">
                            <p className="text-xs text-gray-400">Tambahkan dosen atau mahasiswa sebagai anggota tim. Mereka akan menerima undangan untuk disetujui.</p>

                            <AnggotaSearch onAdd={addAnggota} addedIds={addedIds} />

                            {anggotaList.length > 0 && (
                                <div className="space-y-2 mt-2">
                                    {anggotaList.map((a) => (
                                        <div key={a.id} className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-lg">
                                            <div className="w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center text-xs font-medium text-gray-600 shrink-0">
                                                {(a.fullName || a.name || '?').charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">{a.fullName || a.name}</p>
                                                <p className="text-xs text-gray-400 truncate">{a.email}</p>
                                            </div>
                                            <select
                                                value={a.peran}
                                                onChange={(e) => setPeran(a.id, e.target.value)}
                                                className="text-xs border border-gray-200 rounded px-1.5 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-gray-300 shrink-0"
                                            >
                                                {PERAN_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
                                            </select>
                                            <button
                                                type="button"
                                                onClick={() => removeAnggota(a.id)}
                                                className="text-gray-300 hover:text-red-500 transition-colors shrink-0 p-0.5"
                                            >
                                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {anggotaList.length === 0 && (
                                <p className="text-xs text-gray-300 text-center py-2">Belum ada anggota ditambahkan.</p>
                            )}
                        </div>
                    )}
                </div>

                {/* ── Error submit ─────────────────────────────────────────── */}
                {submitError && (
                    <div className="flex items-start gap-2.5 px-3.5 py-3 bg-red-50 border border-red-200 rounded-lg">
                        <svg className="w-4 h-4 text-red-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        <p className="text-xs text-red-600">{submitError}</p>
                    </div>
                )}

                {/* ── Tombol Aksi ──────────────────────────────────────────── */}
                <div className="flex items-center gap-2 pt-1 border-t border-gray-100">
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${isFormValid
                            ? 'bg-gray-900 text-white hover:bg-gray-700 shadow-sm'
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            } disabled:opacity-60`}
                    >
                        {saving ? (
                            <>
                                <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Menyimpan...
                            </>
                        ) : (
                            <>
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isEdit ? "M5 13l4 4L19 7" : "M12 4v16m8-8H4"} />
                                </svg>
                                {isEdit ? 'Simpan Perubahan' : 'Buat Proposal'}
                            </>
                        )}
                    </button>
                    <button
                        onClick={onClose}
                        disabled={saving}
                        className="px-4 py-2.5 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50 transition-colors disabled:opacity-50"
                    >
                        Batal
                    </button>

                    {!isFormValid && (
                        <p className="text-xs text-gray-400 ml-auto">
                            {requiredCompleted}/{requiredFields.length} field wajib terisi
                        </p>
                    )}
                </div>
            </div>
        </Modal>
    )
}