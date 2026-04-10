import { prisma } from "@/lib/prisma";
import type { CaseStatus, Prisma } from "@prisma/client";

export async function listCasesData(filters: { q?: string; status?: CaseStatus }) {
  const where: Prisma.CaseWhereInput = {};
  if (filters.q?.trim()) {
    where.patientRef = { contains: filters.q.trim(), mode: "insensitive" };
  }
  if (filters.status) {
    where.status = filters.status;
  }

  return prisma.case.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      images: { take: 1, orderBy: { uploadedAt: "desc" } },
      results: { take: 1, orderBy: { createdAt: "desc" } },
    },
  });
}

export async function getCaseDetailData(id: string) {
  return prisma.case.findUnique({
    where: { id },
    include: {
      images: { orderBy: { uploadedAt: "desc" } },
      results: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
}
