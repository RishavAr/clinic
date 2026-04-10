"use client";

import {
  PENDING_UPLOAD_ERRORS_KEY,
  parsePendingUploadErrorsForPatient,
  serializePendingUploadErrorsPayload,
  type PendingUploadErrorItem,
} from "@/lib/patients/pending-upload-errors";

export function stashPendingUploadErrors(patientRecordId: string, items: PendingUploadErrorItem[]) {
  if (typeof window === "undefined" || items.length === 0) return;
  try {
    sessionStorage.setItem(
      PENDING_UPLOAD_ERRORS_KEY,
      serializePendingUploadErrorsPayload(patientRecordId, items),
    );
  } catch {
    /* storage quota / private mode */
  }
}

/** Read and clear pending errors for this patient workspace (e.g. after redirect from /patients/new). */
export function takePendingUploadErrorsForPatient(patientRecordId: string): PendingUploadErrorItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(PENDING_UPLOAD_ERRORS_KEY);
    const items = parsePendingUploadErrorsForPatient(raw, patientRecordId);
    if (items?.length) sessionStorage.removeItem(PENDING_UPLOAD_ERRORS_KEY);
    return items ?? [];
  } catch {
    return [];
  }
}
