import { CaseStatus, SourceType, type Patient, type ScanCase } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type PatientWithScanCases = Patient & { scanCases: ScanCase[] };

/**
 * Create a patient workspace or return the existing row by clinic `patientId`.
 * Ensures at least one `ScanCase` exists for image registration.
 */
export async function createOrGetPatientByClinicId(params: {
  patientId: string;
  displayName: string | null;
  notes: string | null;
  sourceType: SourceType;
}): Promise<{ patient: PatientWithScanCases; existing: boolean }> {
  const existing = await prisma.patient.findUnique({
    where: { patientId: params.patientId },
    include: { scanCases: { orderBy: { createdAt: "asc" } } },
  });

  if (existing) {
    if (existing.scanCases.length === 0) {
      await prisma.scanCase.create({
        data: {
          patientId: existing.id,
          sourceType: SourceType.MANUAL_UPLOAD,
          status: CaseStatus.UPLOADED,
        },
      });
      const patient = await prisma.patient.findUniqueOrThrow({
        where: { id: existing.id },
        include: { scanCases: { orderBy: { createdAt: "asc" } } },
      });
      return { patient, existing: true };
    }
    return { patient: existing, existing: true };
  }

  const patient = await prisma.patient.create({
    data: {
      patientId: params.patientId,
      displayName: params.displayName,
      notes: params.notes,
      scanCases: {
        create: {
          sourceType: params.sourceType,
          status: CaseStatus.UPLOADED,
        },
      },
    },
    include: { scanCases: { orderBy: { createdAt: "asc" } } },
  });

  return { patient, existing: false };
}
