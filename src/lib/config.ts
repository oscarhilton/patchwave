import {
  env,
  isDevelopment,
  isProduction,
  isRedisConfigured,
  isAwsConfigured,
  isEmailConfigured,
} from "./env";

/**
 * Application configuration
 * Centralized configuration management with type safety
 */
export const config = {
  // Application
  app: {
    name: "Patchwave",
    version: "0.1.0",
    description: "Collaborative audio patch editor",
    url: env.NEXT_PUBLIC_APP_URL,
    port: parseInt(env.PORT, 10),
    environment: env.NODE_ENV,
    isDevelopment,
    isProduction,
    isTest: env.NODE_ENV === "test",
  },

  // Database
  database: {
    url: env.DATABASE_URL,
    directUrl: env.DIRECT_URL,
    logLevel: isDevelopment ? ["query", "error", "warn"] : ["error"],
  },

  // Authentication
  auth: {
    secret: env.NEXTAUTH_SECRET,
    url: env.NEXTAUTH_URL,
    providers: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        enabled: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
      },
      github: {
        clientId: env.GITHUB_CLIENT_ID,
        clientSecret: env.GITHUB_CLIENT_SECRET,
        enabled: Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET),
      },
      discord: {
        clientId: env.DISCORD_CLIENT_ID,
        clientSecret: env.DISCORD_CLIENT_SECRET,
        enabled: Boolean(env.DISCORD_CLIENT_ID && env.DISCORD_CLIENT_SECRET),
      },
    },
    session: {
      strategy: "jwt" as const,
      maxAge: 30 * 24 * 60 * 60, // 30 days
    },
    jwt: {
      maxAge: 30 * 24 * 60 * 60, // 30 days
    },
    pages: {
      signIn: "/auth/signin",
      signUp: "/auth/signup",
      error: "/auth/error",
    },
  },

  // Redis (Rate Limiting)
  redis: {
    url: env.UPSTASH_REDIS_REST_URL,
    token: env.UPSTASH_REDIS_REST_TOKEN,
    enabled: isRedisConfigured,
    rateLimit: {
      default: {
        requests: 10,
        window: "10 s",
        prefix: "patchwave",
      },
      strict: {
        requests: 5,
        window: "1 m",
        prefix: "patchwave-strict",
      },
    },
  },

  // Storage
  storage: {
    aws: {
      accessKeyId: env.AWS_ACCESS_KEY_ID,
      secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
      region: env.AWS_REGION,
      bucket: env.S3_BUCKET_NAME,
      enabled: isAwsConfigured,
    },
    local: {
      enabled: !isAwsConfigured,
      maxFileSize: parseFileSize(env.MAX_AUDIO_FILE_SIZE),
    },
  },

  // Audio Processing
  audio: {
    maxFileSize: parseFileSize(env.MAX_AUDIO_FILE_SIZE),
    supportedFormats: env.SUPPORTED_AUDIO_FORMATS.split(",").map(f => f.trim()),
    sampleRate: parseInt(env.AUDIO_SAMPLE_RATE, 10),
    bufferSize: parseInt(env.AUDIO_BUFFER_SIZE, 10),
  },

  // Real-time Collaboration
  collaboration: {
    websocketUrl: env.WEBSOCKET_URL || env.NEXT_PUBLIC_WS_URL,
    roomPrefix: env.COLLABORATION_ROOM_PREFIX,
    enabled: Boolean(env.WEBSOCKET_URL || env.NEXT_PUBLIC_WS_URL),
  },

  // Email
  email: {
    provider: env.RESEND_API_KEY ? "resend" : env.SMTP_HOST ? "smtp" : "none",
    resend: {
      apiKey: env.RESEND_API_KEY,
      from: env.EMAIL_FROM,
    },
    smtp: {
      host: env.SMTP_HOST,
      port: env.SMTP_PORT ? parseInt(env.SMTP_PORT, 10) : 587,
      user: env.SMTP_USER,
      password: env.SMTP_PASS,
      from: env.SMTP_FROM,
    },
    enabled: isEmailConfigured || Boolean(env.SMTP_HOST && env.SMTP_USER),
  },

  // Analytics
  analytics: {
    google: {
      id: env.NEXT_PUBLIC_GA_ID,
      enabled: Boolean(env.NEXT_PUBLIC_GA_ID),
    },
    mixpanel: {
      token: env.NEXT_PUBLIC_MIXPANEL_TOKEN,
      enabled: Boolean(env.NEXT_PUBLIC_MIXPANEL_TOKEN),
    },
  },

  // Monitoring
  monitoring: {
    sentry: {
      dsn: env.SENTRY_DSN,
      org: env.SENTRY_ORG,
      project: env.SENTRY_PROJECT,
      enabled: Boolean(env.SENTRY_DSN),
    },
  },

  // Development
  development: {
    debug: isDevelopment,
    logLevel: isDevelopment ? "debug" : "info",
    enableDevTools: isDevelopment,
  },
} as const;

/**
 * Parse file size string to bytes
 * Supports formats like "100MB", "1GB", "500KB"
 */
function parseFileSize(sizeStr: string): number {
  const units = {
    B: 1,
    KB: 1024,
    MB: 1024 * 1024,
    GB: 1024 * 1024 * 1024,
  };

  const match = sizeStr.match(/^(\d+(?:\.\d+)?)\s*(B|KB|MB|GB)$/i);
  if (!match) {
    throw new Error(`Invalid file size format: ${sizeStr}`);
  }

  const [, size, unit] = match;
  if (!unit) {
    throw new Error(`Invalid file size format: ${sizeStr}`);
  }
  const multiplier = units[unit.toUpperCase() as keyof typeof units];
  return Math.floor(parseFloat(size || "0") * multiplier);
}

/**
 * Configuration validation
 * Ensures all required configurations are present
 */
export function validateConfig(): {
  success: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check required configurations
  if (!config.database.url) {
    errors.push("Database URL is required");
  }

  if (!config.auth.secret) {
    errors.push("Authentication secret is required");
  }

  if (!config.auth.url) {
    errors.push("Authentication URL is required");
  }

  // Check OAuth providers
  const oauthProviders = Object.values(config.auth.providers);
  const enabledProviders = oauthProviders.filter(p => p.enabled);

  if (enabledProviders.length === 0) {
    warnings.push("No OAuth providers are configured");
  }

  // Check Redis configuration
  if (!config.redis.enabled && isProduction) {
    warnings.push("Redis is not configured - rate limiting will be disabled");
  }

  // Check storage configuration
  if (!config.storage.aws.enabled && isProduction) {
    warnings.push("AWS S3 is not configured - using local storage");
  }

  // Check email configuration
  if (!config.email.enabled && isProduction) {
    warnings.push("Email service is not configured");
  }

  // Check collaboration configuration
  if (!config.collaboration.enabled) {
    warnings.push("Real-time collaboration is not configured");
  }

  return {
    success: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Get configuration summary for logging
 */
export function getConfigSummary(): Record<string, any> {
  return {
    app: {
      name: config.app.name,
      version: config.app.version,
      environment: config.app.environment,
    },
    auth: {
      providers: Object.keys(config.auth.providers).filter(
        key =>
          config.auth.providers[key as keyof typeof config.auth.providers]
            .enabled
      ),
    },
    features: {
      redis: config.redis.enabled,
      aws: config.storage.aws.enabled,
      email: config.email.enabled,
      collaboration: config.collaboration.enabled,
      analytics:
        config.analytics.google.enabled || config.analytics.mixpanel.enabled,
      monitoring: config.monitoring.sentry.enabled,
    },
  };
}
