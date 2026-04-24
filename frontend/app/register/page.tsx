"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Loader2 } from "lucide-react"
import api from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

type Role = "dosen" | "mahasiswa"

export default function RegisterPage() {
  const router = useRouter()
  const [role, setRole] = useState<Role>("mahasiswa")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")
  const [form, setForm] = useState({
    email: "", name: "", password: "", confirmPassword: "",
    // dosen
    nidn: "", programStudi: "", institusi: "", kontak: "",
    // mahasiswa
    nim: "", prodi: "", noHp: "",
  })

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password !== form.confirmPassword) { setError("Password tidak sama"); return }
    setLoading(true); setError("")
    try {
      const payload: any = { email: form.email, name: form.name, password: form.password }
      if (role === "dosen") {
        Object.assign(payload, { nidn: form.nidn, programStudi: form.programStudi, institusi: form.institusi, kontak: form.kontak })
      } else {
        Object.assign(payload, { nim: form.nim, prodi: form.prodi, noHp: form.noHp })
      }
      await api.post(`/auth/register/${role}`, payload)
      setSuccess("Pendaftaran berhasil! Akun Anda akan diverifikasi oleh admin.")
    } catch (err: any) {
      setError(err.response?.data?.message || "Pendaftaran gagal")
    } finally { setLoading(false) }
  }

  if (success) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md text-center">
        <CardContent className="pt-8 pb-6 space-y-4">
          <div className="text-5xl">✅</div>
          <h2 className="text-xl font-bold">Pendaftaran Berhasil</h2>
          <p className="text-muted-foreground text-sm">{success}</p>
          <Button onClick={() => router.push("/login")} className="w-full">Ke Halaman Login</Button>
        </CardContent>
      </Card>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-4">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-600 text-white font-bold text-xl mb-3">P</div>
          <h1 className="text-2xl font-bold">Daftar Akun</h1>
          <p className="text-slate-500 text-sm mt-1">Pendaftaran memerlukan persetujuan admin</p>
        </div>

        {/* Role Switcher */}
        <div className="flex rounded-lg border bg-white overflow-hidden">
          {(["mahasiswa","dosen"] as Role[]).map(r => (
            <button key={r} onClick={() => setRole(r)} className={`flex-1 py-2.5 text-sm font-semibold capitalize transition-colors ${role === r ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}>
              {r}
            </button>
          ))}
        </div>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Data {role === "dosen" ? "Dosen" : "Mahasiswa"}</CardTitle>
            <CardDescription>Isi semua data yang diperlukan</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && <div className="bg-red-50 text-red-700 text-sm p-3 rounded-md border border-red-200">{error}</div>}

              {/* Common */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Nama</Label>
                  <Input value={form.name} onChange={e => set("name", e.target.value)} required placeholder="Nama lengkap" />
                </div>
                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <Input type="email" value={form.email} onChange={e => set("email", e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label>Password</Label>
                  <Input type="password" value={form.password} onChange={e => set("password", e.target.value)} required minLength={8} />
                </div>
                <div className="space-y-1.5">
                  <Label>Konfirmasi Password</Label>
                  <Input type="password" value={form.confirmPassword} onChange={e => set("confirmPassword", e.target.value)} required />
                </div>
              </div>

              {/* Dosen specific */}
              {role === "dosen" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t">
                  <div className="space-y-1.5">
                    <Label>NIDN</Label>
                    <Input value={form.nidn} onChange={e => set("nidn", e.target.value)} placeholder="0012345678" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Program Studi</Label>
                    <Input value={form.programStudi} onChange={e => set("programStudi", e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Institusi</Label>
                    <Input value={form.institusi} onChange={e => set("institusi", e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>No. Kontak</Label>
                    <Input value={form.kontak} onChange={e => set("kontak", e.target.value)} />
                  </div>
                </div>
              )}

              {/* Mahasiswa specific */}
              {role === "mahasiswa" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t">
                  <div className="space-y-1.5">
                    <Label>NIM</Label>
                    <Input value={form.nim} onChange={e => set("nim", e.target.value)} placeholder="2024001001" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Program Studi</Label>
                    <Input value={form.prodi} onChange={e => set("prodi", e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>No. HP</Label>
                    <Input value={form.noHp} onChange={e => set("noHp", e.target.value)} />
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex-col gap-3">
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 size={16} className="animate-spin" />}
                {loading ? "Mendaftar..." : "Daftar Sekarang"}
              </Button>
              <p className="text-sm text-center text-muted-foreground">
                Sudah punya akun? <Link href="/login" className="text-blue-600 hover:underline font-medium">Masuk</Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}
