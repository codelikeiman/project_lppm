"use client"
import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Search, RefreshCw, CheckCircle, XCircle, Clock, Trash2, Shield } from "lucide-react"
import api from "@/lib/api"
import { useAuth } from "@/hooks/useAuth"
import { User, RoleName, UserStatus } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const statusConfig = {
  approved: { label: "Approved", icon: CheckCircle, class: "success" as const },
  pending: { label: "Pending", icon: Clock, class: "warning" as const },
  rejected: { label: "Rejected", icon: XCircle, class: "destructive" as const },
}

export default function UsersPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [actionLoading, setActionLoading] = useState<number | null>(null)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [rolesInput, setRolesInput] = useState("")
  const limit = 10

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const params: any = { page, limit }
      if (search) params.search = search
      if (roleFilter) params.role = roleFilter
      if (statusFilter) params.status = statusFilter
      const { data } = await api.get("/users", { params })
      setUsers(data.data)
      setTotal(data.meta?.total || 0)
    } catch (err: any) {
      if (err.response?.status === 403) router.push("/dashboard")
    } finally { setLoading(false) }
  }, [page, search, roleFilter, statusFilter])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const updateStatus = async (id: number, status: UserStatus) => {
    setActionLoading(id)
    try {
      await api.patch(`/users/${id}/status`, { status })
      fetchUsers()
    } finally { setActionLoading(null) }
  }

  const deleteUser = async (id: number, name: string) => {
    if (!confirm(`Hapus user "${name}"? Tindakan ini tidak dapat dibatalkan.`)) return
    setActionLoading(id)
    try { await api.delete(`/users/${id}`); fetchUsers() }
    finally { setActionLoading(null) }
  }

  const assignRoles = async (id: number) => {
    const roles = rolesInput.split(",").map(r => r.trim()).filter(Boolean)
    if (!roles.length) return
    setActionLoading(id)
    try { await api.patch(`/users/${id}/roles`, { roles }); setSelectedUser(null); fetchUsers() }
    finally { setActionLoading(null) }
  }

  const isAdmin = user?.roles.includes("admin")

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manajemen User</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{total} user terdaftar</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchUsers}>
          <RefreshCw size={14} /> Refresh
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Cari nama atau email..." value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
                className="pl-8" />
            </div>
            <Select value={roleFilter} onValueChange={v => { setRoleFilter(v === "all" ? "" : v); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Semua Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Role</SelectItem>
                {["admin","ketua_prpm","dosen","reviewer","mahasiswa"].map(r => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={v => { setStatusFilter(v === "all" ? "" : v); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Semua Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-slate-50">
                <th className="text-left p-3 font-semibold text-slate-600">User</th>
                <th className="text-left p-3 font-semibold text-slate-600 hidden sm:table-cell">Role</th>
                <th className="text-left p-3 font-semibold text-slate-600">Status</th>
                {isAdmin && <th className="text-right p-3 font-semibold text-slate-600">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="text-center py-12">
                  <Loader2 size={20} className="animate-spin mx-auto text-muted-foreground" />
                </td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-12 text-muted-foreground">Tidak ada data</td></tr>
              ) : users.map(u => {
                const sc = statusConfig[u.status]
                const isLoading = actionLoading === u.id
                return (
                  <tr key={u.id} className="border-b hover:bg-slate-50 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                          {u.email[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 hidden sm:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {u.roles.map(r => (
                          <span key={r.role.name} className="text-xs px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">{r.role.name}</span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge variant={sc.class}>{sc.label}</Badge>
                    </td>
                    {isAdmin && (
                      <td className="p-3">
                        <div className="flex items-center justify-end gap-1 flex-wrap">
                          {u.status === "pending" && (
                            <>
                              <Button size="sm" variant="outline" className="h-7 text-xs text-green-600 border-green-300 hover:bg-green-50"
                                disabled={isLoading} onClick={() => updateStatus(u.id, "approved")}>
                                {isLoading ? <Loader2 size={12} className="animate-spin" /> : "✓ Approve"}
                              </Button>
                              <Button size="sm" variant="outline" className="h-7 text-xs text-red-600 border-red-300 hover:bg-red-50"
                                disabled={isLoading} onClick={() => updateStatus(u.id, "rejected")}>
                                {isLoading ? <Loader2 size={12} className="animate-spin" /> : "✕ Reject"}
                              </Button>
                            </>
                          )}
                          {u.status === "approved" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs text-yellow-600 border-yellow-300 hover:bg-yellow-50"
                              disabled={isLoading} onClick={() => updateStatus(u.id, "pending")}>
                              Set Pending
                            </Button>
                          )}
                          <Button size="sm" variant="outline" className="h-7 text-xs"
                            onClick={() => { setSelectedUser(u); setRolesInput(u.roles.map(r => r.role.name).join(",")) }}>
                            <Shield size={12} /> Roles
                          </Button>
                          <Button size="sm" variant="outline" className="h-7 text-xs text-red-600 border-red-200 hover:bg-red-50"
                            disabled={isLoading} onClick={() => deleteUser(u.id, u.name)}>
                            <Trash2 size={12} />
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {total > limit && (
          <div className="flex items-center justify-between p-3 border-t text-sm">
            <span className="text-muted-foreground">Halaman {page} dari {Math.ceil(total/limit)}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage(p => p-1)}>Prev</Button>
              <Button size="sm" variant="outline" disabled={page >= Math.ceil(total/limit)} onClick={() => setPage(p => p+1)}>Next</Button>
            </div>
          </div>
        )}
      </Card>

      {/* Assign Roles Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-sm">
            <CardHeader>
              <CardTitle className="text-base">Assign Roles — {selectedUser.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Roles (pisah koma)</label>
                <Input value={rolesInput} onChange={e => setRolesInput(e.target.value)}
                  placeholder="dosen,reviewer" />
                <p className="text-xs text-muted-foreground">Opsi: admin, ketua_prpm, dosen, reviewer, mahasiswa</p>
              </div>
              <div className="flex gap-2">
                <Button className="flex-1" onClick={() => assignRoles(selectedUser.id)}
                  disabled={actionLoading === selectedUser.id}>
                  {actionLoading === selectedUser.id && <Loader2 size={14} className="animate-spin" />}
                  Simpan
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => setSelectedUser(null)}>Batal</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
