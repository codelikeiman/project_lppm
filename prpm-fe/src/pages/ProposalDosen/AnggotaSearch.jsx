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
            top: rect.bottom + 4,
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

    // Tutup dropdown saat klik di luar
    useEffect(() => {
        const handler = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [])

    // Update posisi saat scroll/resize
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
        <div style={dropdownStyle} className="bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
            <div className="max-h-64 overflow-y-auto">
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
                            className={`w-full flex items-center gap-3 px-4 py-3 text-left border-b border-gray-50 last:border-0 transition-colors ${alreadyAdded ? 'opacity-40 cursor-not-allowed bg-gray-50' : 'hover:bg-gray-50 cursor-pointer'}`}
                        >
                            {/* Avatar inisial */}
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${isMahasiswa ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                {(u.fullName || u.name || '?').charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-gray-900 truncate">{u.fullName || u.name}</p>
                                <p className="text-xs text-gray-400 truncate">
                                    {u.email}
                                    {u.nidn ? ` · NIDN: ${u.nidn}` : ''}
                                    {u.nim ? ` · NIM: ${u.nim}` : ''}
                                </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                {alreadyAdded
                                    ? <span className="text-xs text-gray-400 font-medium">✓ Ditambahkan</span>
                                    : <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${roleBadgeClass}`}>{roleLabel}</span>
                                }
                            </div>
                        </button>
                    )
                }) : (
                    <div className="px-4 py-6 text-center">
                        {loading
                            ? <p className="text-sm text-gray-400">Mencari...</p>
                            : <>
                                <p className="text-sm text-gray-500 font-medium">Tidak ada pengguna ditemukan</p>
                                <p className="text-xs text-gray-400 mt-1">Coba kata kunci lain atau ubah filter role</p>
                            </>
                        }
                    </div>
                )}
            </div>
            {results.length > 0 && (
                <div className="px-4 py-2 border-t border-gray-100 bg-gray-50">
                    <p className="text-xs text-gray-400">{results.length} pengguna ditemukan · klik untuk menambahkan</p>
                </div>
            )}
        </div>
    )

    return (
        <div ref={wrapRef} className="space-y-2">
            <div className="flex gap-2">
                <select
                    value={role}
                    onChange={handleRoleChange}
                    className="border border-gray-200 rounded-lg px-2.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300 bg-white shrink-0 w-36 text-gray-700"
                >
                    <option value="">Semua</option>
                    <option value="dosen">Dosen</option>
                    <option value="mahasiswa">Mahasiswa</option>
                </select>

                <div className="relative flex-1">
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
                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300 pr-9 text-gray-800 placeholder-gray-400"
                    />
                    {loading
                        ? <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            <div className="w-4 h-4 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
                        </div>
                        : query.length > 0
                            ? <button onMouseDown={(e) => { e.preventDefault(); setQuery(''); setOpen(false); setSearched(false); setResults([]) }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                            : <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                    }
                </div>
            </div>

            {query.trim().length > 0 && query.trim().length < 2 && (
                <p className="text-xs text-amber-500">Ketik minimal 2 karakter untuk mencari.</p>
            )}
            {query.trim().length === 0 && (
                <p className="text-xs text-gray-400">Cari dosen atau mahasiswa untuk ditambahkan ke tim.</p>
            )}

            {/* Render dropdown via portal agar tidak terpotong overflow modal */}
            {createPortal(dropdown, document.body)}
        </div>
    )
}