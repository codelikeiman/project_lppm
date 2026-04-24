"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import api from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function RegisterMahasiswaPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({ email: "", name: "", password: "", nim: "", prodi: "", noHp: "", alamat: "" })
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      await api.post("/auth/register/mahasiswa", form)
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
          <p className="text-muted-foreground text-sm">Menunggu persetujuan admin.</p>
          <Button variant="outline" className="w-full" onClick={() => router.push("/login")}>Kembali ke Login</Button>
        </CardContent>
      </Card>
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-primary">PRPM</h1>
          <p className="text-muted-foreground text-sm mt-1">Daftar sebagai Mahasiswa</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Registrasi Mahasiswa</CardTitle>
            <CardDescription>Akun akan aktif setelah disetujui admin</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-3">
              {error && <div className="bg-destructive/10 text-destructive text-sm px-3 py-2 rounded-md">{error}</div>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Email *</Label>
                  <Input type="email" value={form.email} onChange={set("email")} required />
                </div>
                <div className="space-y-1.5">
                  <Label>Password * (min 8)</Label>
                  <Input type="password" value={form.password} onChange={set("password")} required minLength={8} />
                </div>
                <div className="space-y-1.5">
                  <Label>Nama *</Label>
                  <Input value={form.name} onChange={set("name")} required />
                </div>
                <div className="space-y-1.5">
                  <Label>NIM</Label>
                  <Input value={form.nim} onChange={set("nim")} />
                </div>
                <div className="space-y-1.5">
                  <Label>Program Studi</Label>
                  <Input value={form.prodi} onChange={set("prodi")} />
                </div>
                <div className="space-y-1.5">
                  <Label>No. HP</Label>
                  <Input value={form.noHp} onChange={set("noHp")} />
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
                Sudah punya akun? <Link href="/login" className="text-primary hover:underline">Masuk</Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}
