import { prisma } from "@/lib/prisma";
import { computePatientScreeningOutcome } from "@/lib/patients/compute-patient-screening";

export async function recomputePatientScreening(patientRecordId: string): Promise<void> {
  const images = await prisma.scanImage.findMany({
    where: { patientId: patientRecordId },
    orderBy: { uploadedAt: "asc" },
    include: {
      predictions: { orderBy: { createdAt: "desc" } },
    },
  });

  const outcome = computePatientScreeningOutcome(images);

  await prisma.patient.update({
    where: { id: patientRecordId },
    data: {
      finalScreeningLabel: outcome.label,
      finalConfidence: outcome.finalConfidence,
      summaryExplanation: outcome.summaryExplanation,
      screeningStatsJson: outcome.stats as object,
    },
  });
}
