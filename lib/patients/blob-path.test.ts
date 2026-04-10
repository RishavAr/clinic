import { describe, it, expect } from "vitest";
import {
  slugifyPatientIdForStorage,
  buildPatientImageBlobPath,
  extractBlobKeyFromUrl,
  blobUrlMatchesPatientPrefix,
} from "@/lib/patients/blob-path";

describe("blob-path", () => {
  it("slugifies patient id for storage", () => {
    expect(slugifyPatientIdForStorage("CLINIC/001")).toBe("CLINIC_001");
    expect(slugifyPatientIdForStorage("  abc  ")).toBe("abc");
  });

  it("builds path under patients/{slug}/", () => {
    const p = buildPatientImageBlobPath("DEMO-1", "mouth.png");
    expect(p.startsWith("patients/DEMO-1/")).toBe(true);
    expect(p).toMatch(/mouth\.png$/);
  });

  it("extracts blob key from URL", () => {
    expect(
      extractBlobKeyFromUrl("https://xyz.public.blob.vercel-storage.com/patients/a/b.png"),
    ).toBe("patients/a/b.png");
  });

  it("validates patient prefix", () => {
    const url = "https://x.public.blob.vercel-storage.com/patients/DEMO-1/1-abc-photo.png";
    expect(blobUrlMatchesPatientPrefix(url, "DEMO-1")).toBe(true);
    expect(blobUrlMatchesPatientPrefix(url, "OTHER")).toBe(false);
  });
});
