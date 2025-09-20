// Bundle Analysis for Performance Testing
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Bundle analysis configuration
export const bundleAnalysisConfig = {
  // Bundle size limits (in bytes)
  sizeLimits: {
    total: 5 * 1024 * 1024, // 5MB total bundle
    javascript: 3 * 1024 * 1024, // 3MB JavaScript
    css: 500 * 1024, // 500KB CSS
    images: 1 * 1024 * 1024, // 1MB images
    fonts: 200 * 1024, // 200KB fonts
    other: 300 * 1024, // 300KB other assets
  },

  // Individual file size limits
  fileLimits: {
    javascript: 500 * 1024, // 500KB per JS file
    css: 100 * 1024, // 100KB per CSS file
    image: 200 * 1024, // 200KB per image
    font: 50 * 1024, // 50KB per font
  },

  // Performance budgets
  performanceBudgets: {
    // Loading performance
    firstContentfulPaint: 1500, // 1.5 seconds
    largestContentfulPaint: 2500, // 2.5 seconds
    totalBlockingTime: 300, // 300ms

    // Bundle performance
    bundleParseTime: 100, // 100ms
    bundleExecutionTime: 200, // 200ms
    bundleLoadTime: 500, // 500ms
  },
};

// Analyze bundle size
export function analyzeBundleSize(buildPath) {
  const analysis = {
    totalSize: 0,
    fileCount: 0,
    files: [],
    categories: {
      javascript: { size: 0, count: 0, files: [] },
      css: { size: 0, count: 0, files: [] },
      images: { size: 0, count: 0, files: [] },
      fonts: { size: 0, count: 0, files: [] },
      other: { size: 0, count: 0, files: [] },
    },
    violations: [],
  };

  try {
    const files = getAllFiles(buildPath);

    files.forEach(filePath => {
      const stats = fs.statSync(filePath);
      const size = stats.size;
      const relativePath = path.relative(buildPath, filePath);
      const extension = path.extname(filePath).toLowerCase();

      analysis.totalSize += size;
      analysis.fileCount++;

      const fileInfo = {
        path: relativePath,
        size: size,
        extension: extension,
        category: getFileCategory(extension),
      };

      analysis.files.push(fileInfo);

      // Categorize files
      const category = fileInfo.category;
      analysis.categories[category].size += size;
      analysis.categories[category].count++;
      analysis.categories[category].files.push(fileInfo);

      // Check for violations
      checkFileSizeViolations(fileInfo, analysis.violations);
    });

    // Check category size violations
    checkCategorySizeViolations(analysis);
  } catch (error) {
    console.error("Error analyzing bundle:", error);
    analysis.error = error.message;
  }

  return analysis;
}

// Get all files in a directory recursively
function getAllFiles(dirPath) {
  const files = [];

  try {
    const items = fs.readdirSync(dirPath);

    items.forEach(item => {
      const fullPath = path.join(dirPath, item);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory()) {
        // Skip node_modules and other build artifacts
        if (!["node_modules", ".next", ".git"].includes(item)) {
          files.push(...getAllFiles(fullPath));
        }
      } else {
        files.push(fullPath);
      }
    });
  } catch (error) {
    console.error(`Error reading directory ${dirPath}:`, error);
  }

  return files;
}

// Categorize files by extension
function getFileCategory(extension) {
  const categories = {
    ".js": "javascript",
    ".jsx": "javascript",
    ".ts": "javascript",
    ".tsx": "javascript",
    ".mjs": "javascript",
    ".cjs": "javascript",

    ".css": "css",
    ".scss": "css",
    ".sass": "css",
    ".less": "css",
    ".styl": "css",

    ".png": "images",
    ".jpg": "images",
    ".jpeg": "images",
    ".gif": "images",
    ".svg": "images",
    ".webp": "images",
    ".avif": "images",
    ".ico": "images",

    ".woff": "fonts",
    ".woff2": "fonts",
    ".ttf": "fonts",
    ".otf": "fonts",
    ".eot": "fonts",
  };

  return categories[extension] || "other";
}

// Check for file size violations
function checkFileSizeViolations(fileInfo, violations) {
  const limits = bundleAnalysisConfig.fileLimits;
  const category = fileInfo.category;

  if (limits[category] && fileInfo.size > limits[category]) {
    violations.push({
      type: "file_size_exceeded",
      file: fileInfo.path,
      size: fileInfo.size,
      limit: limits[category],
      violation: fileInfo.size - limits[category],
    });
  }
}

// Check for category size violations
function checkCategorySizeViolations(analysis) {
  const limits = bundleAnalysisConfig.sizeLimits;

  Object.keys(analysis.categories).forEach(category => {
    const categoryData = analysis.categories[category];
    const limit = limits[category];

    if (limit && categoryData.size > limit) {
      analysis.violations.push({
        type: "category_size_exceeded",
        category: category,
        size: categoryData.size,
        limit: limit,
        violation: categoryData.size - limit,
        fileCount: categoryData.count,
      });
    }
  });

  // Check total size
  if (analysis.totalSize > limits.total) {
    analysis.violations.push({
      type: "total_size_exceeded",
      size: analysis.totalSize,
      limit: limits.total,
      violation: analysis.totalSize - limits.total,
    });
  }
}

// Analyze bundle performance
export function analyzeBundlePerformance(bundleAnalysis) {
  const performance = {
    estimatedLoadTime: 0,
    estimatedParseTime: 0,
    estimatedExecutionTime: 0,
    performanceScore: 100,
    recommendations: [],
  };

  // Estimate load time based on bundle size
  const totalSizeMB = bundleAnalysis.totalSize / (1024 * 1024);
  performance.estimatedLoadTime = totalSizeMB * 1000; // Rough estimate: 1MB = 1 second

  // Estimate parse time based on JavaScript size
  const jsSizeMB = bundleAnalysis.categories.javascript.size / (1024 * 1024);
  performance.estimatedParseTime = jsSizeMB * 200; // Rough estimate: 1MB JS = 200ms parse

  // Estimate execution time based on JavaScript complexity
  const jsFileCount = bundleAnalysis.categories.javascript.count;
  performance.estimatedExecutionTime = jsFileCount * 10; // Rough estimate: 10ms per JS file

  // Calculate performance score
  const budgets = bundleAnalysisConfig.performanceBudgets;
  let scoreDeduction = 0;

  if (performance.estimatedLoadTime > budgets.bundleLoadTime) {
    scoreDeduction += 20;
    performance.recommendations.push(
      "Bundle load time exceeds budget. Consider code splitting and lazy loading."
    );
  }

  if (performance.estimatedParseTime > budgets.bundleParseTime) {
    scoreDeduction += 15;
    performance.recommendations.push(
      "Bundle parse time exceeds budget. Consider reducing JavaScript bundle size."
    );
  }

  if (performance.estimatedExecutionTime > budgets.bundleExecutionTime) {
    scoreDeduction += 10;
    performance.recommendations.push(
      "Bundle execution time exceeds budget. Consider optimizing JavaScript execution."
    );
  }

  performance.performanceScore = Math.max(0, 100 - scoreDeduction);

  return performance;
}

// Generate bundle optimization recommendations
export function generateOptimizationRecommendations(analysis) {
  const recommendations = [];

  // JavaScript optimizations
  if (
    analysis.categories.javascript.size >
    bundleAnalysisConfig.sizeLimits.javascript * 0.8
  ) {
    recommendations.push({
      category: "javascript",
      priority: "high",
      recommendation:
        "JavaScript bundle is large. Consider code splitting, tree shaking, and removing unused code.",
      impact: "high",
    });
  }

  // CSS optimizations
  if (
    analysis.categories.css.size >
    bundleAnalysisConfig.sizeLimits.css * 0.8
  ) {
    recommendations.push({
      category: "css",
      priority: "medium",
      recommendation:
        "CSS bundle is large. Consider purging unused CSS and using CSS-in-JS for critical styles.",
      impact: "medium",
    });
  }

  // Image optimizations
  if (
    analysis.categories.images.size >
    bundleAnalysisConfig.sizeLimits.images * 0.8
  ) {
    recommendations.push({
      category: "images",
      priority: "medium",
      recommendation:
        "Images are large. Consider using WebP format, responsive images, and lazy loading.",
      impact: "medium",
    });
  }

  // Large file recommendations
  const largeFiles = analysis.files.filter(file => {
    const limit = bundleAnalysisConfig.fileLimits[file.category];
    return limit && file.size > limit * 0.8;
  });

  largeFiles.forEach(file => {
    recommendations.push({
      category: file.category,
      priority: "low",
      recommendation: `Large file detected: ${file.path} (${formatBytes(file.size)}). Consider optimizing or splitting.`,
      impact: "low",
    });
  });

  return recommendations;
}

// Format bytes to human readable format
function formatBytes(bytes) {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

// Generate bundle analysis report
export function generateBundleReport(analysis, performance, recommendations) {
  return {
    timestamp: new Date().toISOString(),
    summary: {
      totalSize: analysis.totalSize,
      totalSizeFormatted: formatBytes(analysis.totalSize),
      fileCount: analysis.fileCount,
      violationCount: analysis.violations.length,
      performanceScore: performance.performanceScore,
      recommendationCount: recommendations.length,
    },
    categories: analysis.categories,
    violations: analysis.violations,
    performance: performance,
    recommendations: recommendations,
    files: analysis.files.slice(0, 50), // Limit to first 50 files for readability
  };
}

// Export for use in other test files
export default {
  bundleAnalysisConfig,
  analyzeBundleSize,
  analyzeBundlePerformance,
  generateOptimizationRecommendations,
  generateBundleReport,
  formatBytes,
};
