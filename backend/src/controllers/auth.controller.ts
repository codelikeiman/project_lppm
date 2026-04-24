import { Request, Response } from "express";
import { authService } from "../services/auth.service";
import { sendSuccess, sendError } from "../utils/response";
import { AuthRequest } from "../types";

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
    return sendSuccess(res, "Current user", req.user);
  },
};
