import { describe, it, expect } from "vitest";
import { safePostLoginPath } from "@/lib/auth/safe-post-login-path";

describe("safePostLoginPath", () => {
  const base = "http://localhost:3000";

  it("defaults to dashboard", () => {
    expect(safePostLoginPath(null, base)).toBe("/dashboard");
  });

  it("allows internal app paths", () => {
    expect(safePostLoginPath("/patients/new", base)).toBe("/patients/new");
    expect(safePostLoginPath("/patients/new?from=home", base)).toBe("/patients/new?from=home");
    expect(safePostLoginPath("/dashboard/legacy-cases", base)).toBe("/dashboard/legacy-cases");
  });

  it("rejects external URLs", () => {
    expect(safePostLoginPath("https://evil.com/phish", base)).toBe("/dashboard");
  });
});
