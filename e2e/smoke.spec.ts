import { test, expect } from "@playwright/test";

test("health endpoint", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  expect(body.service).toBe("oralscreen-ai");
});

test("login and open dashboard", async ({ page }) => {
  const email = process.env.DEMO_ADMIN_EMAIL;
  const password = process.env.DEMO_ADMIN_PASSWORD;
  test.skip(!email || !password, "Set DEMO_ADMIN_EMAIL and DEMO_ADMIN_PASSWORD for this test");

  await page.goto("/login");
  await page.getByLabel("Email").fill(email!);
  await page.getByLabel("Password").fill(password!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole("heading", { name: "Patients" })).toBeVisible();
});

test("new case page loads when authenticated", async ({ page }) => {
  const email = process.env.DEMO_ADMIN_EMAIL;
  const password = process.env.DEMO_ADMIN_PASSWORD;
  test.skip(!email || !password, "Set DEMO_ADMIN_EMAIL and DEMO_ADMIN_PASSWORD for this test");

  await page.goto("/login");
  await page.getByLabel("Email").fill(email!);
  await page.getByLabel("Password").fill(password!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.goto("/cases/new");
  await expect(page.getByRole("heading", { name: "New scan case" })).toBeVisible();
});
