"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import api from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function RegisterDosenPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({
    email: "", name: "", fullName: "", password: "",
    nidn: "", programStudi: "", institusi: "", kontak: "", alamat: ""
  })

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      await api.post("/auth/register/dosen", form)
      setSuccess(true)
    } catch (err: any) {
      setError(err.response?.data?.message || "Registrasi gagal")
    } finally {
      setLoading(false)
    }
  }

  if (success) return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6 text-center space-y-3">
          <div className="text-5xl">✅</div>
          <h2 className="text-xl font-bold">Pendaftaran Terkirim!</h2>
          <p className="text-muted-foreground text-sm">Akun Anda sedang menunggu persetujuan admin. Anda akan dihubungi melalui email.</p>
          <Button variant="outline" className="w-full" onClick={() => router.push("/login")}>Kembali ke Login</Button>
        </CardContent>
      </Card>
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-lg space-y-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-primary">PRPM</h1>
          <p className="text-muted-foreground text-sm mt-1">Daftar sebagai Dosen</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Registrasi Dosen</CardTitle>
            <CardDescription>Akun akan aktif setelah disetujui admin</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && <div className="bg-destructive/10 text-destructive text-sm px-3 py-2 rounded-md">{error}</div>}

              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Akun</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Email *</Label>
                  <Input type="email" value={form.email} onChange={set("email")} required />
                </div>
                <div className="space-y-1.5">
                  <Label>Password * (min 8)</Label>
                  <Input type="password" value={form.password} onChange={set("password")} required minLength={8} />
                </div>
              </div>

              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider pt-1">Identitas</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Nama *</Label>
                  <Input value={form.name} onChange={set("name")} required />
                </div>
                <div className="space-y-1.5">
                  <Label>Nama Lengkap + Gelar</Label>
                  <Input value={form.fullName} onChange={set("fullName")} placeholder="Dr. Budi, M.Kom" />
                </div>
                <div className="space-y-1.5">
                  <Label>NIDN</Label>
                  <Input value={form.nidn} onChange={set("nidn")} />
                </div>
                <div className="space-y-1.5">
                  <Label>Kontak / No. HP</Label>
                  <Input value={form.kontak} onChange={set("kontak")} />
                </div>
                <div className="space-y-1.5">
                  <Label>Program Studi</Label>
                  <Input value={form.programStudi} onChange={set("programStudi")} />
                </div>
                <div className="space-y-1.5">
                  <Label>Institusi</Label>
                  <Input value={form.institusi} onChange={set("institusi")} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Alamat</Label>
                <Input value={form.alamat} onChange={set("alamat")} />
              </div>
            </CardContent>
            <CardFooter className="flex-col gap-3">
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Mendaftar..." : "Daftar Sekarang"}
              </Button>
              <p className="text-sm text-muted-foreground">
                Sudah punya akun?{" "}
                <Link href="/login" className="text-primary hover:underline">Masuk</Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}
