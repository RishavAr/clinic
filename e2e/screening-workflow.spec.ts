import { test, expect } from "@playwright/test";

const PNG_1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);
const PNG_2 = Buffer.concat([PNG_1, Buffer.from([0, 1])]);

test("signup, patient, two images, analyze all, patient triage visible", async ({ page }) => {
  const signupOn = process.env.SIGNUP_ENABLED === "true" || process.env.SIGNUP_ENABLED === "1";
  test.skip(!signupOn, "Set SIGNUP_ENABLED=true for this test");
  test.skip(!process.env.BLOB_READ_WRITE_TOKEN, "Set BLOB_READ_WRITE_TOKEN for Blob uploads");

  const email = `pw-screening-${Date.now()}@example.com`;
  const password = "test-password-123";
  const patientId = `E2E-P-${Date.now()}`;

  await page.goto("/signup?next=/patients/new");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/patients\/new/);

  await page.getByLabel("Patient ID (required)").fill(patientId);
  await page.locator("#images").setInputFiles([
    { name: "a.png", mimeType: "image/png", buffer: PNG_1 },
    { name: "b.png", mimeType: "image/png", buffer: PNG_2 },
  ]);
  await page.getByRole("button", { name: "Create patient & upload" }).click();
  await expect(page).toHaveURL(/\/patients\/[^/]+$/);

  await page.getByRole("button", { name: "Analyze all" }).click();
  const triage = page.getByTestId("patient-final-triage");
  await expect(triage).toBeVisible({ timeout: 120_000 });
  await expect(triage).toContainText(/Elevated screening signal|Refer for review|Low screening signal on aggregate|Triage pending/i);
});
