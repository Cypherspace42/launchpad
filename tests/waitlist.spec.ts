import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

// Remove test DB before each run so tests are isolated
test.beforeEach(() => {
  const dbPath = path.join(process.cwd(), "waitlist.db");
  if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);
});

test.describe("Homepage", () => {
  test("renders hero headline and form", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Ship faster");
    await expect(page.getByTestId("email-input")).toBeVisible();
    await expect(page.getByTestId("submit-button")).toBeVisible();
  });
});

test.describe("Waitlist form", () => {
  test("shows success message on valid submission", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("email-input").fill("test@example.com");
    await page.getByTestId("submit-button").click();
    await expect(page.getByTestId("success-message")).toBeVisible();
    await expect(page.getByTestId("success-message")).toContainText("list");
  });

  test("shows error for empty submission", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("submit-button").click();
    // noValidate bypasses browser validation; API returns 422
    await expect(page.getByTestId("error-message")).toBeVisible();
    await expect(page.getByTestId("error-message")).toContainText("required");
  });

  test("shows error for invalid email format", async ({ page }) => {
    await page.goto("/");
    // Bypass native validation by setting value directly
    await page.getByTestId("email-input").fill("not-an-email");
    await page.getByTestId("submit-button").click();
    await expect(page.getByTestId("error-message")).toBeVisible();
    await expect(page.getByTestId("error-message")).toContainText("valid email");
  });

  test("shows error for duplicate email", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("email-input").fill("dupe@example.com");
    await page.getByTestId("submit-button").click();
    await expect(page.getByTestId("success-message")).toBeVisible();

    // Reload and try same email again
    await page.reload();
    await page.getByTestId("email-input").fill("dupe@example.com");
    await page.getByTestId("submit-button").click();
    await expect(page.getByTestId("error-message")).toBeVisible();
    await expect(page.getByTestId("error-message")).toContainText("already");
  });
});

test.describe("Rate limiting", () => {
  // Each test uses its own IP so buckets are fully isolated from each other
  // and from the 127.0.0.1 bucket used by the rest of the suite.

  test("allows a single request below the limit", async ({ request }) => {
    const res = await request.post("/api/waitlist", {
      headers: { "x-forwarded-for": "10.0.0.1" },
      data: { email: "rate-ok@example.com" },
    });
    expect(res.status()).toBe(201);
  });

  test("returns 429 after exceeding the limit", async ({ request }) => {
    const FLOOD_IP = "10.0.0.2";
    // Exhaust the full bucket from a clean IP (limit = 15)
    for (let i = 0; i < 15; i++) {
      await request.post("/api/waitlist", {
        headers: { "x-forwarded-for": FLOOD_IP },
        data: { email: `rate-flood-${i}@example.com` },
      });
    }
    // 16th request must be rejected
    const res = await request.post("/api/waitlist", {
      headers: { "x-forwarded-for": FLOOD_IP },
      data: { email: "rate-flood-overflow@example.com" },
    });
    expect(res.status()).toBe(429);
    const body = await res.json();
    expect(body.error).toMatch(/too many requests/i);
  });
});

test.describe("POST /api/waitlist", () => {
  test("returns 201 for new valid email", async ({ request }) => {
    const res = await request.post("/api/waitlist", {
      data: { email: "api@example.com" },
    });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.message).toBeTruthy();
  });

  test("returns 422 for missing email", async ({ request }) => {
    const res = await request.post("/api/waitlist", { data: {} });
    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(body.error).toBeTruthy();
  });

  test("returns 422 for invalid email", async ({ request }) => {
    const res = await request.post("/api/waitlist", {
      data: { email: "bad-email" },
    });
    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(body.error).toMatch(/valid email/i);
  });

  test("returns 409 for duplicate email", async ({ request }) => {
    await request.post("/api/waitlist", { data: { email: "dup@example.com" } });
    const res = await request.post("/api/waitlist", {
      data: { email: "dup@example.com" },
    });
    expect(res.status()).toBe(409);
    const body = await res.json();
    expect(body.error).toMatch(/already/i);
  });
});
