import { test, expect } from "@playwright/test";

test.describe("CodeVault Core Workflows", () => {
  test("loads Dashboard and navigates to CSS Compressor", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

    await page.getByRole("link", { name: "CSS Compressor" }).first().click();
    await expect(
      page.getByRole("heading", { name: /CSS Compressor/i })
    ).toBeVisible();

    await page.getByRole("button", { name: "Load Example" }).click();
    await page.getByRole("button", { name: "Compress CSS" }).click();

    await expect(page.getByText("Original Size")).toBeVisible();
    await expect(page.getByText("Processed Size")).toBeVisible();
  });

  test("creates a guest snippet and persists across reload", async ({ page }) => {
    await page.goto("/snippets/new");
    await page.getByLabel("Title *").fill("Playwright Test Snippet");
    await page.getByLabel("Description").fill("Verifies IndexedDB persistence");
    await page.locator(".cm-content").click();
    await page.keyboard.type("console.log('Hello CodeVault');");
    await page.getByRole("button", { name: "Create Snippet" }).click();

    await expect(
      page.getByRole("heading", { name: "Playwright Test Snippet" })
    ).toBeVisible();

    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Playwright Test Snippet" })
    ).toBeVisible();
  });
});
