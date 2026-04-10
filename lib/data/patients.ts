import { prisma } from "@/lib/prisma";
import type { PatientFinalScreeningLabel, Prisma, ScanImagePredictionStatus } from "@prisma/client";

export async function listPatientsData(filters: {
  q?: string;
  predictionStatus?: ScanImagePredictionStatus;
  finalScreeningLabel?: PatientFinalScreeningLabel;
  sort?: "recent" | "oldest";
  createdAfter?: Date;
  createdBefore?: Date;
}) {
  const where: Prisma.PatientWhereInput = {};

  if (filters.q?.trim()) {
    where.OR = [
      { patientId: { contains: filters.q.trim(), mode: "insensitive" } },
      { displayName: { contains: filters.q.trim(), mode: "insensitive" } },
    ];
  }

  if (filters.createdAfter || filters.createdBefore) {
    where.createdAt = {};
    if (filters.createdAfter) where.createdAt.gte = filters.createdAfter;
    if (filters.createdBefore) where.createdAt.lte = filters.createdBefore;
  }

  if (filters.predictionStatus) {
    where.scanImages = { some: { predictionStatus: filters.predictionStatus } };
  }

  if (filters.finalScreeningLabel) {
    where.finalScreeningLabel = filters.finalScreeningLabel;
  }

  const orderDir = filters.sort === "oldest" ? "asc" : "desc";

  const patients = await prisma.patient.findMany({
    where,
    orderBy: { updatedAt: orderDir },
    take: 100,
    include: {
      _count: { select: { scanImages: true } },
      scanImages: {
        orderBy: { uploadedAt: "desc" },
        take: 1,
        include: {
          predictions: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      },
    },
  });

  return patients;
}

export async function getPatientDetailData(patientRecordId: string) {
  return prisma.patient.findUnique({
    where: { id: patientRecordId },
    include: {
      _count: { select: { scanImages: true } },
      scanCases: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { _count: { select: { images: true } } },
      },
      scanImages: {
        orderBy: { uploadedAt: "desc" },
        include: {
          predictions: { orderBy: { createdAt: "desc" } },
        },
      },
    },
  });
}
