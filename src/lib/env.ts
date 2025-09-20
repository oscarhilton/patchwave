import { z } from "zod";

/**
 * Environment variable validation schema
 * Validates all required and optional environment variables
 */
const envSchema = z.object({
  // Environment
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.string().default("3000"),

  // Database
  DATABASE_URL: z.string().url("DATABASE_URL must be a valid URL"),
  DIRECT_URL: z.string().url("DIRECT_URL must be a valid URL").optional(),

  // Authentication
  NEXTAUTH_SECRET: z
    .string()
    .min(32, "NEXTAUTH_SECRET must be at least 32 characters long"),
  NEXTAUTH_URL: z.string().url("NEXTAUTH_URL must be a valid URL"),

  // OAuth Providers
  GOOGLE_CLIENT_ID: z.string().min(1, "GOOGLE_CLIENT_ID is required"),
  GOOGLE_CLIENT_SECRET: z.string().min(1, "GOOGLE_CLIENT_SECRET is required"),
  GITHUB_CLIENT_ID: z.string().min(1, "GITHUB_CLIENT_ID is required"),
  GITHUB_CLIENT_SECRET: z.string().min(1, "GITHUB_CLIENT_SECRET is required"),
  DISCORD_CLIENT_ID: z.string().min(1, "DISCORD_CLIENT_ID is required"),
  DISCORD_CLIENT_SECRET: z.string().min(1, "DISCORD_CLIENT_SECRET is required"),

  // Redis (Rate Limiting)
  UPSTASH_REDIS_REST_URL: z
    .string()
    .url("UPSTASH_REDIS_REST_URL must be a valid URL")
    .optional()
    .or(z.literal("")),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional().or(z.literal("")),

  // Storage (Future)
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  AWS_REGION: z.string().optional(),
  S3_BUCKET_NAME: z.string().optional(),

  // Email (Future)
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().email().optional(),

  // Audio Processing
  MAX_AUDIO_FILE_SIZE: z.string().default("100MB"),
  SUPPORTED_AUDIO_FORMATS: z.string().default("wav,mp3,flac,aiff"),
  AUDIO_SAMPLE_RATE: z.string().default("44100"),
  AUDIO_BUFFER_SIZE: z.string().default("512"),

  // Real-time Collaboration
  WEBSOCKET_URL: z.string().url().optional(),
  COLLABORATION_ROOM_PREFIX: z.string().default("patchwave"),

  // Public Environment Variables (Client-side)
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_WS_URL: z.string().url().optional(),

  // Analytics (Optional)
  NEXT_PUBLIC_GA_ID: z.string().optional(),
  NEXT_PUBLIC_MIXPANEL_TOKEN: z.string().optional(),

  // Monitoring (Optional)
  SENTRY_DSN: z.string().url().optional().or(z.literal("")),
  SENTRY_ORG: z.string().optional().or(z.literal("")),
  SENTRY_PROJECT: z.string().optional().or(z.literal("")),

  // Email (Optional)
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().email().optional(),
});

/**
 * Validated environment variables
 * Throws error if validation fails
 */
let _env: Env | null = null;

export function getEnv(): Env {
  if (_env === null) {
    _env = envSchema.parse(process.env);
  }
  return _env;
}

// For backward compatibility, export as env (lazy loaded)
export const env = new Proxy({} as Env, {
  get(_target, prop) {
    return getEnv()[prop as keyof Env];
  },
});

/**
 * Type-safe environment variables
 */
export type Env = z.infer<typeof envSchema>;

/**
 * Environment validation helper
 * Returns validation result without throwing
 */
export function validateEnv(): {
  success: boolean;
  data?: Env;
  error?: string;
} {
  try {
    const data = envSchema.parse(process.env);
    return { success: true, data };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.errors.map(err => {
        const path = err.path.join(".");
        return `${path}: ${err.message}`;
      });
      return {
        success: false,
        error: `Environment validation failed:\n${errorMessages.join("\n")}`,
      };
    }
    return {
      success: false,
      error: `Environment validation failed: ${error}`,
    };
  }
}

/**
 * Check if running in development
 */
export const isDevelopment = env.NODE_ENV === "development";

/**
 * Check if running in production
 */
export const isProduction = env.NODE_ENV === "production";

/**
 * Check if running in test
 */
export const isTest = env.NODE_ENV === "test";

/**
 * Get port number as integer
 */
export const port = parseInt(env.PORT, 10);

/**
 * Check if Redis is configured
 */
export const isRedisConfigured = Boolean(
  env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
);

/**
 * Check if AWS is configured
 */
export const isAwsConfigured = Boolean(
  env.AWS_ACCESS_KEY_ID &&
    env.AWS_SECRET_ACCESS_KEY &&
    env.AWS_REGION &&
    env.S3_BUCKET_NAME
);

/**
 * Check if email is configured
 */
export const isEmailConfigured = Boolean(env.RESEND_API_KEY && env.EMAIL_FROM);
