// Lighthouse Frontend Performance Testing
import {
  runLighthouseTest,
  testPages,
  generatePerformanceReport,
  checkPerformanceBudgets,
} from "./lighthouse-config.js";

// Run Lighthouse tests for all pages
export async function runLighthouseTests() {
  console.log("Starting Lighthouse performance tests...");

  const results = [];

  for (const page of testPages) {
    console.log(`Testing ${page.name} (${page.url})...`);

    try {
      const result = await runLighthouseTest(page.url);

      if (result.success) {
        const budgetCheck = checkPerformanceBudgets(result.metrics);

        results.push({
          ...result,
          name: page.name,
          description: page.description,
          budgetViolations: budgetCheck.violations,
          budgetPassed: budgetCheck.passed,
        });

        console.log(
          `✓ ${page.name} - Score: ${Math.round(result.score * 100)}/100`
        );

        if (budgetCheck.violations.length > 0) {
          console.log(`  Budget violations: ${budgetCheck.violations.length}`);
          budgetCheck.violations.forEach(violation => {
            console.log(
              `    - ${violation.metric}: ${violation.actual} > ${violation.budget}`
            );
          });
        }
      } else {
        console.log(`✗ ${page.name} - Error: ${result.error}`);
        results.push({
          ...result,
          name: page.name,
          description: page.description,
        });
      }
    } catch (error) {
      console.log(`✗ ${page.name} - Error: ${error.message}`);
      results.push({
        success: false,
        name: page.name,
        description: page.description,
        url: page.url,
        error: error.message,
      });
    }
  }

  // Generate comprehensive report
  const report = generatePerformanceReport(results);

  console.log("\nLighthouse Performance Test Summary:");
  console.log(`Total Pages: ${report.summary.totalTests}`);
  console.log(`Passed: ${report.summary.passed}`);
  console.log(`Failed: ${report.summary.failed}`);
  console.log(
    `Average Score: ${Math.round(report.summary.averageScore * 100)}/100`
  );

  if (report.budgetViolations.length > 0) {
    console.log(`\nBudget Violations: ${report.budgetViolations.length}`);
    report.budgetViolations.forEach(pageViolation => {
      console.log(`  ${pageViolation.page}:`);
      pageViolation.violations.forEach(violation => {
        console.log(
          `    - ${violation.metric}: ${violation.actual} > ${violation.budget}`
        );
      });
    });
  }

  return report;
}

// Test specific page
export async function testPage(url, name = "Custom Page") {
  console.log(`Testing ${name} (${url})...`);

  const result = await runLighthouseTest(url);

  if (result.success) {
    const budgetCheck = checkPerformanceBudgets(result.metrics);

    console.log(`✓ ${name} - Score: ${Math.round(result.score * 100)}/100`);

    if (budgetCheck.violations.length > 0) {
      console.log(`  Budget violations: ${budgetCheck.violations.length}`);
      budgetCheck.violations.forEach(violation => {
        console.log(
          `    - ${violation.metric}: ${violation.actual} > ${violation.budget}`
        );
      });
    }

    return {
      ...result,
      name,
      budgetViolations: budgetCheck.violations,
      budgetPassed: budgetCheck.passed,
    };
  } else {
    console.log(`✗ ${name} - Error: ${result.error}`);
    return {
      ...result,
      name,
    };
  }
}

// Test Core Web Vitals specifically
export async function testCoreWebVitals() {
  console.log("Testing Core Web Vitals...");

  const results = [];

  for (const page of testPages) {
    const result = await runLighthouseTest(page.url);

    if (result.success) {
      const metrics = result.metrics;
      const coreWebVitals = {
        firstContentfulPaint: metrics.firstContentfulPaint,
        largestContentfulPaint: metrics.largestContentfulPaint,
        cumulativeLayoutShift: metrics.cumulativeLayoutShift,
        totalBlockingTime: metrics.totalBlockingTime,
      };

      const budgetCheck = checkPerformanceBudgets(coreWebVitals);

      results.push({
        page: page.name,
        url: page.url,
        metrics: coreWebVitals,
        budgetViolations: budgetCheck.violations,
        budgetPassed: budgetCheck.passed,
      });

      console.log(
        `✓ ${page.name} - Core Web Vitals: ${budgetCheck.passed ? "PASS" : "FAIL"}`
      );

      if (!budgetCheck.passed) {
        budgetCheck.violations.forEach(violation => {
          console.log(
            `    - ${violation.metric}: ${violation.actual} > ${violation.budget}`
          );
        });
      }
    }
  }

  return results;
}

// Test mobile performance
export async function testMobilePerformance() {
  console.log("Testing mobile performance...");

  const mobileConfig = {
    extends: "lighthouse:default",
    settings: {
      formFactor: "mobile",
      throttling: {
        rttMs: 150,
        throughputKbps: 1638.4,
        cpuSlowdownMultiplier: 4,
      },
      screenEmulation: {
        mobile: true,
        width: 375,
        height: 667,
        deviceScaleFactor: 2,
      },
    },
  };

  const results = [];

  for (const page of testPages) {
    console.log(`Testing ${page.name} on mobile...`);

    const result = await runLighthouseTest(page.url, mobileConfig);

    if (result.success) {
      results.push({
        ...result,
        name: page.name,
        description: page.description,
        device: "mobile",
      });

      console.log(
        `✓ ${page.name} (Mobile) - Score: ${Math.round(result.score * 100)}/100`
      );
    } else {
      console.log(`✗ ${page.name} (Mobile) - Error: ${result.error}`);
    }
  }

  return results;
}

// Test accessibility performance
export async function testAccessibilityPerformance() {
  console.log("Testing accessibility performance...");

  const accessibilityConfig = {
    extends: "lighthouse:default",
    settings: {
      onlyAudits: [
        "color-contrast",
        "image-alt",
        "label",
        "link-name",
        "list",
        "listitem",
        "meta-description",
        "object-alt",
        "tabindex",
        "td-headers-attr",
        "th-has-data-cells",
        "valid-lang",
        "video-caption",
        "video-description",
        "aria-allowed-attr",
        "aria-required-attr",
        "aria-required-children",
        "aria-required-parent",
        "aria-roles",
        "aria-valid-attr-value",
        "aria-valid-attr",
        "button-name",
        "bypass",
        "document-title",
        "html-has-lang",
        "html-lang-valid",
        "image-alt",
        "input-image-alt",
        "label",
        "link-name",
        "list",
        "listitem",
        "meta-refresh",
        "object-alt",
        "tabindex",
        "td-headers-attr",
        "th-has-data-cells",
        "valid-lang",
        "video-caption",
        "video-description",
      ],
    },
  };

  const results = [];

  for (const page of testPages) {
    console.log(`Testing ${page.name} accessibility...`);

    const result = await runLighthouseTest(page.url, accessibilityConfig);

    if (result.success) {
      results.push({
        ...result,
        name: page.name,
        description: page.description,
        type: "accessibility",
      });

      console.log(
        `✓ ${page.name} (Accessibility) - Score: ${Math.round(result.score * 100)}/100`
      );
    } else {
      console.log(`✗ ${page.name} (Accessibility) - Error: ${result.error}`);
    }
  }

  return results;
}

// Test SEO performance
export async function testSEOPerformance() {
  console.log("Testing SEO performance...");

  const seoConfig = {
    extends: "lighthouse:default",
    settings: {
      onlyAudits: [
        "meta-description",
        "document-title",
        "link-text",
        "crawlable-anchors",
        "is-crawlable",
        "robots-txt",
        "hreflang",
        "canonical",
        "font-size",
        "tap-targets",
        "plugins",
        "deprecations",
        "modern-image-formats",
        "uses-responsive-images",
        "uses-optimized-images",
        "uses-webp-images",
        "uses-text-compression",
        "uses-rel-preconnect",
        "uses-rel-preload",
        "font-display",
        "unused-css-rules",
        "unused-javascript",
        "efficient-animated-content",
        "preload-lcp-image",
        "render-blocking-resources",
        "unminified-css",
        "unminified-javascript",
        "unused-css-rules",
        "unused-javascript",
        "legacy-javascript",
        "non-composited-animations",
        "unsized-images",
        "viewport",
        "image-alt",
        "label",
        "link-name",
        "list",
        "listitem",
        "object-alt",
        "tabindex",
        "td-headers-attr",
        "th-has-data-cells",
        "valid-lang",
        "video-caption",
        "video-description",
      ],
    },
  };

  const results = [];

  for (const page of testPages) {
    console.log(`Testing ${page.name} SEO...`);

    const result = await runLighthouseTest(page.url, seoConfig);

    if (result.success) {
      results.push({
        ...result,
        name: page.name,
        description: page.description,
        type: "seo",
      });

      console.log(
        `✓ ${page.name} (SEO) - Score: ${Math.round(result.score * 100)}/100`
      );
    } else {
      console.log(`✗ ${page.name} (SEO) - Error: ${result.error}`);
    }
  }

  return results;
}

// Run all Lighthouse tests
export async function runAllLighthouseTests() {
  console.log("Running all Lighthouse tests...");

  const results = {
    performance: await runLighthouseTests(),
    coreWebVitals: await testCoreWebVitals(),
    mobile: await testMobilePerformance(),
    accessibility: await testAccessibilityPerformance(),
    seo: await testSEOPerformance(),
  };

  return results;
}

// Export for use in other files
export default {
  runLighthouseTests,
  testPage,
  testCoreWebVitals,
  testMobilePerformance,
  testAccessibilityPerformance,
  testSEOPerformance,
  runAllLighthouseTests,
};
