import { Response } from "express";
import { userService } from "../services/user.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";

export const userController = {
  async getAll(req: AuthRequest, res: Response) {
    const { page, limit, search, role, status } = req.query as any;
    const result = await userService.findAll({
      page,
      limit,
      search,
      role,
      status,
    });
    return sendSuccess(res, "Users fetched", result.users, 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  },

  async getById(req: AuthRequest, res: Response) {
    const user = await userService.findById(Number(req.params.id));
    return sendSuccess(res, "User fetched", user);
  },

  async updateStatus(req: AuthRequest, res: Response) {
    const user = await userService.updateStatus(
      Number(req.params.id),
      req.body.status,
    );
    return sendSuccess(res, "Status updated", user);
  },

  async assignRoles(req: AuthRequest, res: Response) {
    const user = await userService.assignRoles(
      Number(req.params.id),
      req.body.roles,
    );
    return sendSuccess(res, "Roles assigned", user);
  },

  async updateProfile(req: AuthRequest, res: Response) {
    const id = req.user!.userId;
    const user = await userService.updateProfile(id, req.body);
    return sendSuccess(res, "Profile updated", user);
  },

  async changePassword(req: AuthRequest, res: Response) {
    const { oldPassword, newPassword } = req.body;
    await userService.changePassword(
      req.user!.userId,
      oldPassword,
      newPassword,
    );
    return sendSuccess(res, "Password changed successfully");
  },

  async deleteUser(req: AuthRequest, res: Response) {
    await userService.deleteUser(Number(req.params.id));
    return sendSuccess(res, "User deleted");
  },
};
