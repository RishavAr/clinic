import { describe, it, expect } from "vitest";
import { mimeFromPatientUploadFile } from "@/lib/patients/upload-mime";

describe("mimeFromPatientUploadFile", () => {
  it("accepts png and jpeg by type or extension", () => {
    expect(mimeFromPatientUploadFile({ type: "image/png", name: "x" })).toBe("image/png");
    expect(mimeFromPatientUploadFile({ type: "image/jpeg", name: "x" })).toBe("image/jpeg");
    expect(mimeFromPatientUploadFile({ type: "", name: "a.JPEG" })).toBe("image/jpeg");
    expect(mimeFromPatientUploadFile({ type: "", name: "b.jpg" })).toBe("image/jpeg");
  });

  it("rejects other types", () => {
    expect(mimeFromPatientUploadFile({ type: "image/webp", name: "x.webp" })).toBeNull();
  });
});
