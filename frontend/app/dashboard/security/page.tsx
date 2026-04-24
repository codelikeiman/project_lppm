"use client"
import { useState } from "react"
import { Loader2, KeyRound, LogOut, ShieldAlert } from "lucide-react"
import api from "@/lib/api"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function SecurityPage() {
  const { logoutAll } = useAuth()
  const [form, setForm] = useState({ oldPassword: "", newPassword: "", confirm: "" })
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")
  const [logoutLoading, setLogoutLoading] = useState(false)

  const handleChangePass = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.newPassword !== form.confirm) { setError("Password baru tidak sama"); return }
    setSaving(true); setError(""); setSuccess("")
    try {
      await api.patch("/users/profile/password", { oldPassword: form.oldPassword, newPassword: form.newPassword })
      setSuccess("Password berhasil diubah!")
      setForm({ oldPassword: "", newPassword: "", confirm: "" })
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal mengubah password")
    } finally { setSaving(false) }
  }

  const handleLogoutAll = async () => {
    if (!confirm("Logout dari semua perangkat? Anda perlu login ulang.")) return
    setLogoutLoading(true)
    await logoutAll()
  }

  return (
    <div className="space-y-5 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Keamanan</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Kelola keamanan akun Anda</p>
      </div>

      {/* Change Password */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <KeyRound size={18} className="text-blue-600" />
            <CardTitle className="text-base">Ubah Password</CardTitle>
          </div>
          <CardDescription>Gunakan password yang kuat dan unik</CardDescription>
        </CardHeader>
        <form onSubmit={handleChangePass}>
          <CardContent className="space-y-4">
            {success && <div className="bg-green-50 text-green-700 text-sm p-3 rounded-md border border-green-200">{success}</div>}
            {error && <div className="bg-red-50 text-red-700 text-sm p-3 rounded-md border border-red-200">{error}</div>}
            <div className="space-y-1.5">
              <Label>Password Saat Ini</Label>
              <Input type="password" value={form.oldPassword}
                onChange={e => setForm(f => ({...f, oldPassword: e.target.value}))} required />
            </div>
            <div className="space-y-1.5">
              <Label>Password Baru (min. 8 karakter)</Label>
              <Input type="password" value={form.newPassword} minLength={8}
                onChange={e => setForm(f => ({...f, newPassword: e.target.value}))} required />
            </div>
            <div className="space-y-1.5">
              <Label>Konfirmasi Password Baru</Label>
              <Input type="password" value={form.confirm}
                onChange={e => setForm(f => ({...f, confirm: e.target.value}))} required />
            </div>
          </CardContent>
          <div className="px-6 pb-6">
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 size={14} className="animate-spin" />}
              {saving ? "Menyimpan..." : "Ubah Password"}
            </Button>
          </div>
        </form>
      </Card>

      {/* Logout All */}
      <Card className="border-red-200">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <ShieldAlert size={18} className="text-red-600" />
            <CardTitle className="text-base text-red-700">Zona Bahaya</CardTitle>
          </div>
          <CardDescription>Tindakan ini bersifat permanen dan tidak dapat dibatalkan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 rounded-lg bg-red-50 border border-red-200">
            <div>
              <p className="text-sm font-semibold text-red-800">Logout Semua Perangkat</p>
              <p className="text-xs text-red-600 mt-0.5">Revoke semua refresh token aktif. Anda akan ter-logout dari semua sesi.</p>
            </div>
            <Button variant="destructive" size="sm" onClick={handleLogoutAll} disabled={logoutLoading}>
              {logoutLoading ? <Loader2 size={14} className="animate-spin" /> : <LogOut size={14} />}
              Logout All
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
