"use client"
import { useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Loader2 } from "lucide-react"
import api from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

function ResetForm() {
  const router = useRouter()
  const params = useSearchParams()
  const [token] = useState(params.get("token") || "")
  const [newPassword, setNewPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirm) { setError("Password tidak sama"); return }
    setLoading(true); setError("")
    try {
      await api.post("/auth/reset-password", { token, newPassword })
      setSuccess(true)
    } catch (err: any) {
      setError(err.response?.data?.message || "Token tidak valid atau kadaluarsa")
    } finally { setLoading(false) }
  }

  if (success) return (
    <div className="text-center space-y-4 py-4">
      <div className="text-4xl">🔑</div>
      <p className="font-semibold">Password berhasil direset!</p>
      <p className="text-sm text-muted-foreground">Silakan login dengan password baru Anda.</p>
      <Button onClick={() => router.push("/login")} className="w-full">Ke Halaman Login</Button>
    </div>
  )

  return (
    <form onSubmit={handleSubmit}>
      <CardContent className="space-y-4">
        {error && <div className="bg-red-50 text-red-700 text-sm p-3 rounded-md border border-red-200">{error}</div>}
        {!token && <div className="bg-yellow-50 text-yellow-700 text-sm p-3 rounded-md border border-yellow-200">Token tidak ditemukan. Pastikan Anda membuka link dari email.</div>}
        <div className="space-y-1.5">
          <Label>Password Baru</Label>
          <Input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={8} />
        </div>
        <div className="space-y-1.5">
          <Label>Konfirmasi Password</Label>
          <Input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} required />
        </div>
      </CardContent>
      <CardFooter className="flex-col gap-3">
        <Button type="submit" className="w-full" disabled={loading || !token}>
          {loading && <Loader2 size={16} className="animate-spin" />}
          {loading ? "Menyimpan..." : "Reset Password"}
        </Button>
        <Link href="/login" className="text-sm text-muted-foreground hover:underline text-center block">Kembali ke Login</Link>
      </CardFooter>
    </form>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-4">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-600 text-white font-bold text-xl mb-3">P</div>
          <h1 className="text-2xl font-bold">Reset Password</h1>
        </div>
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Password Baru</CardTitle>
            <CardDescription>Masukkan password baru Anda (min. 8 karakter)</CardDescription>
          </CardHeader>
          <Suspense fallback={<CardContent><p className="text-sm text-muted-foreground">Memuat...</p></CardContent>}>
            <ResetForm />
          </Suspense>
        </Card>
      </div>
    </div>
  )
}
