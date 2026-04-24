"use client"
import { useState } from "react"
import Link from "next/link"
import { Loader2 } from "lucide-react"
import api from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError("")
    try { await api.post("/auth/forgot-password", { email }); setSent(true) }
    catch (err: any) { setError(err.response?.data?.message || "Terjadi kesalahan") }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-4">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-600 text-white font-bold text-xl mb-3">P</div>
          <h1 className="text-2xl font-bold">Lupa Password</h1>
        </div>
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Reset Password</CardTitle>
            <CardDescription>Masukkan email untuk mendapatkan link reset</CardDescription>
          </CardHeader>
          {sent ? (
            <CardContent className="text-center space-y-4 pb-6">
              <div className="text-4xl">📧</div>
              <p className="text-sm text-muted-foreground">Jika email terdaftar, link reset telah dikirim. Cek inbox Anda.</p>
              <Link href="/login" className="text-blue-600 hover:underline text-sm block">Kembali ke Login</Link>
            </CardContent>
          ) : (
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                {error && <div className="bg-red-50 text-red-700 text-sm p-3 rounded-md border border-red-200">{error}</div>}
                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <Input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
              </CardContent>
              <CardFooter className="flex-col gap-3">
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 size={16} className="animate-spin" />}
                  {loading ? "Mengirim..." : "Kirim Link Reset"}
                </Button>
                <Link href="/login" className="text-sm text-muted-foreground hover:underline text-center block">Kembali ke Login</Link>
              </CardFooter>
            </form>
          )}
        </Card>
      </div>
    </div>
  )
}
