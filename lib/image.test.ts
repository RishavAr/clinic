import { describe, it, expect } from "vitest";
import sharp from "sharp";
import {
  isAllowedImageMimeType,
  validateDeclaredImageMimeType,
  normalizeImageForInference,
  ImageValidationError,
} from "@/lib/image";

describe("image validation", () => {
  it("allows png and jpeg mimes", () => {
    expect(isAllowedImageMimeType("image/png")).toBe(true);
    expect(isAllowedImageMimeType("image/jpeg")).toBe(true);
    expect(isAllowedImageMimeType("image/webp")).toBe(false);
  });

  it("throws on bad declared mime", () => {
    expect(() => validateDeclaredImageMimeType("image/gif")).toThrow(ImageValidationError);
  });
});

describe("normalizeImageForInference", () => {
  it("produces rgb jpeg under max dimension", async () => {
    const buf = await sharp({
      create: {
        width: 2000,
        height: 800,
        channels: 3,
        background: { r: 10, g: 120, b: 200 },
      },
    })
      .png()
      .toBuffer();

    const out = await normalizeImageForInference(buf, { declaredMimeType: "image/png" });
    expect(out.normalizedMimeType).toBe("image/jpeg");
    expect(out.width).toBeLessThanOrEqual(1024);
    expect(out.height).toBeLessThanOrEqual(1024);
    expect(out.buffer.length).toBeGreaterThan(100);
  });
});
