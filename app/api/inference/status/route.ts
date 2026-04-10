import { requireApiAuth } from "@/lib/require-auth";
import { jsonOk } from "@/lib/api-response";
import { getInferenceRuntimeMode, inferenceModeLabel } from "@/lib/inference/runtime-mode";

/**
 * Safe for UI: does not expose API URL or secrets.
 */
export async function GET() {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const mode = getInferenceRuntimeMode();
  return jsonOk({
    mode,
    label: inferenceModeLabel(mode),
  });
}
