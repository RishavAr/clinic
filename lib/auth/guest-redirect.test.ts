import { describe, it, expect } from "vitest";
import { buildGuestRedirectToApp } from "@/lib/auth/guest-redirect";

describe("buildGuestRedirectToApp", () => {
  it("uses /login when signup is disabled", () => {
    const u = buildGuestRedirectToApp("http://localhost:3000/", "/patients/new", "", false);
    expect(u.pathname).toBe("/login");
    expect(u.searchParams.get("next")).toBe("/patients/new");
  });

  it("uses /signup when signup is enabled", () => {
    const u = buildGuestRedirectToApp("http://localhost:3000/", "/dashboard", "?q=a", true);
    expect(u.pathname).toBe("/signup");
    expect(u.searchParams.get("next")).toBe("/dashboard?q=a");
  });
});
