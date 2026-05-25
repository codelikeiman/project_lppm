// ── Komponen UI Bersama ───────────────────────────────────────────────────────

export function Badge({ label, className }) {
    return (
        <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${className}`}>
            {label}
        </span>
    )
}

export function Modal({ title, onClose, children, wide }) {
    return (
        <div className="fixed inset-0 z-50 overflow-auto bg-black/30 px-4 py-6 md:px-6">
            <div className="flex min-h-full items-center justify-center">
                <section
                    role="dialog"
                    aria-modal="true"
                    aria-label={title}
                    className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg ${wide ? 'max-w-5xl' : 'max-w-2xl'}`}
                >
                    <header className="flex items-center justify-between border-b border-gray-100 px-5 py-4 md:px-6">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                            <p className="mt-1 text-sm text-gray-500">Tinjau informasi dan lakukan tindakan yang diperlukan pada panel ini.</p>
                        </div>

                        <button
                            onClick={onClose}
                            aria-label="Tutup modal"
                            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-800"
                        >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Tutup
                        </button>
                    </header>

                    <main className="overflow-auto px-5 py-5 md:px-6">
                        {children}
                    </main>
                </section>
            </div>
        </div>
    )
}

export function InfoRow({ label, value }) {
    if (value === undefined || value === null || value === '') return null
    return (
        <div className="grid grid-cols-1 gap-2 border-b border-gray-100 py-4 last:border-0 md:grid-cols-[220px_minmax(0,1fr)]">
            <span className="text-sm font-medium text-gray-500">{label}</span>
            <span className="text-base leading-relaxed text-gray-900 break-words">{value}</span>
        </div>
    )
}

export function SectionBox({ title, children }) {
    return (
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
            <header className="border-b border-gray-100 bg-gray-50 px-5 py-4">
                <h4 className="text-base font-semibold text-gray-800">{title}</h4>
            </header>
            <div className="px-5 py-4">{children}</div>
        </section>
    )
}

export function FormField({ label, required, children }) {
    return (
        <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-800">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            {children}
        </div>
    )
}

export function StatCard({ label, value, color }) {
    return (
        <article className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
            <div className={`h-12 w-2 rounded-full ${color}`} />
            <div className="min-w-0">
                <p className="text-2xl font-semibold text-gray-900">{value}</p>
                <p className="mt-1 text-sm text-gray-500">{label}</p>
            </div>
        </article>
    )
}