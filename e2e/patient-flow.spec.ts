import { test, expect } from "@playwright/test";

test("unauthenticated /patients/new redirects to login or signup with next", async ({ page }) => {
  await page.goto("/patients/new");
  await expect(page).toHaveURL(/\/(login|signup)\?next=/);
  const u = new URL(page.url());
  expect(u.searchParams.get("next")).toContain("/patients/new");
});

test("create workspace without images shows upload CTA on detail", async ({ page }) => {
  const email = process.env.DEMO_ADMIN_EMAIL;
  const password = process.env.DEMO_ADMIN_PASSWORD;
  test.skip(!email || !password, "Set DEMO_ADMIN_EMAIL and DEMO_ADMIN_PASSWORD for this test");

  await page.goto("/login");
  await page.getByLabel("Email").fill(email!);
  await page.getByLabel("Password").fill(password!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);

  await page.goto("/patients/new");
  const id = `EMPTY-${Date.now()}`;
  await page.getByLabel("Patient ID (required)").fill(id);
  await page.getByRole("button", { name: "Create patient workspace" }).click();
  await expect(page).toHaveURL(/\/patients\//);
  await expect(page.getByTestId("patient-empty-images")).toBeVisible();
  await expect(page.getByTestId("patient-upload-panel")).toBeVisible();
});

test("authenticated: new patient page and dashboard", async ({ page }) => {
  const email = process.env.DEMO_ADMIN_EMAIL;
  const password = process.env.DEMO_ADMIN_PASSWORD;
  test.skip(!email || !password, "Set DEMO_ADMIN_EMAIL and DEMO_ADMIN_PASSWORD for this test");

  await page.goto("/login");
  await page.getByLabel("Email").fill(email!);
  await page.getByLabel("Password").fill(password!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);

  await page.goto("/patients/new");
  await expect(page.getByRole("heading", { name: "New patient & uploads" })).toBeVisible();
  await expect(page.getByLabel("Patient ID (required)")).toBeVisible();
});
