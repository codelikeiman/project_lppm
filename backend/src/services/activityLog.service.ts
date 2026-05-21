import { prisma } from "../config/prisma";

export const activityLogService = {
  async log(data: {
    userId: number;
    action: string;
    entityType?: string;
    entityId?: number;
    detail?: string;
    proposalId?: number;
  }) {
    return prisma.activityLog.create({ data });
  },

  async findByUser(userId: number, params: { page: number; limit: number }) {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          proposal: { select: { id: true, judul: true, jenis: true } },
        },
      }),
      prisma.activityLog.count({ where: { userId } }),
    ]);

    return { logs, total, page, limit };
  },

  async findAll(params: { page: number; limit: number; userId?: number; action?: string }) {
    const { page, limit, userId, action } = params;
    const skip = (page - 1) * limit;

    const where = {
      ...(userId && { userId }),
      ...(action && { action: { contains: action } }),
    };

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { id: true, name: true, email: true } },
          proposal: { select: { id: true, judul: true, jenis: true } },
        },
      }),
      prisma.activityLog.count({ where }),
    ]);

    return { logs, total, page, limit };
  },
};
