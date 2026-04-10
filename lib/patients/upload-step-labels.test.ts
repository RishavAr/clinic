import { describe, it, expect } from "vitest";
import {
  describePatientWorkspaceNetworkFailure,
  enrichVercelBlobClientError,
  formatPatientCreationError,
  formatUploadStepMessage,
  UPLOAD_STEPS,
} from "@/lib/patients/upload-step-labels";

describe("upload step labels", () => {
  it("includes file name and human step", () => {
    const s = formatUploadStepMessage("blob_upload", "x.jpg", "network reset");
    expect(s).toContain("x.jpg");
    expect(s).toContain(UPLOAD_STEPS.blob_upload);
    expect(s).toContain("network reset");
  });

  it("formats patient creation errors", () => {
    expect(formatPatientCreationError("db down")).toContain(UPLOAD_STEPS.patient_creation);
    expect(formatPatientCreationError("db down")).toContain("db down");
  });

  it("expands opaque browser fetch errors", () => {
    expect(describePatientWorkspaceNetworkFailure("Load failed")).toContain("npm run dev");
    expect(describePatientWorkspaceNetworkFailure("Failed to fetch")).toContain("localhost");
    expect(describePatientWorkspaceNetworkFailure("something else")).toBe("something else");
  });

  it("enriches Vercel Blob store errors", () => {
    const out = enrichVercelBlobClientError("Vercel Blob: This store does not exist.");
    expect(out).toContain("BLOB_READ_WRITE_TOKEN");
    expect(out).toContain("Vercel dashboard");
  });
});
