import { z } from "zod";
import { RoleName, UserStatus } from "@prisma/client";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const registerDosenSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  fullName: z.string().optional(),
  password: z.string().min(8),
  nidn: z.string().optional(),
  tempatLahir: z.string().optional(),
  tanggalLahir: z.string().datetime().optional(),
  institusi: z.string().optional(),
  programStudi: z.string().optional(),
  alamat: z.string().optional(),
  kontak: z.string().optional(),
});

export const registerMahasiswaSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  fullName: z.string().optional(),
  password: z.string().min(8),
  nim: z.string().optional(),
  prodi: z.string().optional(),
  noHp: z.string().optional(),
  alamat: z.string().optional(),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const logoutSchema = z.object({
  refreshToken: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8),
});

export const updateUserStatusSchema = z.object({
  status: z.nativeEnum(UserStatus),
});

export const assignRoleSchema = z.object({
  roles: z.array(z.nativeEnum(RoleName)).min(1),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  role: z.nativeEnum(RoleName).optional(),
  status: z.nativeEnum(UserStatus).optional(),
});

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(6),
  newPassword: z.string().min(8),
});
