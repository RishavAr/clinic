/** Client/server safe: infer PNG/JPEG for patient uploads from `File` or file-like input. */
export function mimeFromPatientUploadFile(file: { type: string; name: string }): "image/png" | "image/jpeg" | null {
  if (file.type === "image/png") return "image/png";
  if (file.type === "image/jpeg") return "image/jpeg";
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  return null;
}
