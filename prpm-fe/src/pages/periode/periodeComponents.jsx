// ─── Shared UI Components ─────────────────────────────────────────────────────

export function Badge({ label, className }) {
    return (
        <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${className}`}>
            {label}
        </span>
    )
}

export function Modal({ title, onClose, children, wide }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
            <div className={`bg-white rounded-xl border border-gray-200 w-full shadow-lg ${wide ? 'max-w-lg' : 'max-w-md'}`}>
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                    <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                <div className="px-5 py-4 max-h-[80vh] overflow-y-auto">{children}</div>
            </div>
        </div>
    )
}

// Overlay modal for large panels (proposal list & detail) — centered, full-height-ish
export function OverlayPanel({ onClose, children, size = 'md' }) {
    const sizeClass = {
        sm: 'max-w-md',
        md: 'max-w-xl',
        lg: 'max-w-2xl',
        xl: 'max-w-3xl',
    }[size] || 'max-w-xl'

    const handleBackdrop = (e) => {
        if (e.target === e.currentTarget) onClose()
    }

    return (
        <div
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 px-4 py-8"
            onClick={handleBackdrop}
        >
            <div className={`bg-white rounded-xl border border-gray-200 w-full shadow-xl flex flex-col ${sizeClass}`} style={{ maxHeight: '85vh' }}>
                {children}
            </div>
        </div>
    )
}

export function SectionLabel({ children }) {
    return (
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">{children}</p>
    )
}