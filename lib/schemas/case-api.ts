import { z } from "zod";
import { CaseStatus, SourceType } from "@prisma/client";

export const createCaseBodySchema = z.object({
  patientRef: z.string().trim().min(1).max(128),
  notes: z.string().trim().max(2000).optional(),
  sourceType: z.nativeEnum(SourceType),
  blobUrl: z.string().url(),
  originalMimeType: z.enum(["image/png", "image/jpeg"]),
});

export type CreateCaseBody = z.infer<typeof createCaseBodySchema>;

export const listCasesQuerySchema = z.object({
  q: z.string().optional(),
  status: z.nativeEnum(CaseStatus).optional(),
});
