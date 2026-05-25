import { prisma } from "../config/prisma";

type ActivityLogCreateInput = {
  userId: number;
  action: string;
  entityType?: string;
  entityId?: number;
  detail?: string;
  proposalId?: number;
};

type PaginationParams = {
  page: number;
  limit: number;
};

type FindAllActivityLogParams = PaginationParams & {
  userId?: number;
  action?: string;
};

const buildPagination = ({ page, limit }: PaginationParams) => ({
  skip: (page - 1) * limit,
  take: limit,
});

const proposalSummarySelect = {
  id: true,
  judul: true,
  jenis: true,
} as const;

const userSummarySelect = {
  id: true,
  name: true,
  email: true,
} as const;

const buildFindAllWhereClause = ({
  userId,
  action,
}: Pick<FindAllActivityLogParams, "userId" | "action">) => ({
  ...(userId !== undefined ? { userId } : {}),
  ...(action ? { action: { contains: action } } : {}),
});

export const activityLogService = {
  async log(data: ActivityLogCreateInput) {
    return prisma.activityLog.create({
      data,
    });
  },

  async findByUser(userId: number, params: PaginationParams) {
    const { page, limit } = params;
    const { skip, take } = buildPagination(params);
    const where = { userId };

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          proposal: {
            select: proposalSummarySelect,
          },
        },
      }),
      prisma.activityLog.count({ where }),
    ]);

    return {
      logs,
      total,
      page,
      limit,
    };
  },

  async findAll(params: FindAllActivityLogParams) {
    const { page, limit, userId, action } = params;
    const { skip, take } = buildPagination(params);
    const where = buildFindAllWhereClause({ userId, action });

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: userSummarySelect,
          },
          proposal: {
            select: proposalSummarySelect,
          },
        },
      }),
      prisma.activityLog.count({ where }),
    ]);

    return {
      logs,
      total,
      page,
      limit,
    };
  },
};
