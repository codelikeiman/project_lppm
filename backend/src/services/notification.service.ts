import { NotifType } from "@prisma/client";
import { prisma } from "../config/prisma";

export const notificationService = {
  async create(data: {
    userId: number;
    type: NotifType;
    judul: string;
    pesan: string;
    refId?: number;
    refType?: string;
  }) {
    return prisma.notification.create({ data });
  },

  async findByUser(userId: number, params: { page: number; limit: number; onlyUnread?: boolean }) {
    const { page, limit, onlyUnread } = params;
    const skip = (page - 1) * limit;

    const where = {
      userId,
      ...(onlyUnread && { isRead: false }),
    };

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({ where: { userId, isRead: false } }),
    ]);

    return { notifications, total, unreadCount, page, limit };
  },

  async markRead(id: number, userId: number) {
    return prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
  },

  async markAllRead(userId: number) {
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  },

  async delete(id: number, userId: number) {
    await prisma.notification.deleteMany({ where: { id, userId } });
  },
};
