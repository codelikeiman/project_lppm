"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function LoginPage() {
  const { login } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState("admin@example.com")
  const [password, setPassword] = useState("12345678")
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError("")
    try {
      await login(email, password)
      router.push("/dashboard")
    } catch (err: any) {
      setError(err.response?.data?.message || "Login gagal")
    } finally { setLoading(false) }
  }

  const quickLogin = (preset: string) => {
    const p: Record<string, [string, string]> = {
      admin: ["admin@example.com", "12345678"],
      ketua: ["ketuaprpm@example.com", "prpm1582004"],
      dosen: ["dosen1@example.com", "dosen123"],
      reviewer: ["reviewer1@example.com", "reviewer123"],
      mahasiswa: ["mahasiswa1@example.com", "mhs123456"],
    }
    const [e, pw] = p[preset]
    setEmail(e); setPassword(pw)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-600 text-white font-bold text-xl mb-3">P</div>
          <h1 className="text-2xl font-bold text-slate-900">PRPM App</h1>
          <p className="text-slate-500 text-sm mt-1">Sistem Manajemen Penelitian</p>
        </div>

        <Card>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground mb-2 font-semibold uppercase tracking-wide">Quick Login</p>
            <div className="flex flex-wrap gap-1.5">
              {["admin","ketua","dosen","reviewer","mahasiswa"].map(r => (
                <button key={r} onClick={() => quickLogin(r)}
                  className="text-xs px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-100 hover:text-blue-700 transition-colors font-medium capitalize border">
                  {r}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Masuk</CardTitle>
            <CardDescription>Masukkan email dan password Anda</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && <div className="bg-red-50 text-red-700 text-sm p-3 rounded-md border border-red-200">{error}</div>}
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Password</Label>
                <div className="relative">
                  <Input type={showPass ? "text" : "password"} value={password}
                    onChange={e => setPassword(e.target.value)} required className="pr-10" />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <div className="text-right">
                  <Link href="/forgot-password" className="text-xs text-blue-600 hover:underline">Lupa password?</Link>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex-col gap-3">
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 size={16} className="animate-spin" />}
                {loading ? "Memproses..." : "Masuk"}
              </Button>
              <p className="text-sm text-center text-muted-foreground">
                Belum punya akun?{" "}
                <Link href="/register" className="text-blue-600 hover:underline font-medium">Daftar</Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}
