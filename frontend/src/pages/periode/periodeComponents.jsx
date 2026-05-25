// ─── Shared UI Components ─────────────────────────────────────────────────────

export function Badge({ label, className }) {
    return (
        <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${className}`}>
            {label}
        </span>
    )
}

export function Modal({ title, onClose, children, wide }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-6">
            <div className={`w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg ${wide ? 'max-w-2xl' : 'max-w-xl'}`}>
                <header className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                        <p className="mt-1 text-sm text-gray-500">Tinjau dan lengkapi informasi pada dialog ini.</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition-colors duration-200 hover:bg-gray-50 hover:text-gray-900"
                    >
                        Tutup
                    </button>
                </header>

                <div className="max-h-[80vh] overflow-y-auto px-6 py-5">
                    {children}
                </div>
            </div>
        </div>
    )
}

// Overlay modal for large panels (proposal list & detail) — centered, full-height-ish
export function OverlayPanel({ onClose, children, size = 'md' }) {
    const sizeClass = {
        sm: 'max-w-2xl',
        md: 'max-w-3xl',
        lg: 'max-w-5xl',
        xl: 'max-w-6xl',
    }[size] || 'max-w-3xl'

    const handleBackdrop = (e) => {
        if (e.target === e.currentTarget) onClose()
    }

    return (
        <div
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 px-4 py-6"
            onClick={handleBackdrop}
        >
            <div className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl ${sizeClass}`}>
                {children}
            </div>
        </div>
    )
}

export function SectionLabel({ children }) {
    return (
        <p className="mb-2 text-sm font-semibold tracking-wide text-gray-500 uppercase">
            {children}
        </p>
    )
}