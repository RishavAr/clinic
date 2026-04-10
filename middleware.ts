import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth/jwt-verify";
import { safePostLoginPath } from "@/lib/auth/safe-post-login-path";
import { buildGuestRedirectToApp, signupEnabledFromEnv } from "@/lib/auth/guest-redirect";
import { SESSION_COOKIE_NAME } from "@/lib/constants";

export async function middleware(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const { pathname } = request.nextUrl;
  const signupEnabled = signupEnabledFromEnv();

  if (pathname.startsWith("/signup")) {
    if (!signupEnabled) {
      const loginUrl = new URL("/login", request.url);
      const next = request.nextUrl.searchParams.get("next");
      if (next) loginUrl.searchParams.set("next", next);
      return NextResponse.redirect(loginUrl);
    }
    if (token) {
      const session = await verifySessionToken(token);
      if (session) {
        const nextParam = request.nextUrl.searchParams.get("next");
        const dest = safePostLoginPath(nextParam, request.url);
        return NextResponse.redirect(new URL(dest, request.url));
      }
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/login")) {
    if (token) {
      const session = await verifySessionToken(token);
      if (session) {
        const nextParam = request.nextUrl.searchParams.get("next");
        const dest = safePostLoginPath(nextParam, request.url);
        return NextResponse.redirect(new URL(dest, request.url));
      }
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/dashboard") || pathname.startsWith("/cases") || pathname.startsWith("/patients")) {
    if (!token) {
      return NextResponse.redirect(
        buildGuestRedirectToApp(request.url, pathname, request.nextUrl.search, signupEnabled),
      );
    }
    const session = await verifySessionToken(token);
    if (!session) {
      const res = NextResponse.redirect(
        buildGuestRedirectToApp(request.url, pathname, request.nextUrl.search, signupEnabled),
      );
      res.cookies.delete(SESSION_COOKIE_NAME);
      return res;
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/cases/:path*", "/patients", "/patients/:path*", "/login", "/signup"],
};
