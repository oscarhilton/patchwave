import { test, expect } from "@playwright/test";

test.describe("Audio Editor Flow", () => {
  test.beforeEach(async ({ page }) => {
    // Mock authenticated user
    await page.addInitScript(() => {
      window.localStorage.setItem("auth-token", "mock-token");
    });

    await page.goto("/dashboard");
  });

  test("should create a new audio project", async ({ page }) => {
    // Click create new project
    await page.click("text=New Project");
    await expect(page).toHaveURL("/editor");

    // Should see the flow editor
    await expect(page.locator('[data-testid="flow-editor"]')).toBeVisible();
    await expect(page.locator('[data-testid="node-library"]')).toBeVisible();
  });

  test("should add audio nodes to the canvas", async ({ page }) => {
    // Navigate to editor
    await page.goto("/editor");

    // Add oscillator node
    await page.dragAndDrop(
      '[data-testid="oscillator-node"]',
      '[data-testid="flow-canvas"]'
    );

    // Should see oscillator node on canvas
    await expect(
      page.locator('[data-testid="oscillator-node-instance"]')
    ).toBeVisible();

    // Add gain node
    await page.dragAndDrop(
      '[data-testid="gain-node"]',
      '[data-testid="flow-canvas"]'
    );

    // Should see gain node on canvas
    await expect(
      page.locator('[data-testid="gain-node-instance"]')
    ).toBeVisible();
  });

  test("should connect audio nodes", async ({ page }) => {
    // Navigate to editor
    await page.goto("/editor");

    // Add nodes
    await page.dragAndDrop(
      '[data-testid="oscillator-node"]',
      '[data-testid="flow-canvas"]'
    );
    await page.dragAndDrop(
      '[data-testid="gain-node"]',
      '[data-testid="flow-canvas"]'
    );

    // Connect nodes
    await page.hover('[data-testid="oscillator-output"]');
    await page.mouse.down();
    await page.hover('[data-testid="gain-input"]');
    await page.mouse.up();

    // Should see connection line
    await expect(
      page.locator('[data-testid="audio-connection"]')
    ).toBeVisible();
  });

  test("should update node parameters", async ({ page }) => {
    // Navigate to editor
    await page.goto("/editor");

    // Add oscillator node
    await page.dragAndDrop(
      '[data-testid="oscillator-node"]',
      '[data-testid="flow-canvas"]'
    );

    // Click on node to select it
    await page.click('[data-testid="oscillator-node-instance"]');

    // Update frequency parameter
    await page.fill('input[name="frequency"]', "880");
    await page.selectOption('select[name="type"]', "square");

    // Should see updated values
    await expect(page.locator('input[name="frequency"]')).toHaveValue("880");
    await expect(page.locator('select[name="type"]')).toHaveValue("square");
  });

  test("should play and stop audio", async ({ page }) => {
    // Navigate to editor
    await page.goto("/editor");

    // Add nodes and connect them
    await page.dragAndDrop(
      '[data-testid="oscillator-node"]',
      '[data-testid="flow-canvas"]'
    );
    await page.dragAndDrop(
      '[data-testid="gain-node"]',
      '[data-testid="flow-canvas"]'
    );
    await page.dragAndDrop(
      '[data-testid="output-node"]',
      '[data-testid="flow-canvas"]'
    );

    // Connect nodes
    await page.hover('[data-testid="oscillator-output"]');
    await page.mouse.down();
    await page.hover('[data-testid="gain-input"]');
    await page.mouse.up();

    await page.hover('[data-testid="gain-output"]');
    await page.mouse.down();
    await page.hover('[data-testid="output-input"]');
    await page.mouse.up();

    // Click play button
    await page.click('[data-testid="play-button"]');

    // Should see playing state
    await expect(page.locator('[data-testid="play-button"]')).toHaveText(
      "Stop"
    );
    await expect(page.locator('[data-testid="audio-status"]')).toHaveText(
      "Playing"
    );

    // Click stop button
    await page.click('[data-testid="stop-button"]');

    // Should see stopped state
    await expect(page.locator('[data-testid="play-button"]')).toHaveText(
      "Play"
    );
    await expect(page.locator('[data-testid="audio-status"]')).toHaveText(
      "Stopped"
    );
  });

  test("should show audio visualization", async ({ page }) => {
    // Navigate to editor
    await page.goto("/editor");

    // Add nodes and connect them
    await page.dragAndDrop(
      '[data-testid="oscillator-node"]',
      '[data-testid="flow-canvas"]'
    );
    await page.dragAndDrop(
      '[data-testid="output-node"]',
      '[data-testid="flow-canvas"]'
    );

    // Connect nodes
    await page.hover('[data-testid="oscillator-output"]');
    await page.mouse.down();
    await page.hover('[data-testid="output-input"]');
    await page.mouse.up();

    // Start playing
    await page.click('[data-testid="play-button"]');

    // Should see audio visualization
    await expect(
      page.locator('[data-testid="audio-visualization"]')
    ).toBeVisible();
    await expect(page.locator('[data-testid="waveform-canvas"]')).toBeVisible();
  });

  test("should save and load projects", async ({ page }) => {
    // Navigate to editor
    await page.goto("/editor");

    // Add some nodes
    await page.dragAndDrop(
      '[data-testid="oscillator-node"]',
      '[data-testid="flow-canvas"]'
    );
    await page.dragAndDrop(
      '[data-testid="gain-node"]',
      '[data-testid="flow-canvas"]'
    );

    // Save project
    await page.click('[data-testid="save-button"]');
    await page.fill('input[name="project-name"]', "Test Project");
    await page.click('button[type="submit"]');

    // Should see success message
    await expect(page.locator("text=Project saved successfully")).toBeVisible();

    // Navigate to projects list
    await page.click('[data-testid="projects-link"]');
    await expect(page).toHaveURL("/dashboard");

    // Should see saved project
    await expect(page.locator("text=Test Project")).toBeVisible();

    // Click on project to load it
    await page.click("text=Test Project");
    await expect(page).toHaveURL("/editor");

    // Should see loaded nodes
    await expect(
      page.locator('[data-testid="oscillator-node-instance"]')
    ).toBeVisible();
    await expect(
      page.locator('[data-testid="gain-node-instance"]')
    ).toBeVisible();
  });

  test("should handle errors gracefully", async ({ page }) => {
    // Navigate to editor
    await page.goto("/editor");

    // Try to connect incompatible nodes
    await page.dragAndDrop(
      '[data-testid="oscillator-node"]',
      '[data-testid="flow-canvas"]'
    );
    await page.dragAndDrop(
      '[data-testid="output-node"]',
      '[data-testid="flow-canvas"]'
    );

    // Try to connect output to oscillator (invalid connection)
    await page.hover('[data-testid="output-output"]');
    await page.mouse.down();
    await page.hover('[data-testid="oscillator-input"]');
    await page.mouse.up();

    // Should show error message
    await expect(page.locator("text=Invalid connection")).toBeVisible();
  });
});
