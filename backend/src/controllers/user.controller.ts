import { Response } from "express";
import { userService } from "../services/user.service";
import { prisma } from "../config/prisma";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";

export const userController = {
  async getAll(req: AuthRequest, res: Response) {
    // validate(paginationSchema, "query") sudah coerce page & limit jadi number
    // tapi TypeScript tidak tahu itu, jadi kita coerce manual agar type-safe
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 15;
    const search = req.query.search as string | undefined;
    const role = req.query.role as string | undefined;
    const status = req.query.status as string | undefined;

    const result = await userService.findAll({
      page,
      limit,
      search,
      role: role as any,
      status: status as any,
    });

    return sendSuccess(res, "Users fetched", result.users, 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  },

  // ── Search untuk dropdown anggota (semua user authenticated) ──────────────
  // Hanya return field yang aman: id, name, email, programStudi, prodi, nim, nidn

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

  async search(req: AuthRequest, res: Response) {
    const {
      q,
      role,
      limit = "50",
    } = req.query as {
      q?: string;
      role?: string;
      limit?: string;
    };

    const users = await prisma.user.findMany({
      where: {
        status: "approved",
        // Hanya dosen dan mahasiswa yang bisa jadi anggota tim
        roles: {
          some: {
            role: {
              name: role
                ? (role as any)
                : { in: ["dosen", "mahasiswa"] as any },
            },
          },
        },
        ...(q && {
          OR: [
            // mode:"insensitive" tidak didukung MySQL — hapus, MySQL LIKE sudah case-insensitive by default
            { name: { contains: q } },
            { email: { contains: q } },
            { fullName: { contains: q } },
            { nidn: { contains: q } },
            { nim: { contains: q } },
          ],
        }),
      },
      take: Math.min(Number(limit), 200),
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        fullName: true,
        email: true,
        programStudi: true,
        prodi: true,
        nim: true,
        nidn: true,
        // Sertakan roles agar frontend bisa tampilkan badge Dosen/Mahasiswa
        roles: {
          select: {
            role: { select: { name: true } },
          },
        },
      },
    });

    return sendSuccess(res, "Users found", users);
  },
};
