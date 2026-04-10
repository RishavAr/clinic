import { describe, it, expect } from "vitest";
import { createCaseBodySchema } from "@/lib/schemas/case-api";
import { isAllowedBlobUrl } from "@/lib/blob-url";

describe("case create validation", () => {
  it("accepts valid body shape", () => {
    const parsed = createCaseBodySchema.safeParse({
      patientRef: "P-1",
      notes: "n",
      sourceType: "WAND_UPLOAD",
      blobUrl: "https://abc.public.blob.vercel-storage.com/x.png",
      originalMimeType: "image/png",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects invalid mime", () => {
    const parsed = createCaseBodySchema.safeParse({
      patientRef: "P-1",
      sourceType: "MANUAL_UPLOAD",
      blobUrl: "https://abc.public.blob.vercel-storage.com/x.png",
      originalMimeType: "image/webp",
    });
    expect(parsed.success).toBe(false);
  });
});

describe("blob url guard", () => {
  it("rejects non-vercel blob hosts (upload validation failure path)", () => {
    expect(isAllowedBlobUrl("https://evil.com/a.jpg")).toBe(false);
    expect(isAllowedBlobUrl("https://abc.public.blob.vercel-storage.com/k")).toBe(true);
  });
});
