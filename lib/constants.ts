export const SESSION_COOKIE_NAME = "oralscreen_session";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

export const NORMALIZED_MAX_DIMENSION = 1024;

export const INFERENCE_TIMEOUT_MS = 60_000;
