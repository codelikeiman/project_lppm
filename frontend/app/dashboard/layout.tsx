"use client"
import { useState, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { Users, User, KeyRound, LogOut, Menu, X, BookOpen, ChevronRight } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: BookOpen, roles: ["admin","ketua_prpm","dosen","reviewer","mahasiswa"] },
  { href: "/dashboard/users", label: "Manajemen User", icon: Users, roles: ["admin","ketua_prpm"] },
  { href: "/dashboard/profile", label: "Profil Saya", icon: User, roles: ["admin","ketua_prpm","dosen","reviewer","mahasiswa"] },
  { href: "/dashboard/security", label: "Keamanan", icon: KeyRound, roles: ["admin","ketua_prpm","dosen","reviewer","mahasiswa"] },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (!loading && !user) router.push("/login")
  }, [user, loading, router])

  if (loading || !user) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
    </div>
  )

  const visibleNav = navItems.filter(n => n.roles.some(r => user.roles.includes(r as any)))

  const SidebarContent = ({ mobile = false }) => (
    <div className="flex flex-col h-full w-64">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">P</div>
          <span className="font-bold text-slate-900">PRPM App</span>
        </div>
        {mobile && <button onClick={() => setSidebarOpen(false)}><X size={20} /></button>}
      </div>
      <div className="p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
            {user.email[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">{user.email}</p>
            <div className="flex flex-wrap gap-1 mt-1">
              {user.roles.map(r => (
                <span key={r} className="text-xs px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">{r}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {visibleNav.map(item => {
          const active = pathname === item.href
          return (
            <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                active ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"}`}>
              <item.icon size={16} />
              {item.label}
              {active && <ChevronRight size={14} className="ml-auto opacity-60" />}
            </Link>
          )
        })}
      </nav>
      <div className="p-3 border-t">
        <button onClick={logout}
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 w-full transition-colors">
          <LogOut size={16} /> Keluar
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <aside className="hidden md:flex border-r bg-white shrink-0"><SidebarContent /></aside>
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 h-full bg-white shadow-xl"><SidebarContent mobile /></aside>
        </div>
      )}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="md:hidden flex items-center gap-3 px-4 py-3 bg-white border-b">
          <button onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
          <span className="font-bold text-slate-900">PRPM App</span>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  )
}
