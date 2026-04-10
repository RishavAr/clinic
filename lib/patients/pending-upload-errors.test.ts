import { describe, it, expect } from "vitest";
import {
  parsePendingUploadErrorsForPatient,
  serializePendingUploadErrorsPayload,
} from "@/lib/patients/pending-upload-errors";

describe("pending upload errors payload", () => {
  it("round-trips for a patient id", () => {
    const items = [{ fileName: "a.png", step: "blob_upload", message: "timeout" }];
    const raw = serializePendingUploadErrorsPayload("rec-1", items);
    expect(parsePendingUploadErrorsForPatient(raw, "rec-1")).toEqual(items);
    expect(parsePendingUploadErrorsForPatient(raw, "other")).toBeNull();
  });

  it("returns null for invalid json", () => {
    expect(parsePendingUploadErrorsForPatient("not-json", "rec-1")).toBeNull();
  });
});
