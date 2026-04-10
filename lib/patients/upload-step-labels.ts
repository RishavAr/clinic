/** User-visible labels for upload pipeline steps (paired with server logs). */
export const UPLOAD_STEPS = {
  patient_creation: "Patient workspace",
  upload_token: "Upload authorization",
  blob_upload: "Blob storage upload",
  database_save: "Saving image record",
  validation: "File validation",
} as const;

export type UploadStepKey = keyof typeof UPLOAD_STEPS;

export function formatUploadStepMessage(step: string, fileName: string, detail: string): string {
  const label = step in UPLOAD_STEPS ? UPLOAD_STEPS[step as UploadStepKey] : step;
  return `${label} failed for “${fileName}”: ${detail}`;
}

export function formatPatientCreationError(detail: string): string {
  return `${UPLOAD_STEPS.patient_creation} failed: ${detail}`;
}

/**
 * Browsers often throw opaque messages (e.g. Safari "Load failed") when fetch cannot complete.
 * Map those to actionable copy for the patient create / workspace step.
 */
/** Append fix steps when @vercel/blob returns a known configuration error. */
export function enrichVercelBlobClientError(message: string): string {
  const m = message.trim();
  if (/store does not exist/i.test(m)) {
    return (
      `${m} Your BLOB_READ_WRITE_TOKEN is invalid, a placeholder, revoked, or tied to a deleted Blob store. ` +
      `Fix: Vercel dashboard → Storage → Blob → ensure a store exists → create a new Read-Write token → ` +
      `put it in .env as BLOB_READ_WRITE_TOKEN (local) or project env (deployed) → restart Next.js.`
    );
  }
  if (/not authorized|unauthorized|invalid token|forbidden/i.test(m)) {
    return `${m} Regenerate a Read-Write token in Vercel Blob settings, update BLOB_READ_WRITE_TOKEN, and restart the app.`;
  }
  return m;
}

export function describePatientWorkspaceNetworkFailure(detail: string): string {
  const d = detail.trim();
  if (
    /^load failed$/i.test(d) ||
    /^failed to fetch$/i.test(d) ||
    /^networkerror when attempting to fetch resource\.?$/i.test(d) ||
    /^network request failed$/i.test(d)
  ) {
    return (
      "Could not reach this app’s API (network error). Start or restart the Next.js dev server (`npm run dev`), " +
      "open the site at the exact URL shown in the terminal (e.g. http://localhost:3000 — if port 3000 was busy, use the port Next printed), " +
      "and try again. VPNs, strict firewalls, or opening the app via a different host than you used to sign in can also cause this."
    );
  }
  return d;
}
