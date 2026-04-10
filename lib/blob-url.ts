/**
 * Restrict server-side fetches to Vercel Blob hostnames to reduce SSRF risk.
 * Typical URL: https://<id>.public.blob.vercel-storage.com/<path>
 */
export function isAllowedBlobUrl(urlString: string): boolean {
  try {
    const u = new URL(urlString);
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    return host.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}
