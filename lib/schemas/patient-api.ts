import { z } from "zod";
import { CaseStatus, PatientFinalScreeningLabel, SourceType, ScanImagePredictionStatus } from "@prisma/client";

export const createPatientBodySchema = z.object({
  patientId: z.string().trim().min(1).max(128),
  displayName: z.string().trim().max(256).optional(),
  notes: z.string().trim().max(2000).optional(),
  sourceType: z.nativeEnum(SourceType).optional(),
});

export type CreatePatientBody = z.infer<typeof createPatientBodySchema>;

export const registerPatientImageBodySchema = z.object({
  blobUrl: z.string().url(),
  blobKey: z.string().min(1).max(512).optional(),
  originalMimeType: z.enum(["image/png", "image/jpeg"]),
});

export type RegisterPatientImageBody = z.infer<typeof registerPatientImageBodySchema>;

export const listPatientsQuerySchema = z.object({
  q: z.string().optional(),
  predictionStatus: z.nativeEnum(ScanImagePredictionStatus).optional(),
  finalScreeningLabel: z.nativeEnum(PatientFinalScreeningLabel).optional(),
  /** Sort by patient record activity. */
  sort: z.enum(["recent", "oldest"]).optional(),
  /** ISO date or datetime string (e.g. from a date input). */
  createdAfter: z.string().optional(),
  createdBefore: z.string().optional(),
});

export type ListPatientsQuery = z.infer<typeof listPatientsQuerySchema>;

export const analyzeAllBodySchema = z.object({}).optional();

export { CaseStatus, ScanImagePredictionStatus };
