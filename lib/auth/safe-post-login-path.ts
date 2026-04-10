/**
 * Only allow internal post-login redirects to app routes (no open redirects).
 */
export function safePostLoginPath(nextParam: string | null, baseUrl: string): string {
  if (!nextParam) return "/dashboard";
  try {
    const u = new URL(nextParam, baseUrl);
    if (u.origin !== new URL(baseUrl).origin) return "/dashboard";
    const p = u.pathname;
    if (!p.startsWith("/") || p.startsWith("//")) return "/dashboard";
    if (!p.startsWith("/dashboard") && !p.startsWith("/cases") && !p.startsWith("/patients")) {
      return "/dashboard";
    }
    return `${u.pathname}${u.search}`;
  } catch {
    return "/dashboard";
  }
}
