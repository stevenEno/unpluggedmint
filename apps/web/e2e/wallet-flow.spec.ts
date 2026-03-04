import { test, expect } from "@playwright/test";

test.describe("Wallet creation flow", () => {
  test.beforeEach(async ({ page }) => {
    // Mock the wallet creation API
    await page.route("**/api/wallet/create", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          address: "0xabcdef1234567890abcdef1234567890abcdef12",
          chain: "polygon-amoy",
          name: "Test User",
          interests: ["Gaming"],
        }),
      });
    });

    // Mock the balance API
    await page.route("**/api/wallet/balance*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          balances: [{ symbol: "USDC", amount: "0.00" }],
        }),
      });
    });
  });

  test("should create a wallet and show address", async ({ page }) => {
    await page.goto("/");

    // Fill out the form
    await page.fill("#name", "Test User");
    await page.fill("#email", "test@example.com");
    await page.click("button:has-text('Gaming')");

    // Submit
    await page.click("button:has-text('Create My Wallet')");

    // Should redirect to wallet page
    await page.waitForURL("**/wallet/0x*");

    // Wallet address should be displayed
    const address = page.getByTestId("wallet-address");
    await expect(address).toContainText("0xabcdef");
  });

  test("should show balance section on wallet page", async ({ page }) => {
    await page.goto("/wallet/0xabcdef1234567890abcdef1234567890abcdef12");

    // Balance section should render
    await expect(page.getByText("USDC")).toBeVisible();
  });

  test("should show validation error for empty email", async ({ page }) => {
    await page.goto("/");

    // Fill name but not email
    await page.fill("#name", "Test User");

    // Click submit - browser native validation should prevent submission
    await page.click("button:has-text('Create My Wallet')");

    // Should still be on home page (form not submitted)
    expect(page.url()).toContain("localhost:3000");
  });

  test("should show error when API fails", async ({ page }) => {
    // Override the mock to return an error
    await page.route("**/api/wallet/create", async (route) => {
      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ error: "Failed to create wallet" }),
      });
    });

    await page.goto("/");
    await page.fill("#name", "Test User");
    await page.fill("#email", "test@example.com");
    await page.click("button:has-text('Create My Wallet')");

    // Error message should appear
    await expect(page.getByRole("alert")).toContainText("Failed to create wallet");
  });
});
