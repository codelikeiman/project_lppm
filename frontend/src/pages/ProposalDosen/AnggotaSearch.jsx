import { useState, useCallback, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import api from '../../api/axios'

// ── Komponen Pencarian Anggota ─────────────────────────────────────────────────
export function AnggotaSearch({ onAdd, addedIds }) {
    const [query, setQuery] = useState('')
    const [role, setRole] = useState('')
    const [results, setResults] = useState([])
    const [loading, setLoading] = useState(false)
    const [open, setOpen] = useState(false)
    const [searched, setSearched] = useState(false)
    const [dropdownStyle, setDropdownStyle] = useState({})
    const debounce = useRef(null)
    const wrapRef = useRef(null)
    const inputRef = useRef(null)

    const updateDropdownPos = useCallback(() => {
        if (!inputRef.current) return
        const rect = inputRef.current.getBoundingClientRect()
        setDropdownStyle({
            position: 'fixed',
            top: rect.bottom + 8,
            left: rect.left,
            width: rect.width,
            zIndex: 9999,
        })
    }, [])

    const doSearch = useCallback((q, r) => {
        if (q.trim().length < 2) { setResults([]); setOpen(false); setSearched(false); return }
        setLoading(true)
        updateDropdownPos()
        const params = { q: q.trim(), limit: 10 }
        if (r) params.role = r
        api.get('/users/search', { params })
            .then(res => {
                setResults(res.data.data || [])
                setOpen(true)
                setSearched(true)
            })
            .catch(() => { setResults([]); setOpen(true); setSearched(true) })
            .finally(() => setLoading(false))
    }, [updateDropdownPos])

    const handleQueryChange = (e) => {
        const v = e.target.value
        setQuery(v)
        clearTimeout(debounce.current)
        debounce.current = setTimeout(() => doSearch(v, role), 350)
    }

    const handleRoleChange = (e) => {
        const r = e.target.value
        setRole(r)
        clearTimeout(debounce.current)
        if (query.trim().length >= 2) {
            debounce.current = setTimeout(() => doSearch(query, r), 200)
        }
    }

    useEffect(() => {
        const handler = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [])

    useEffect(() => {
        if (!open) return
        const handle = () => updateDropdownPos()
        window.addEventListener('scroll', handle, true)
        window.addEventListener('resize', handle)
        return () => {
            window.removeEventListener('scroll', handle, true)
            window.removeEventListener('resize', handle)
        }
    }, [open, updateDropdownPos])

    const pick = (user) => {
        onAdd(user)
        setQuery('')
        setResults([])
        setOpen(false)
        setSearched(false)
    }

    const dropdown = open && (
        <div
            style={dropdownStyle}
            className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl"
        >
            <div className="border-b border-gray-100 bg-gray-50 px-4 py-3">
                <p className="text-sm font-semibold text-gray-800">Hasil pencarian anggota</p>
                <p className="mt-1 text-sm text-gray-500">Pilih dosen atau mahasiswa untuk ditambahkan ke tim.</p>
            </div>

            <div className="max-h-80 overflow-y-auto">
                {results.length > 0 ? results.map(u => {
                    const alreadyAdded = addedIds.includes(u.id)
                    const roleNames = u.roles?.map(r => r.role?.name).filter(Boolean) || []
                    const isMahasiswa = roleNames.includes('mahasiswa')
                    const roleLabel = isMahasiswa ? 'Mahasiswa' : 'Dosen'
                    const roleBadgeClass = isMahasiswa
                        ? 'bg-blue-50 text-blue-600'
                        : 'bg-purple-50 text-purple-600'

                    return (
                        <button
                            key={u.id}
                            onMouseDown={(e) => { e.preventDefault(); if (!alreadyAdded) pick(u) }}
                            disabled={alreadyAdded}
                            className={`flex w-full items-start gap-4 border-b border-gray-100 px-4 py-4 text-left transition-colors last:border-0 ${alreadyAdded
                                ? 'cursor-not-allowed bg-gray-50 opacity-50'
                                : 'cursor-pointer hover:bg-gray-50'
                                }`}
                        >
                            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${isMahasiswa ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                {(u.fullName || u.name || '?').charAt(0).toUpperCase()}
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="text-base font-semibold text-gray-900">{u.fullName || u.name}</p>
                                <p className="mt-1 text-sm leading-relaxed text-gray-500">
                                    {u.email}
                                    {u.nidn ? ` · NIDN: ${u.nidn}` : ''}
                                    {u.nim ? ` · NIM: ${u.nim}` : ''}
                                </p>
                            </div>

                            <div className="shrink-0">
                                {alreadyAdded ? (
                                    <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-500">
                                        Sudah ditambahkan
                                    </span>
                                ) : (
                                    <span className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${roleBadgeClass}`}>
                                        {roleLabel}
                                    </span>
                                )}
                            </div>
                        </button>
                    )
                }) : (
                    <div className="px-5 py-8 text-center">
                        {loading ? (
                            <p className="text-base text-gray-500">Mencari data pengguna...</p>
                        ) : (
                            <>
                                <p className="text-base font-semibold text-gray-700">Tidak ada pengguna ditemukan</p>
                                <p className="mt-1 text-sm leading-relaxed text-gray-500">Coba gunakan kata kunci lain atau ubah filter peran.</p>
                            </>
                        )}
                    </div>
                )}
            </div>

            {results.length > 0 && (
                <div className="border-t border-gray-100 bg-gray-50 px-4 py-3">
                    <p className="text-sm text-gray-500">{results.length} pengguna ditemukan. Klik satu nama untuk menambahkan ke tim.</p>
                </div>
            )}
        </div>
    )

    return (
        <section ref={wrapRef} className="space-y-3">
            <header className="space-y-1">
                <h3 className="text-base font-semibold text-gray-900">Cari anggota tim</h3>
                <p className="text-sm leading-relaxed text-gray-500">Cari berdasarkan nama, email, NIDN, atau NIM, lalu tambahkan ke daftar anggota.</p>
            </header>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-[180px_minmax(0,1fr)]">
                <select
                    value={role}
                    onChange={handleRoleChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-300"
                >
                    <option value="">Semua peran</option>
                    <option value="dosen">Dosen</option>
                    <option value="mahasiswa">Mahasiswa</option>
                </select>

                <div className="relative">
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={handleQueryChange}
                        onFocus={() => {
                            updateDropdownPos()
                            if (searched) setOpen(true)
                        }}
                        placeholder="Cari nama, email, NIDN, atau NIM..."
                        className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-12 text-base text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                    />

                    {loading ? (
                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                            <div className="h-5 w-5 rounded-full border-2 border-gray-200 border-t-gray-600 animate-spin" />
                        </div>
                    ) : query.length > 0 ? (
                        <button
                            onMouseDown={(e) => { e.preventDefault(); setQuery(''); setOpen(false); setSearched(false); setResults([]) }}
                            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                        >
                            <span className="sr-only">Bersihkan pencarian</span>
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    ) : (
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300">
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                    )}
                </div>
            </div>

            {query.trim().length > 0 && query.trim().length < 2 && (
                <p className="text-sm text-amber-500">Ketik minimal 2 karakter untuk memulai pencarian.</p>
            )}
            {query.trim().length === 0 && (
                <p className="text-sm text-gray-500">Belum ada kata kunci. Masukkan nama, email, NIDN, atau NIM untuk mencari anggota.</p>
            )}

            {createPortal(dropdown, document.body)}
        </section>
    )
}