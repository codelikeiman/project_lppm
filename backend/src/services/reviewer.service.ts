import { ProposalStatus } from "@prisma/client";
import { prisma } from "../config/prisma";
import { notificationService } from "./notification.service";
import { activityLogService } from "./activityLog.service";

export const reviewerService = {
  async tugaskan(
    proposalId: number,
    reviewerIds: number[],
    ketuaUserId: number,
  ) {
    const proposal = await prisma.proposal.findUniqueOrThrow({
      where: { id: proposalId },
    });

    if (
      proposal.status !== ProposalStatus.diajukan &&
      proposal.status !== ProposalStatus.review
    ) {
      throw new Error(
        "Proposal harus berstatus diajukan atau review untuk ditugaskan reviewer",
      );
    }

    // Upsert reviewer tugasan
    await prisma.reviewerTugasan.createMany({
      data: reviewerIds.map((reviewerId) => ({ proposalId, reviewerId })),
      skipDuplicates: true,
    });

    // Ubah status ke review
    await prisma.proposal.update({
      where: { id: proposalId },
      data: { status: ProposalStatus.review },
    });

    // Notifikasi ke tiap reviewer
    await Promise.all(
      reviewerIds.map((reviewerId) =>
        notificationService.create({
          userId: reviewerId,
          type: "reviewer_ditugaskan",
          judul: "Tugas Review Baru",
          pesan: `Anda ditugaskan untuk mereview proposal "${proposal.judul}"`,
          refId: proposalId,
          refType: "proposal",
        }),
      ),
    );

    await activityLogService.log({
      userId: ketuaUserId,
      action: "reviewer.tugaskan",
      entityType: "proposal",
      entityId: proposalId,
      proposalId,
      detail: `Reviewer ditugaskan ke proposal "${proposal.judul}"`,
    });

    return prisma.proposal.findUnique({
      where: { id: proposalId },
      select: {
        id: true,
        judul: true,
        status: true,
        reviewerTugasan: {
          select: {
            id: true,
            reviewer: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });
  },

  async hapusTugasan(
    proposalId: number,
    reviewerId: number,
    ketuaUserId: number,
  ) {
    await prisma.reviewerTugasan.deleteMany({
      where: { proposalId, reviewerId },
    });

    await activityLogService.log({
      userId: ketuaUserId,
      action: "reviewer.hapus_tugasan",
      entityType: "proposal",
      entityId: proposalId,
      proposalId,
    });
  },

  async submitReview(
    proposalId: number,
    reviewerId: number,
    data: {
      nilaiRelevansi?: string;
      nilaiMetodologi?: string;
      nilaiAnggaran?: string;
      nilaiLuaran?: string;
      catatan?: string;
      rekomendasi?: ProposalStatus;
    },
  ) {
    // Pastikan reviewer ditugaskan
    const tugasan = await prisma.reviewerTugasan.findUnique({
      where: { proposalId_reviewerId: { proposalId, reviewerId } },
    });
    if (!tugasan)
      throw new Error("Anda tidak ditugaskan untuk mereview proposal ini");

    const review = await prisma.proposalReview.upsert({
      where: { proposalId_reviewerId: { proposalId, reviewerId } },
      update: { ...data, isDone: false },
      create: { proposalId, reviewerId, ...data },
    });

    await activityLogService.log({
      userId: reviewerId,
      action: "review.submit",
      entityType: "proposal",
      entityId: proposalId,
      proposalId,
      detail: `Review disimpan untuk proposal #${proposalId}`,
    });

    return review;
  },

  async finalizeReview(proposalId: number, reviewerId: number) {
    const review = await prisma.proposalReview.findUniqueOrThrow({
      where: { proposalId_reviewerId: { proposalId, reviewerId } },
      include: { proposal: true },
    });

    const updated = await prisma.proposalReview.update({
      where: { id: review.id },
      data: { isDone: true },
    });

    // Notifikasi ke pengusul
    await notificationService.create({
      userId: review.proposal.pengusulId,
      type: "review_selesai",
      judul: "Review Selesai",
      pesan: `Proposal "${review.proposal.judul}" telah selesai direview`,
      refId: proposalId,
      refType: "proposal",
    });

    await activityLogService.log({
      userId: reviewerId,
      action: "review.finalize",
      entityType: "proposal",
      entityId: proposalId,
      proposalId,
    });

    return updated;
  },

  async getMyTugasan(
    reviewerId: number,
    params: { page: number; limit: number },
  ) {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [tugasan, total] = await Promise.all([
      prisma.reviewerTugasan.findMany({
        where: { reviewerId },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          proposal: {
            select: {
              id: true,
              judul: true,
              status: true,
              jenis: true,
              pengusul: { select: { id: true, name: true } },
            },
          },
        },
      }),
      prisma.reviewerTugasan.count({ where: { reviewerId } }),
    ]);

    // Attach review milik reviewer ini ke masing-masing tugasan
    const proposalIds = tugasan.map((t) => t.proposalId);
    const reviews = await prisma.proposalReview.findMany({
      where: { proposalId: { in: proposalIds }, reviewerId },
      select: {
        id: true,
        proposalId: true,
        nilaiRelevansi: true,
        nilaiMetodologi: true,
        nilaiAnggaran: true,
        nilaiLuaran: true,
        catatan: true,
        rekomendasi: true,
        isDone: true,
      },
    });

    const reviewMap = new Map(reviews.map((r) => [r.proposalId, r]));
    const tugasanWithReview = tugasan.map((t) => ({
      ...t,
      myReview: reviewMap.get(t.proposalId) ?? null,
    }));

    return { tugasan: tugasanWithReview, total, page, limit };
  },

  async getReviewsByProposal(proposalId: number) {
    return prisma.proposalReview.findMany({
      where: { proposalId },
      include: {
        reviewer: { select: { id: true, name: true, fullName: true } },
      },
    });
  },
};
