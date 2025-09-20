import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Mock authenticated user
    await page.addInitScript(() => {
      window.localStorage.setItem('auth-token', 'mock-token');
    });
  });

  test('should not have accessibility violations on home page', async ({ page }) => {
    await page.goto('/');
    
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should not have accessibility violations on sign in page', async ({ page }) => {
    await page.goto('/auth/signin');
    
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should not have accessibility violations on sign up page', async ({ page }) => {
    await page.goto('/auth/signup');
    
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should not have accessibility violations on dashboard', async ({ page }) => {
    await page.goto('/dashboard');
    
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should not have accessibility violations on audio editor', async ({ page }) => {
    await page.goto('/editor');
    
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have proper keyboard navigation on forms', async ({ page }) => {
    await page.goto('/auth/signin');
    
    // Test tab navigation
    await page.keyboard.press('Tab');
    await expect(page.locator('input[name="email"]')).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(page.locator('input[name="password"]')).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(page.locator('button[type="submit"]')).toBeFocused();
  });

  test('should have proper ARIA labels on form inputs', async ({ page }) => {
    await page.goto('/auth/signin');
    
    // Check email input
    const emailInput = page.locator('input[name="email"]');
    await expect(emailInput).toHaveAttribute('aria-label');
    await expect(emailInput).toHaveAttribute('type', 'email');
    
    // Check password input
    const passwordInput = page.locator('input[name="password"]');
    await expect(passwordInput).toHaveAttribute('aria-label');
    await expect(passwordInput).toHaveAttribute('type', 'password');
  });

  test('should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Check for h1
    await expect(page.locator('h1')).toBeVisible();
    
    // Check for proper heading structure
    const headings = await page.locator('h1, h2, h3, h4, h5, h6').all();
    expect(headings.length).toBeGreaterThan(0);
  });

  test('should have proper color contrast', async ({ page }) => {
    await page.goto('/dashboard');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['color-contrast'])
      .analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have proper focus management', async ({ page }) => {
    await page.goto('/editor');
    
    // Test focus on interactive elements
    await page.click('[data-testid="oscillator-node"]');
    await expect(page.locator('[data-testid="oscillator-node"]')).toBeFocused();
    
    // Test focus on canvas
    await page.click('[data-testid="flow-canvas"]');
    await expect(page.locator('[data-testid="flow-canvas"]')).toBeFocused();
  });

  test('should have proper screen reader support', async ({ page }) => {
    await page.goto('/editor');
    
    // Check for screen reader text
    await expect(page.locator('[aria-label="Audio Editor Canvas"]')).toBeVisible();
    await expect(page.locator('[aria-label="Node Library"]')).toBeVisible();
    
    // Check for role attributes
    await expect(page.locator('[role="button"]')).toBeVisible();
    await expect(page.locator('[role="main"]')).toBeVisible();
  });

  test('should work with keyboard only navigation', async ({ page }) => {
    await page.goto('/editor');
    
    // Navigate using only keyboard
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Should be able to access all interactive elements
    const interactiveElements = page.locator('button, input, select, [tabindex]:not([tabindex="-1"])');
    const count = await interactiveElements.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should have proper alt text for images', async ({ page }) => {
    await page.goto('/dashboard');
    
    const images = page.locator('img');
    const imageCount = await images.count();
    
    for (let i = 0; i < imageCount; i++) {
      const img = images.nth(i);
      const altText = await img.getAttribute('alt');
      expect(altText).toBeTruthy();
    }
  });

  test('should have proper form validation messages', async ({ page }) => {
    await page.goto('/auth/signup');
    
    // Submit form without filling required fields
    await page.click('button[type="submit"]');
    
    // Check for validation messages
    await expect(page.locator('[role="alert"]')).toBeVisible();
    await expect(page.locator('text=Please fill in all required fields')).toBeVisible();
  });

  test('should have proper loading states', async ({ page }) => {
    await page.goto('/editor');
    
    // Check for loading indicators
    const loadingElements = page.locator('[aria-live="polite"], [aria-live="assertive"]');
    const count = await loadingElements.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should have proper error handling', async ({ page }) => {
    await page.goto('/auth/signin');
    
    // Submit form with invalid credentials
    await page.fill('input[name="email"]', 'invalid@example.com');
    await page.fill('input[name="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');
    
    // Check for error message
    await expect(page.locator('[role="alert"]')).toBeVisible();
    await expect(page.locator('text=Invalid credentials')).toBeVisible();
  });

  test('should have proper mobile accessibility', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['mobile'])
      .analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have proper high contrast mode support', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Simulate high contrast mode
    await page.addStyleTag({
      content: `
        * {
          background: white !important;
          color: black !important;
          border-color: black !important;
        }
      `,
    });
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['color-contrast'])
      .analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });
});
