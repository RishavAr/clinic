/** Safe display string for the configured inference URL (no query / secrets). */
export function formatInferenceEndpointDisplay(envUrl: string | undefined | null): string | null {
  const u = envUrl?.trim();
  if (!u) return null;
  try {
    const parsed = new URL(u);
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return null;
  }
}
