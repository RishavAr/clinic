export type PendingUploadErrorItem = { fileName: string; step: string; message: string };

export const PENDING_UPLOAD_ERRORS_KEY = "oralscreen_pending_upload_errors";

export function serializePendingUploadErrorsPayload(
  patientRecordId: string,
  items: PendingUploadErrorItem[],
): string {
  return JSON.stringify({ patientRecordId, items, v: 1 });
}

/** Returns items for this patient or null if payload missing/invalid. */
export function parsePendingUploadErrorsForPatient(
  raw: string | null,
  patientRecordId: string,
): PendingUploadErrorItem[] | null {
  if (!raw) return null;
  try {
    const o = JSON.parse(raw) as { patientRecordId?: string; items?: PendingUploadErrorItem[] };
    if (o.patientRecordId !== patientRecordId || !Array.isArray(o.items)) return null;
    return o.items;
  } catch {
    return null;
  }
}
