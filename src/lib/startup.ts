import { validateEnv } from "./env";
import { validateConfig, getConfigSummary } from "./config";
import { initializeAuthCleanup } from "./auth-cleanup";

/**
 * Application startup validation
 * Validates environment variables and configuration on startup
 */
export function validateStartup(): {
  success: boolean;
  errors: string[];
  warnings: string[];
} {
  console.log("🚀 Starting application validation...");

  // Validate environment variables
  const envValidation = validateEnv();
  if (!envValidation.success) {
    console.error("❌ Environment validation failed:");
    console.error(envValidation.error);
    return {
      success: false,
      errors: [envValidation.error || "Environment validation failed"],
      warnings: [],
    };
  }

  console.log("✅ Environment variables validated successfully");

  // Validate configuration
  const configValidation = validateConfig();
  if (!configValidation.success) {
    console.error("❌ Configuration validation failed:");
    configValidation.errors.forEach(error => console.error(`  - ${error}`));
    return {
      success: false,
      errors: configValidation.errors,
      warnings: configValidation.warnings,
    };
  }

  // Log configuration summary
  const summary = getConfigSummary();
  console.log("📋 Configuration summary:");
  console.log(
    `  App: ${summary.app.name} v${summary.app.version} (${summary.app.environment})`
  );
  console.log(
    `  Auth providers: ${summary.auth.providers.join(", ") || "none"}`
  );
  console.log(
    `  Features: ${
      Object.entries(summary.features)
        .filter(([, enabled]) => enabled)
        .map(([feature]) => feature)
        .join(", ") || "none"
    }`
  );

  // Log warnings if any
  if (configValidation.warnings.length > 0) {
    console.warn("⚠️  Configuration warnings:");
    configValidation.warnings.forEach(warning =>
      console.warn(`  - ${warning}`)
    );
  }

  // Initialize auth cleanup service
  try {
    initializeAuthCleanup();
    console.log("✅ Auth cleanup service initialized");
  } catch (error) {
    console.warn("⚠️  Failed to initialize auth cleanup service:", error);
  }

  console.log("✅ Application validation completed successfully");
  return {
    success: true,
    errors: [],
    warnings: configValidation.warnings,
  };
}

/**
 * Initialize application with validation
 * Call this at the start of your application
 */
export function initializeApp(): boolean {
  try {
    const validation = validateStartup();

    if (!validation.success) {
      console.error("❌ Application startup failed due to validation errors");
      process.exit(1);
    }

    return true;
  } catch (error) {
    console.error("❌ Unexpected error during startup validation:", error);
    process.exit(1);
  }
}

/**
 * Validate startup for API routes
 * Lighter validation for API endpoints
 */
export function validateApiStartup(): boolean {
  try {
    const envValidation = validateEnv();
    if (!envValidation.success) {
      console.error(
        "❌ API startup failed - environment validation error:",
        envValidation.error
      );
      return false;
    }
    return true;
  } catch (error) {
    console.error("❌ API startup validation error:", error);
    return false;
  }
}
