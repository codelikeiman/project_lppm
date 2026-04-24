"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Cookies from "js-cookie"
import api from "@/lib/api"
import { AuthUser } from "@/types"
import { getStoredUser, setStoredUser, clearAuth } from "@/store/auth"

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const stored = getStoredUser()
    if (stored && Cookies.get("access_token")) {
      setUser(stored)
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    const { data } = await api.post("/auth/login", { email, password })
    const { accessToken, refreshToken, user: u } = data.data
    Cookies.set("access_token", accessToken, { expires: 1 })
    Cookies.set("refresh_token", refreshToken, { expires: 30 })
    const authUser: AuthUser = {
      userId: u.id,
      email: u.email,
      roles: u.roles,
    }
    setStoredUser(authUser)
    setUser(authUser)
    return authUser
  }

  const logout = async () => {
    const refresh = Cookies.get("refresh_token")
    if (refresh) {
      try { await api.post("/auth/logout", { refreshToken: refresh }) } catch {}
    }
    clearAuth()
    setUser(null)
    router.push("/login")
  }

  const logoutAll = async () => {
    await api.post("/auth/logout-all")
    clearAuth()
    setUser(null)
    router.push("/login")
  }

  return { user, loading, login, logout, logoutAll }
}
