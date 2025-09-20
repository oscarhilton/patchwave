#!/usr/bin/env node

// Performance Test Runner
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Performance test configuration
const config = {
  baseUrl: process.env.BASE_URL || "http://localhost:3000",
  k6Path: process.env.K6_PATH || "k6",
  lighthousePath: process.env.LIGHTHOUSE_PATH || "lighthouse",
  outputDir: path.join(__dirname, "results"),
  reportDir: path.join(__dirname, "reports"),
};

// Available performance tests
const tests = {
  load: {
    file: "load-test.js",
    description: "Load testing for API endpoints",
    duration: "10m",
    vus: 20,
  },
  stress: {
    file: "stress-test.js",
    description: "Stress testing for high traffic scenarios",
    duration: "15m",
    vus: 50,
  },
  volume: {
    file: "volume-test.js",
    description: "Volume testing with large data sets",
    duration: "20m",
    vus: 15,
  },
  spike: {
    file: "spike-test.js",
    description: "Spike testing for traffic spikes",
    duration: "10m",
    vus: 100,
  },
  memory: {
    file: "memory-test.js",
    description: "Memory usage testing",
    duration: "10m",
    vus: 10,
  },
  api: {
    file: "api-test.js",
    description: "API response time testing",
    duration: "15m",
    vus: 20,
  },
  database: {
    file: "database-test.js",
    description: "Database performance testing",
    duration: "20m",
    vus: 15,
  },
  websocket: {
    file: "websocket-test.js",
    description: "WebSocket performance testing",
    duration: "15m",
    vus: 25,
  },
  "file-upload": {
    file: "file-upload-test.js",
    description: "File upload performance testing",
    duration: "20m",
    vus: 10,
  },
  lighthouse: {
    file: "lighthouse-test.js",
    description: "Frontend performance testing with Lighthouse",
    type: "lighthouse",
  },
  bundle: {
    file: "bundle-analysis.js",
    description: "Bundle size analysis",
    type: "bundle",
  },
};

// Colors for console output
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
};

// Utility functions
function log(message, color = "reset") {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logHeader(message) {
  log(`\n${"=".repeat(60)}`, "cyan");
  log(`  ${message}`, "bright");
  log(`${"=".repeat(60)}`, "cyan");
}

function logTest(testName, status, duration = null) {
  const statusColor =
    status === "PASS" ? "green" : status === "FAIL" ? "red" : "yellow";
  const durationText = duration ? ` (${duration}ms)` : "";
  log(`  ${testName}: ${status}${durationText}`, statusColor);
}

function createDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function runK6Test(testName, testConfig) {
  return new Promise((resolve, reject) => {
    const testFile = path.join(__dirname, testConfig.file);
    const outputFile = path.join(config.outputDir, `${testName}-results.json`);

    const args = [
      "run",
      "--out",
      `json=${outputFile}`,
      "--duration",
      testConfig.duration,
      "--vus",
      testConfig.vus.toString(),
      "--env",
      `BASE_URL=${config.baseUrl}`,
      testFile,
    ];

    log(`Running ${testName} test...`, "blue");
    log(`Command: ${config.k6Path} ${args.join(" ")}`, "dim");

    const startTime = Date.now();
    const process = spawn(config.k6Path, args, {
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    process.stdout.on("data", data => {
      stdout += data.toString();
    });

    process.stderr.on("data", data => {
      stderr += data.toString();
    });

    process.on("close", code => {
      const duration = Date.now() - startTime;

      if (code === 0) {
        logTest(testName, "PASS", duration);
        resolve({
          testName,
          status: "PASS",
          duration,
          output: stdout,
          resultsFile: outputFile,
        });
      } else {
        logTest(testName, "FAIL", duration);
        reject({
          testName,
          status: "FAIL",
          duration,
          error: stderr,
          output: stdout,
        });
      }
    });

    process.on("error", error => {
      const duration = Date.now() - startTime;
      logTest(testName, "ERROR", duration);
      reject({
        testName,
        status: "ERROR",
        duration,
        error: error.message,
      });
    });
  });
}

function runLighthouseTest(testName, testConfig) {
  return new Promise((resolve, reject) => {
    log(`Running ${testName} test...`, "blue");

    const startTime = Date.now();

    // Import and run lighthouse test
    import("./lighthouse-test.js")
      .then(module => {
        return module.runLighthouseTests();
      })
      .then(results => {
        const duration = Date.now() - startTime;
        logTest(testName, "PASS", duration);
        resolve({
          testName,
          status: "PASS",
          duration,
          results,
        });
      })
      .catch(error => {
        const duration = Date.now() - startTime;
        logTest(testName, "FAIL", duration);
        reject({
          testName,
          status: "FAIL",
          duration,
          error: error.message,
        });
      });
  });
}

function runBundleAnalysis(testName, testConfig) {
  return new Promise((resolve, reject) => {
    log(`Running ${testName} test...`, "blue");

    const startTime = Date.now();

    // Import and run bundle analysis
    import("./bundle-analysis.js")
      .then(module => {
        const buildPath = path.join(process.cwd(), ".next");
        const analysis = module.analyzeBundleSize(buildPath);
        const performance = module.analyzeBundlePerformance(analysis);
        const recommendations =
          module.generateOptimizationRecommendations(analysis);
        const report = module.generateBundleReport(
          analysis,
          performance,
          recommendations
        );

        const duration = Date.now() - startTime;
        logTest(testName, "PASS", duration);

        resolve({
          testName,
          status: "PASS",
          duration,
          results: report,
        });
      })
      .catch(error => {
        const duration = Date.now() - startTime;
        logTest(testName, "FAIL", duration);
        reject({
          testName,
          status: "FAIL",
          duration,
          error: error.message,
        });
      });
  });
}

async function runTest(testName, testConfig) {
  try {
    switch (testConfig.type) {
      case "lighthouse":
        return await runLighthouseTest(testName, testConfig);
      case "bundle":
        return await runBundleAnalysis(testName, testConfig);
      default:
        return await runK6Test(testName, testConfig);
    }
  } catch (error) {
    return error;
  }
}

function generateSummaryReport(results) {
  const summary = {
    timestamp: new Date().toISOString(),
    totalTests: results.length,
    passed: results.filter(r => r.status === "PASS").length,
    failed: results.filter(r => r.status === "FAIL").length,
    errors: results.filter(r => r.status === "ERROR").length,
    totalDuration: results.reduce((sum, r) => sum + (r.duration || 0), 0),
    tests: results,
  };

  const reportFile = path.join(
    config.reportDir,
    `performance-summary-${Date.now()}.json`
  );
  fs.writeFileSync(reportFile, JSON.stringify(summary, null, 2));

  return summary;
}

function displaySummary(summary) {
  logHeader("PERFORMANCE TEST SUMMARY");

  log(`Total Tests: ${summary.totalTests}`, "bright");
  log(`Passed: ${summary.passed}`, "green");
  log(`Failed: ${summary.failed}`, "red");
  log(`Errors: ${summary.errors}`, "yellow");
  log(`Total Duration: ${Math.round(summary.totalDuration / 1000)}s`, "blue");

  if (summary.failed > 0 || summary.errors > 0) {
    log("\nFailed Tests:", "red");
    summary.tests
      .filter(t => t.status === "FAIL" || t.status === "ERROR")
      .forEach(test => {
        log(`  - ${test.testName}: ${test.error || "Unknown error"}`, "red");
      });
  }

  log(`\nDetailed report saved to: ${config.reportDir}`, "dim");
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  const testNames = args.length > 0 ? args : Object.keys(tests);

  logHeader("PATCHWAVE PERFORMANCE TESTING SUITE");
  log(`Base URL: ${config.baseUrl}`, "dim");
  log(`Output Directory: ${config.outputDir}`, "dim");
  log(`Report Directory: ${config.reportDir}`, "dim");

  // Create output directories
  createDirectory(config.outputDir);
  createDirectory(config.reportDir);

  // Validate tests
  const invalidTests = testNames.filter(name => !tests[name]);
  if (invalidTests.length > 0) {
    log(`\nInvalid test names: ${invalidTests.join(", ")}`, "red");
    log("Available tests:", "yellow");
    Object.keys(tests).forEach(name => {
      log(`  - ${name}: ${tests[name].description}`, "dim");
    });
    process.exit(1);
  }

  log(`\nRunning ${testNames.length} performance tests...`, "bright");

  // Run tests
  const results = [];
  for (const testName of testNames) {
    const testConfig = tests[testName];
    const result = await runTest(testName, testConfig);
    results.push(result);
  }

  // Generate and display summary
  const summary = generateSummaryReport(results);
  displaySummary(summary);

  // Exit with appropriate code
  const exitCode = summary.failed > 0 || summary.errors > 0 ? 1 : 0;
  process.exit(exitCode);
}

// Handle command line execution
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    log(`\nFatal error: ${error.message}`, "red");
    process.exit(1);
  });
}

export { runTest, runK6Test, runLighthouseTest, runBundleAnalysis };
