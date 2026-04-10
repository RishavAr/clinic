import { describe, it, expect } from "vitest";
import {
  createPatientBodySchema,
  registerPatientImageBodySchema,
  listPatientsQuerySchema,
} from "@/lib/schemas/patient-api";

describe("patient-api schemas", () => {
  it("accepts valid create patient body", () => {
    const r = createPatientBodySchema.safeParse({
      patientId: " P-1 ",
      displayName: "Alias",
      notes: "Note",
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.patientId).toBe("P-1");
    }
  });

  it("rejects empty patientId", () => {
    const r = createPatientBodySchema.safeParse({ patientId: "  " });
    expect(r.success).toBe(false);
  });

  it("accepts register image body", () => {
    const r = registerPatientImageBodySchema.safeParse({
      blobUrl: "https://a.public.blob.vercel-storage.com/x/y.jpg",
      originalMimeType: "image/jpeg",
    });
    expect(r.success).toBe(true);
  });

  it("parses list query", () => {
    const r = listPatientsQuerySchema.safeParse({
      q: "demo",
      predictionStatus: "COMPLETED",
      finalScreeningLabel: "REFER",
      sort: "recent",
      createdAfter: "2026-01-01",
    });
    expect(r.success).toBe(true);
  });
});
