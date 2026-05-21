import { Request, Response } from "express";
import { authService } from "../services/auth.service";
import { sendSuccess, sendError } from "../utils/response";
import { AuthRequest } from "../types";
import { prisma } from "../config/prisma";

export const authController = {
  async login(req: Request, res: Response) {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    return sendSuccess(res, "Login successful", result);
  },

  async refreshToken(req: Request, res: Response) {
    const { refreshToken } = req.body;
    if (!refreshToken) return sendError(res, "Refresh token required", 400);
    const result = await authService.refreshToken(refreshToken);
    return sendSuccess(res, "Token refreshed", result);
  },

  async logout(req: Request, res: Response) {
    const { refreshToken } = req.body;
    if (!refreshToken) return sendError(res, "Refresh token required", 400);
    await authService.logout(refreshToken);
    return sendSuccess(res, "Logged out successfully");
  },

  async logoutAll(req: AuthRequest, res: Response) {
    await authService.logoutAll(req.user!.userId);
    return sendSuccess(res, "Logged out from all devices");
  },

  async registerDosen(req: Request, res: Response) {
    const user = await authService.registerDosen(req.body);
    return sendSuccess(
      res,
      "Registration submitted, awaiting approval",
      user,
      201,
    );
  },

  async registerMahasiswa(req: Request, res: Response) {
    const user = await authService.registerMahasiswa(req.body);
    return sendSuccess(
      res,
      "Registration submitted, awaiting approval",
      user,
      201,
    );
  },

  async forgotPassword(req: Request, res: Response) {
    await authService.forgotPassword(req.body.email);
    // Selalu 200 — jangan bocorkan apakah email terdaftar
    return sendSuccess(
      res,
      "If your email is registered, you will receive a reset link",
    );
  },

  async resetPassword(req: Request, res: Response) {
    const { token, newPassword } = req.body;
    await authService.resetPassword(token, newPassword);
    return sendSuccess(res, "Password reset successfully");
  },

  async me(req: AuthRequest, res: Response) {
    const [user, tugasanCount] = await Promise.all([
      prisma.user.findUnique({
        where: { id: req.user!.userId },
        include: { roles: { include: { role: true } } },
      }),
      prisma.reviewerTugasan.count({ where: { reviewerId: req.user!.userId } }),
    ]);
    if (!user) return sendError(res, "User not found", 404);
    return sendSuccess(res, "Current user", {
      id: user.id,
      name: user.name,
      fullName: user.fullName,
      email: user.email,
      status: user.status,
      roles: user.roles.map((ur) => ur.role.name),
      hasTugasan: tugasanCount > 0,
    });
  },
};
