"use client"
import { useState, useEffect } from "react"
import { Loader2, Save } from "lucide-react"
import api from "@/lib/api"
import { useAuth } from "@/hooks/useAuth"
import { User } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function ProfilePage() {
  const { user: authUser } = useAuth()
  const [profile, setProfile] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")
  const [form, setForm] = useState({ name: "", fullName: "", alamat: "", kontak: "", noHp: "" })

  useEffect(() => {
    if (!authUser) return
    api.get(`/users/${authUser.userId}`).then(({ data }) => {
      setProfile(data.data)
      const u = data.data
      setForm({ name: u.name || "", fullName: u.fullName || "", alamat: u.alamat || "", kontak: u.kontak || "", noHp: u.noHp || "" })
    }).finally(() => setLoading(false))
  }, [authUser])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError(""); setSuccess("")
    try {
      await api.patch("/users/profile/me", form)
      setSuccess("Profil berhasil diperbarui!")
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal memperbarui profil")
    } finally { setSaving(false) }
  }

  if (loading) return <div className="flex justify-center py-12"><Loader2 size={24} className="animate-spin text-muted-foreground" /></div>
  if (!profile) return null

  const roles = profile.roles.map(r => r.role.name)
  const isDosen = roles.includes("dosen")
  const isMhs = roles.includes("mahasiswa")

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profil Saya</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Kelola informasi profil Anda</p>
      </div>

      {/* Info card */}
      <Card>
        <CardContent className="pt-5 pb-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xl">
              {profile.email[0].toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-slate-900">{profile.name}</p>
              <p className="text-sm text-muted-foreground">{profile.email}</p>
              <div className="flex flex-wrap gap-1 mt-1.5">
                {roles.map(r => <Badge key={r} variant="secondary" className="text-xs">{r}</Badge>)}
                <Badge variant={profile.status === "approved" ? "success" : profile.status === "pending" ? "warning" : "destructive"}>
                  {profile.status}
                </Badge>
              </div>
            </div>
          </div>
          {isDosen && profile.nidn && (
            <div className="mt-4 pt-4 border-t grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              <div><p className="text-xs text-muted-foreground">NIDN</p><p className="font-medium">{profile.nidn}</p></div>
              {profile.programStudi && <div><p className="text-xs text-muted-foreground">Program Studi</p><p className="font-medium">{profile.programStudi}</p></div>}
              {profile.institusi && <div><p className="text-xs text-muted-foreground">Institusi</p><p className="font-medium">{profile.institusi}</p></div>}
            </div>
          )}
          {isMhs && profile.nim && (
            <div className="mt-4 pt-4 border-t grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              <div><p className="text-xs text-muted-foreground">NIM</p><p className="font-medium">{profile.nim}</p></div>
              {profile.prodi && <div><p className="text-xs text-muted-foreground">Prodi</p><p className="font-medium">{profile.prodi}</p></div>}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit form */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Edit Profil</CardTitle>
          <CardDescription>Perbarui informasi yang dapat diedit</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {success && <div className="bg-green-50 text-green-700 text-sm p-3 rounded-md border border-green-200">{success}</div>}
            {error && <div className="bg-red-50 text-red-700 text-sm p-3 rounded-md border border-red-200">{error}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Nama</Label>
                <Input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} />
              </div>
              <div className="space-y-1.5">
                <Label>Nama Lengkap</Label>
                <Input value={form.fullName} onChange={e => setForm(f => ({...f, fullName: e.target.value}))} />
              </div>
              <div className="space-y-1.5">
                <Label>Kontak</Label>
                <Input value={form.kontak} onChange={e => setForm(f => ({...f, kontak: e.target.value}))} />
              </div>
              <div className="space-y-1.5">
                <Label>No. HP</Label>
                <Input value={form.noHp} onChange={e => setForm(f => ({...f, noHp: e.target.value}))} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Alamat</Label>
                <Input value={form.alamat} onChange={e => setForm(f => ({...f, alamat: e.target.value}))} />
              </div>
            </div>
          </CardContent>
          <div className="px-6 pb-6">
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
