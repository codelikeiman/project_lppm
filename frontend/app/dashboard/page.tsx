"use client"
import { useAuth } from "@/hooks/useAuth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, Users, Key, User } from "lucide-react"

const roleInfo: Record<string, { label: string; desc: string; color: string }> = {
  admin: { label: "Admin", desc: "Akses penuh: kelola semua user, role, dan status akun.", color: "bg-red-50 text-red-700 border-red-200" },
  ketua_prpm: { label: "Ketua PRPM", desc: "Lihat dan monitor semua user.", color: "bg-purple-50 text-purple-700 border-purple-200" },
  dosen: { label: "Dosen", desc: "Kelola profil dan keamanan akun.", color: "bg-blue-50 text-blue-700 border-blue-200" },
  reviewer: { label: "Reviewer", desc: "Akses review proposal penelitian.", color: "bg-green-50 text-green-700 border-green-200" },
  mahasiswa: { label: "Mahasiswa", desc: "Kelola profil dan informasi akademik.", color: "bg-yellow-50 text-yellow-700 border-yellow-200" },
}

export default function DashboardPage() {
  const { user } = useAuth()
  if (!user) return null

  const cards = [
    { title: "Email", value: user.email, icon: User, color: "text-blue-600 bg-blue-50" },
    { title: "User ID", value: `#${user.userId}`, icon: Key, color: "text-green-600 bg-green-50" },
    { title: "Total Role", value: `${user.roles.length} role`, icon: Shield, color: "text-purple-600 bg-purple-50" },
  ]

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Selamat datang kembali!</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map(c => (
          <Card key={c.title}>
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${c.color}`}>
                  <c.icon size={18} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">{c.title}</p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">{c.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Roles */}
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-3">Role & Akses Anda</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {user.roles.map(role => {
            const info = roleInfo[role] || { label: role, desc: "", color: "bg-slate-50 text-slate-700 border-slate-200" }
            return (
              <div key={role} className={`p-4 rounded-xl border ${info.color}`}>
                <div className="flex items-center gap-2 mb-1">
                  <Shield size={14} />
                  <span className="font-bold text-sm">{info.label}</span>
                </div>
                <p className="text-xs opacity-80">{info.desc}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Quick actions hint */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-4 pb-4">
          <p className="text-sm text-blue-800 font-medium">💡 Tips</p>
          <p className="text-xs text-blue-700 mt-1">Gunakan menu di sidebar untuk mengakses semua fitur. Admin dapat mengelola user di menu <strong>Manajemen User</strong>.</p>
        </CardContent>
      </Card>
    </div>
  )
}
