/**
 * Logical "folder" prefixes for Vercel Blob — no OS directories.
 * Pattern: patients/{slug}/{timestamp}-{random}-{filename}
 */

const MAX_SLUG = 120;

export function slugifyPatientIdForStorage(patientId: string): string {
  const s = patientId.trim().replace(/[^a-zA-Z0-9._-]+/g, "_").replace(/_+/g, "_");
  const out = s.replace(/^_|_$/g, "");
  return (out || "patient").slice(0, MAX_SLUG);
}

export function buildPatientImageBlobPath(patientId: string, originalFileName: string): string {
  const slug = slugifyPatientIdForStorage(patientId);
  const safeName = originalFileName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
  const ts = Date.now();
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `patients/${slug}/${ts}-${rand}-${safeName || "image"}`;
}

export function extractBlobKeyFromUrl(urlString: string): string | null {
  try {
    const u = new URL(urlString);
    const path = u.pathname.replace(/^\/+/, "");
    return path || null;
  } catch {
    return null;
  }
}

export function blobUrlMatchesPatientPrefix(blobUrl: string, clinicPatientId: string): boolean {
  const key = extractBlobKeyFromUrl(blobUrl);
  if (!key) return false;
  const prefix = `patients/${slugifyPatientIdForStorage(clinicPatientId)}/`;
  return key.startsWith(prefix);
}
