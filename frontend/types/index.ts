export type RoleName = "admin" | "ketua_prpm" | "dosen" | "reviewer" | "mahasiswa"
export type UserStatus = "pending" | "approved" | "rejected"

export interface User {
  id: number
  email: string
  name: string
  fullName?: string
  status: UserStatus
  roles: { role: { name: RoleName } }[]
  nidn?: string
  nim?: string
  prodi?: string
  programStudi?: string
  institusi?: string
  kontak?: string
  noHp?: string
  alamat?: string
  createdAt: string
}

export interface AuthUser {
  userId: number
  email: string
  roles: RoleName[]
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data?: T
  meta?: { page: number; limit: number; total: number }
}
