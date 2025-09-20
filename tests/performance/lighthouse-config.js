// Lighthouse Performance Testing Configuration
import lighthouse from "lighthouse";
import chromeLauncher from "chrome-launcher";

// Lighthouse configuration for performance testing
export const lighthouseConfig = {
  extends: "lighthouse:default",
  settings: {
    // Performance settings
    throttling: {
      rttMs: 150,
      throughputKbps: 1638.4,
      cpuSlowdownMultiplier: 4,
      requestLatencyMs: 150,
      downloadThroughputKbps: 1474.5600000000002,
      uploadThroughputKbps: 675,
    },

    // Form factor
    formFactor: "desktop",

    // Screen emulation
    screenEmulation: {
      mobile: false,
      width: 1920,
      height: 1080,
      deviceScaleFactor: 1,
      disabled: false,
    },

    // Emulated user agent
    emulatedUserAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",

    // Disable some audits that might not be relevant
    skipAudits: ["uses-http2", "uses-long-cache-ttl"],

    // Only run performance audits
    onlyAudits: [
      "first-contentful-paint",
      "largest-contentful-paint",
      "first-meaningful-paint",
      "speed-index",
      "cumulative-layout-shift",
      "total-blocking-time",
      "max-potential-fid",
      "interactive",
      "render-blocking-resources",
      "unused-css-rules",
      "unused-javascript",
      "efficient-animated-content",
      "uses-responsive-images",
      "uses-optimized-images",
      "uses-webp-images",
      "uses-text-compression",
      "uses-rel-preconnect",
      "uses-rel-preload",
      "font-display",
    ],
  },
};

// Performance budgets
export const performanceBudgets = {
  // Core Web Vitals
  "first-contentful-paint": 1500, // 1.5 seconds
  "largest-contentful-paint": 2500, // 2.5 seconds
  "cumulative-layout-shift": 0.1, // 0.1 CLS score
  "total-blocking-time": 300, // 300ms

  // Additional performance metrics
  "first-meaningful-paint": 2000, // 2 seconds
  "speed-index": 3000, // 3 seconds
  interactive: 3500, // 3.5 seconds
  "max-potential-fid": 100, // 100ms

  // Resource optimization
  "unused-css-rules": 0.5, // 50% unused CSS
  "unused-javascript": 0.5, // 50% unused JavaScript
};

// Pages to test
export const testPages = [
  {
    url: "http://localhost:3000",
    name: "Home Page",
    description: "Main landing page",
  },
  {
    url: "http://localhost:3000/dashboard",
    name: "Dashboard",
    description: "User dashboard",
  },
  {
    url: "http://localhost:3000/editor",
    name: "Audio Editor",
    description: "Main audio editing interface",
  },
  {
    url: "http://localhost:3000/projects",
    name: "Projects",
    description: "Projects listing page",
  },
  {
    url: "http://localhost:3000/profile",
    name: "Profile",
    description: "User profile page",
  },
];

// Chrome launcher options
export const chromeOptions = {
  chromeFlags: [
    "--headless",
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--disable-web-security",
    "--disable-features=VizDisplayCompositor",
  ],
};

// Performance test runner
export async function runLighthouseTest(url, config = lighthouseConfig) {
  let chrome;
  let result;

  try {
    // Launch Chrome
    chrome = await chromeLauncher.launch(chromeOptions);

    // Run Lighthouse
    result = await lighthouse(url, {
      port: chrome.port,
      ...config,
    });

    return {
      success: true,
      url,
      score: result.lhr.categories.performance.score,
      metrics: extractPerformanceMetrics(result.lhr),
      audits: extractAuditResults(result.lhr),
    };
  } catch (error) {
    return {
      success: false,
      url,
      error: error.message,
    };
  } finally {
    if (chrome) {
      await chrome.kill();
    }
  }
}

// Extract performance metrics from Lighthouse results
function extractPerformanceMetrics(lhr) {
  const audits = lhr.audits;

  return {
    // Core Web Vitals
    firstContentfulPaint: audits["first-contentful-paint"]?.numericValue,
    largestContentfulPaint: audits["largest-contentful-paint"]?.numericValue,
    cumulativeLayoutShift: audits["cumulative-layout-shift"]?.numericValue,
    totalBlockingTime: audits["total-blocking-time"]?.numericValue,

    // Additional metrics
    firstMeaningfulPaint: audits["first-meaningful-paint"]?.numericValue,
    speedIndex: audits["speed-index"]?.numericValue,
    interactive: audits["interactive"]?.numericValue,
    maxPotentialFid: audits["max-potential-fid"]?.numericValue,

    // Performance score
    performanceScore: lhr.categories.performance.score,
  };
}

// Extract audit results
function extractAuditResults(lhr) {
  const audits = lhr.audits;
  const results = {};

  // Extract key audit results
  const auditKeys = [
    "render-blocking-resources",
    "unused-css-rules",
    "unused-javascript",
    "efficient-animated-content",
    "uses-responsive-images",
    "uses-optimized-images",
    "uses-webp-images",
    "uses-text-compression",
    "uses-rel-preconnect",
    "uses-rel-preload",
    "font-display",
  ];

  auditKeys.forEach(key => {
    if (audits[key]) {
      results[key] = {
        score: audits[key].score,
        numericValue: audits[key].numericValue,
        displayValue: audits[key].displayValue,
        details: audits[key].details,
      };
    }
  });

  return results;
}

// Check if performance meets budgets
export function checkPerformanceBudgets(metrics, budgets = performanceBudgets) {
  const violations = [];

  Object.keys(budgets).forEach(metric => {
    const actual = metrics[metric];
    const budget = budgets[metric];

    if (actual !== undefined && actual > budget) {
      violations.push({
        metric,
        actual,
        budget,
        violation: actual - budget,
      });
    }
  });

  return {
    passed: violations.length === 0,
    violations,
  };
}

// Generate performance report
export function generatePerformanceReport(results) {
  const report = {
    timestamp: new Date().toISOString(),
    summary: {
      totalTests: results.length,
      passed: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      averageScore: 0,
    },
    pages: [],
    budgetViolations: [],
  };

  let totalScore = 0;
  let scoreCount = 0;

  results.forEach(result => {
    if (result.success) {
      const budgetCheck = checkPerformanceBudgets(result.metrics);

      report.pages.push({
        name: result.name,
        url: result.url,
        score: result.score,
        metrics: result.metrics,
        audits: result.audits,
        budgetViolations: budgetCheck.violations,
      });

      if (result.score !== null) {
        totalScore += result.score;
        scoreCount++;
      }

      if (budgetCheck.violations.length > 0) {
        report.budgetViolations.push({
          page: result.name,
          url: result.url,
          violations: budgetCheck.violations,
        });
      }
    } else {
      report.pages.push({
        name: result.name,
        url: result.url,
        error: result.error,
      });
    }
  });

  report.summary.averageScore = scoreCount > 0 ? totalScore / scoreCount : 0;

  return report;
}

// Export for use in other test files
export default {
  lighthouseConfig,
  performanceBudgets,
  testPages,
  chromeOptions,
  runLighthouseTest,
  checkPerformanceBudgets,
  generatePerformanceReport,
};
