import { test, expect } from "@playwright/test";

test.describe("Authentication Flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should allow user to register", async ({ page }) => {
    // Navigate to sign up page
    await page.click("text=Sign Up");
    await expect(page).toHaveURL("/auth/signup");

    // Fill registration form
    await page.fill('input[name="name"]', "Test User");
    await page.fill('input[name="email"]', "test@example.com");
    await page.fill('input[name="password"]', "password123");
    await page.fill('input[name="confirmPassword"]', "password123");

    // Submit form
    await page.click('button[type="submit"]');

    // Should redirect to dashboard
    await expect(page).toHaveURL("/dashboard");
    await expect(page.locator("text=Welcome, Test User")).toBeVisible();
  });

  test("should allow user to sign in", async ({ page }) => {
    // Navigate to sign in page
    await page.click("text=Sign In");
    await expect(page).toHaveURL("/auth/signin");

    // Fill sign in form
    await page.fill('input[name="email"]', "test@example.com");
    await page.fill('input[name="password"]', "password123");

    // Submit form
    await page.click('button[type="submit"]');

    // Should redirect to dashboard
    await expect(page).toHaveURL("/dashboard");
    await expect(page.locator("text=Welcome back")).toBeVisible();
  });

  test("should show validation errors for invalid input", async ({ page }) => {
    // Navigate to sign up page
    await page.click("text=Sign Up");
    await expect(page).toHaveURL("/auth/signup");

    // Submit form with invalid data
    await page.fill('input[name="email"]', "invalid-email");
    await page.fill('input[name="password"]', "123");
    await page.click('button[type="submit"]');

    // Should show validation errors
    await expect(page.locator("text=Please enter a valid email")).toBeVisible();
    await expect(
      page.locator("text=Password must be at least 8 characters")
    ).toBeVisible();
  });

  test("should handle authentication errors", async ({ page }) => {
    // Navigate to sign in page
    await page.click("text=Sign In");
    await expect(page).toHaveURL("/auth/signin");

    // Fill form with invalid credentials
    await page.fill('input[name="email"]', "nonexistent@example.com");
    await page.fill('input[name="password"]', "wrongpassword");
    await page.click('button[type="submit"]');

    // Should show error message
    await expect(page.locator("text=Invalid credentials")).toBeVisible();
  });

  test("should allow user to sign out", async ({ page }) => {
    // First sign in
    await page.click("text=Sign In");
    await page.fill('input[name="email"]', "test@example.com");
    await page.fill('input[name="password"]', "password123");
    await page.click('button[type="submit"]');

    // Should be on dashboard
    await expect(page).toHaveURL("/dashboard");

    // Click sign out
    await page.click("text=Sign Out");

    // Should redirect to home page
    await expect(page).toHaveURL("/");
    await expect(page.locator("text=Sign In")).toBeVisible();
  });

  test("should redirect to dashboard when already authenticated", async ({
    page,
  }) => {
    // Mock authenticated state
    await page.addInitScript(() => {
      window.localStorage.setItem("auth-token", "mock-token");
    });

    // Navigate to home page
    await page.goto("/");

    // Should redirect to dashboard
    await expect(page).toHaveURL("/dashboard");
  });

  test("should protect authenticated routes", async ({ page }) => {
    // Try to access dashboard without authentication
    await page.goto("/dashboard");

    // Should redirect to sign in page
    await expect(page).toHaveURL("/auth/signin");
  });
});
