import bcrypt from "bcryptjs";
import { RoleName, UserStatus } from "@prisma/client";
import { prisma } from "../config/prisma";

const userSelect = {
  id: true,
  email: true,
  name: true,
  fullName: true,
  status: true,
  nidn: true,
  nim: true,
  prodi: true,
  programStudi: true,
  institusi: true,
  kontak: true,
  noHp: true,
  alamat: true,
  tempatLahir: true,
  tanggalLahir: true,
  createdAt: true,
  roles: {
    select: {
      role: { select: { name: true } },
    },
  },
} as const;

export const userService = {
  async findAll(params: {
    page: number;
    limit: number;
    search?: string;
    role?: RoleName;
    status?: UserStatus;
  }) {
    const { page, limit, search, role, status } = params;
    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status }),
      ...(search && {
        OR: [
          { name: { contains: search } },
          { email: { contains: search } },
          { fullName: { contains: search } },
        ],
      }),
      ...(role && { roles: { some: { role: { name: role } } } }),
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: userSelect,
      }),
      prisma.user.count({ where }),
    ]);

    return { users, total, page, limit };
  },

  async findById(id: number) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: userSelect,
    });
    if (!user) throw new Error("User not found");
    return user;
  },

  async updateStatus(id: number, status: UserStatus) {
    return prisma.user.update({
      where: { id },
      data: { status },
      select: { id: true, name: true, email: true, status: true },
    });
  },

  async assignRoles(id: number, roles: RoleName[]) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new Error("User not found");

    const roleRecords = await prisma.role.findMany({
      where: { name: { in: roles } },
    });

    await prisma.userRole.deleteMany({ where: { userId: id } });
    await prisma.userRole.createMany({
      data: roleRecords.map((r) => ({ userId: id, roleId: r.id })),
    });

    return prisma.user.findUnique({
      where: { id },
      select: userSelect,
    });
  },

  async updateProfile(
    id: number,
    data: Partial<{
      name: string;
      fullName: string;
      alamat: string;
      kontak: string;
      noHp: string;
      institusi: string;
      programStudi: string;
      prodi: string;
      tempatLahir: string;
      tanggalLahir: string;
    }>,
  ) {
    return prisma.user.update({
      where: { id },
      data: {
        ...data,
        tanggalLahir: data.tanggalLahir
          ? new Date(data.tanggalLahir)
          : undefined,
      },
      select: userSelect,
    });
  },

  async changePassword(id: number, oldPassword: string, newPassword: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new Error("User not found");

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) throw new Error("Old password is incorrect");

    const hashed = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id }, data: { password: hashed } });
  },

  async deleteUser(id: number) {
    await prisma.user.findUniqueOrThrow({ where: { id } });
    await prisma.user.delete({ where: { id } });
  },
};
