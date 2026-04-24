import bcrypt from "bcryptjs";
import crypto from "crypto";
import { RoleName } from "@prisma/client";
import { prisma } from "../config/prisma";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt";
import { sendPasswordResetEmail } from "../utils/email";

const secureDelay = () =>
  new Promise((r) => setTimeout(r, 300 + Math.random() * 200));

export const authService = {
  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { roles: { include: { role: true } } },
    });

    // #7 — always run bcrypt to prevent timing attack
    const dummyHash =
      "$2a$12$dummyhashfordummycomparison00000000000000000000000000";
    const isMatch = user
      ? await bcrypt.compare(password, user.password)
      : (await bcrypt.compare(password, dummyHash), false);

    await secureDelay();

    if (!user || !isMatch) throw new Error("Invalid credentials");
    if (user.status !== "approved") throw new Error("Account not approved yet");

    const roles = user.roles.map((ur) => ur.role.name);
    const payload = { userId: user.id, email: user.email, roles };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    // #1 — simpan refresh token di DB
    const refreshExpiry = new Date();
    refreshExpiry.setDate(refreshExpiry.getDate() + 30);

    await prisma.refreshToken.create({
      data: { token: refreshToken, userId: user.id, expiresAt: refreshExpiry },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        fullName: user.fullName,
        email: user.email,
        status: user.status,
        roles,
      },
    };
  },

  // #1 — Refresh token rotation: revoke lama, buat baru
  async refreshToken(token: string) {
    const stored = await prisma.refreshToken.findUnique({ where: { token } });

    if (!stored || stored.revoked || stored.expiresAt < new Date()) {
      throw new Error("Refresh token invalid or expired");
    }

    const payload = verifyRefreshToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { roles: { include: { role: true } } },
    });
    if (!user) throw new Error("User not found");

    // Revoke token lama
    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revoked: true },
    });

    const roles = user.roles.map((ur) => ur.role.name);
    const newPayload = { userId: user.id, email: user.email, roles };
    const newAccessToken = signAccessToken(newPayload);
    const newRefreshToken = signRefreshToken(newPayload);

    // Simpan token baru
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 30);
    await prisma.refreshToken.create({
      data: { token: newRefreshToken, userId: user.id, expiresAt: expiry },
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  },

  // #2 — Logout: revoke refresh token
  async logout(refreshToken: string) {
    await prisma.refreshToken.updateMany({
      where: { token: refreshToken },
      data: { revoked: true },
    });
  },

  // #2 — Logout all devices
  async logoutAll(userId: number) {
    await prisma.refreshToken.updateMany({
      where: { userId, revoked: false },
      data: { revoked: true },
    });
  },

  // #5 — Forgot password
  async forgotPassword(email: string) {
    await secureDelay(); // prevent email enumeration

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return; // silent — jangan bocorkan apakah email terdaftar

    // Invalidate token lama
    await prisma.passwordResetToken.updateMany({
      where: { userId: user.id, used: false },
      data: { used: true },
    });

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 jam

    await prisma.passwordResetToken.create({
      data: { token, userId: user.id, expiresAt },
    });

    await sendPasswordResetEmail(user.email, user.name, token);
  },

  // #5 — Reset password
  async resetPassword(token: string, newPassword: string) {
    const record = await prisma.passwordResetToken.findUnique({
      where: { token },
    });

    if (!record || record.used || record.expiresAt < new Date()) {
      throw new Error("Token invalid or expired");
    }

    const hashed = await bcrypt.hash(newPassword, 12);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { password: hashed },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { used: true },
      }),
      // Revoke semua refresh token (paksa login ulang)
      prisma.refreshToken.updateMany({
        where: { userId: record.userId },
        data: { revoked: true },
      }),
    ]);
  },

  // #6 — Register dosen (pending approval, admin yang approve)
  async registerDosen(data: {
    email: string;
    name: string;
    fullName?: string;
    password: string;
    nidn?: string;
    tempatLahir?: string;
    tanggalLahir?: string;
    institusi?: string;
    programStudi?: string;
    alamat?: string;
    kontak?: string;
  }) {
    const hashed = await bcrypt.hash(data.password, 12);
    const dosenRole = await prisma.role.findUniqueOrThrow({
      where: { name: RoleName.dosen },
    });

    return prisma.user.create({
      data: {
        ...data,
        password: hashed,
        tanggalLahir: data.tanggalLahir
          ? new Date(data.tanggalLahir)
          : undefined,
        status: "pending", // #6 — selalu pending, butuh approval admin
        roles: { create: { roleId: dosenRole.id } },
      },
      select: { id: true, email: true, name: true, status: true },
    });
  },

  // #6 — Register mahasiswa (pending approval)
  async registerMahasiswa(data: {
    email: string;
    name: string;
    fullName?: string;
    password: string;
    nim?: string;
    prodi?: string;
    noHp?: string;
    alamat?: string;
  }) {
    const hashed = await bcrypt.hash(data.password, 12);
    const mhsRole = await prisma.role.findUniqueOrThrow({
      where: { name: RoleName.mahasiswa },
    });

    return prisma.user.create({
      data: {
        ...data,
        password: hashed,
        status: "pending",
        roles: { create: { roleId: mhsRole.id } },
      },
      select: { id: true, email: true, name: true, status: true },
    });
  },
};
