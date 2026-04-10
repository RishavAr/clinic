/**
 * Middleware-friendly: do not import full `getServerEnv()` here (heavy validation).
 */
export function signupEnabledFromEnv(): boolean {
  const v = process.env.SIGNUP_ENABLED;
  return v === "true" || v === "1";
}

export function buildGuestRedirectToApp(
  requestUrl: string,
  pathname: string,
  search: string,
  signupEnabled: boolean,
): URL {
  const next = `${pathname}${search}`;
  const target = signupEnabled ? "/signup" : "/login";
  const u = new URL(target, requestUrl);
  u.searchParams.set("next", next);
  return u;
}
