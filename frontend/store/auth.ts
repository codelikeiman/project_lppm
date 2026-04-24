"use client"
import Cookies from "js-cookie"
import { AuthUser } from "@/types"

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null
  try {
    const u = localStorage.getItem("user")
    return u ? JSON.parse(u) : null
  } catch { return null }
}

export function setStoredUser(user: AuthUser) {
  localStorage.setItem("user", JSON.stringify(user))
}

export function clearAuth() {
  Cookies.remove("access_token")
  Cookies.remove("refresh_token")
  localStorage.removeItem("user")
}

export function hasRole(user: AuthUser | null, ...roles: string[]): boolean {
  if (!user) return false
  return user.roles.some(r => roles.includes(r))
}
