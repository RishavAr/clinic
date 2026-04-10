import sharp from "sharp";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  type AllowedImageMimeType,
  NORMALIZED_MAX_DIMENSION,
} from "@/lib/constants";

export function isAllowedImageMimeType(mime: string): mime is AllowedImageMimeType {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime);
}

export type NormalizedImageResult = {
  buffer: Buffer;
  width: number;
  height: number;
  originalFormat: string;
  normalizedFormat: "jpeg";
  originalMimeType: string;
  normalizedMimeType: "image/jpeg";
};

/**
 * Validates declared MIME type for uploads (client-reported).
 */
export function validateDeclaredImageMimeType(mime: string): void {
  if (!isAllowedImageMimeType(mime)) {
    throw new ImageValidationError(`Unsupported image type: ${mime}`);
  }
}

export class ImageValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageValidationError";
  }
}

export class ImageProcessingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageProcessingError";
  }
}

function mimeFromSharpFormat(format: string | undefined): string {
  switch (format) {
    case "png":
      return "image/png";
    case "jpeg":
    case "jpg":
      return "image/jpeg";
    default:
      return "application/octet-stream";
  }
}

/**
 * Fetches bytes from a URL (caller must enforce hostname policy).
 */
export async function fetchImageBuffer(url: string): Promise<{ buffer: Buffer; contentType: string | null }> {
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) {
    throw new ImageProcessingError("Failed to download image");
  }
  const contentType = res.headers.get("content-type")?.split(";")[0]?.trim() ?? null;
  const buf = Buffer.from(await res.arrayBuffer());
  return { buffer: buf, contentType };
}

/**
 * Normalizes an oral image for model inference: EXIF orientation, RGB, no alpha, max dimension 1024, JPEG output.
 */
export async function normalizeImageForInference(
  input: Buffer,
  options?: { declaredMimeType?: string },
): Promise<NormalizedImageResult> {
  const base = sharp(input, { failOn: "truncated" });
  const meta = await base.metadata();
  const format = meta.format;
  if (!format || !["png", "jpeg", "jpg"].includes(format)) {
    throw new ImageValidationError("Image must be PNG or JPEG");
  }

  let pipeline = sharp(input, { failOn: "truncated" }).rotate();

  const originalMime = mimeFromSharpFormat(format);
  if (options?.declaredMimeType && isAllowedImageMimeType(options.declaredMimeType)) {
    if (
      (options.declaredMimeType === "image/png" && format !== "png") ||
      (options.declaredMimeType === "image/jpeg" && format !== "jpeg")
    ) {
      throw new ImageValidationError("File content does not match declared type");
    }
  }

  if (meta.hasAlpha || format === "png") {
    pipeline = pipeline.flatten({ background: { r: 255, g: 255, b: 255 } });
  }

  pipeline = pipeline.resize({
    width: NORMALIZED_MAX_DIMENSION,
    height: NORMALIZED_MAX_DIMENSION,
    fit: "inside",
    withoutEnlargement: true,
  });

  const { data, info } = await pipeline.jpeg({ quality: 92, mozjpeg: true }).toBuffer({
    resolveWithObject: true,
  });

  return {
    buffer: data,
    width: info.width,
    height: info.height,
    originalFormat: format,
    normalizedFormat: "jpeg",
    originalMimeType: originalMime,
    normalizedMimeType: "image/jpeg",
  };
}
