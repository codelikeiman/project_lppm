// ── Komponen UI Bersama ───────────────────────────────────────────────────────

export function Badge({ label, className }) {
    return (
        <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${className}`}>
            {label}
        </span>
    )
}

export function Modal({ title, onClose, children, wide }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-6 overflow-auto">
            <div className={`bg-white rounded-xl border border-gray-200 w-full shadow-lg flex flex-col max-h-[90vh] ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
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

export function InfoRow({ label, value }) {
    if (value === undefined || value === null || value === '') return null
    return (
        <div className="flex gap-3 py-2 border-b border-gray-50 last:border-0">
            <span className="text-xs text-gray-400 w-36 shrink-0 pt-0.5">{label}</span>
            <span className="text-sm text-gray-900 break-words flex-1">{value}</span>
        </div>
    )
}

export function SectionBox({ title, children }) {
    return (
        <div className="border border-gray-100 rounded-lg overflow-hidden">
            <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{title}</h4>
            </div>
            <div className="px-4 py-3">{children}</div>
        </div>
    )
}

export function FormField({ label, required, children }) {
    return (
        <div className="space-y-1">
            <label className="text-xs font-medium text-gray-700">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            {children}
        </div>
    )
}

export function StatCard({ label, value, color }) {
    return (
        <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center gap-3">
            <div className={`w-2 h-8 rounded-full ${color}`} />
            <div>
                <p className="text-xl font-semibold text-gray-900">{value}</p>
                <p className="text-xs text-gray-400">{label}</p>
            </div>
        </div>
    )
}