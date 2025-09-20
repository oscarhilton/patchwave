import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Rate limiting configuration
export interface RateLimitConfig {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

// Development fallback for rate limiting
const memoryRateLimit = new Map<string, { count: number; resetTime: number }>();

export const devRateLimit = {
  limit: async (
    identifier: string,
    max: number = 10,
    windowMs: number = 10 * 1000
  ): Promise<RateLimitConfig> => {
    const now = Date.now();
    const key = identifier;
    const current = memoryRateLimit.get(key);

    if (!current || now > current.resetTime) {
      memoryRateLimit.set(key, { count: 1, resetTime: now + windowMs });
      return {
        success: true,
        limit: max,
        remaining: max - 1,
        reset: now + windowMs,
      };
    }

    if (current.count >= max) {
      return {
        success: false,
        limit: max,
        remaining: 0,
        reset: current.resetTime,
      };
    }

    current.count++;
    return {
      success: true,
      limit: max,
      remaining: max - current.count,
      reset: current.resetTime,
    };
  },
};

// Production Redis configuration
let redis: Redis | null = null;
let prodRateLimit: Ratelimit | null = null;
let strictProdRateLimit: Ratelimit | null = null;
let fileUploadRateLimit: Ratelimit | null = null;
let passwordResetRateLimit: Ratelimit | null = null;

// Initialize Redis connection for production
const initializeRedis = () => {
  // Use environment variables directly
  const config = {
    redis: {
      enabled: process.env.REDIS_ENABLED === "true",
      url: process.env.REDIS_URL || "redis://localhost:6379",
    },
  };
  if (config.redis.enabled && !redis) {
    try {
      redis = new Redis({
        url: config.redis.url!,
        token: config.redis.token!,
      });

      // Public endpoints: 10 requests per 10 seconds
      prodRateLimit = new Ratelimit({
        redis: redis,
        limiter: Ratelimit.slidingWindow(10, "10 s"),
        analytics: true,
        prefix: "patchwave:public",
      });

      // Authenticated endpoints: 50 requests per 10 seconds
      strictProdRateLimit = new Ratelimit({
        redis: redis,
        limiter: Ratelimit.slidingWindow(50, "10 s"),
        analytics: true,
        prefix: "patchwave:auth",
      });

      // File uploads: 5 requests per minute
      fileUploadRateLimit = new Ratelimit({
        redis: redis,
        limiter: Ratelimit.slidingWindow(5, "1 m"),
        analytics: true,
        prefix: "patchwave:upload",
      });

      // Password reset: 3 requests per hour
      passwordResetRateLimit = new Ratelimit({
        redis: redis,
        limiter: Ratelimit.slidingWindow(3, "1 h"),
        analytics: true,
        prefix: "patchwave:password-reset",
      });
    } catch (error) {
      console.warn("Failed to initialize Redis for rate limiting:", error);
      redis = null;
    }
  }
};

// Rate limiting tiers
export enum RateLimitTier {
  PUBLIC = "public",
  AUTHENTICATED = "authenticated",
  ADMIN = "admin",
  FILE_UPLOAD = "file_upload",
  PASSWORD_RESET = "password_reset",
}

// Get rate limiter based on environment and tier
export const getRateLimiter = (tier: RateLimitTier = RateLimitTier.PUBLIC) => {
  // Use environment variables directly
  const config = {
    redis: {
      enabled: process.env.REDIS_ENABLED === "true",
      url: process.env.REDIS_URL || "redis://localhost:6379",
    },
  };

  // Initialize Redis if configured
  if (config.redis.enabled) {
    initializeRedis();
  }

  // Use development fallback if Redis is not available
  if (!redis || !config.redis.enabled) {
    const configs = {
      [RateLimitTier.PUBLIC]: { max: 10, windowMs: 10 * 1000 },
      [RateLimitTier.AUTHENTICATED]: { max: 50, windowMs: 10 * 1000 },
      [RateLimitTier.ADMIN]: { max: 100, windowMs: 10 * 1000 },
      [RateLimitTier.FILE_UPLOAD]: { max: 5, windowMs: 60 * 1000 },
      [RateLimitTier.PASSWORD_RESET]: { max: 3, windowMs: 60 * 60 * 1000 },
    };

    const config = configs[tier];
    return {
      limit: (identifier: string) =>
        devRateLimit.limit(identifier, config.max, config.windowMs),
    };
  }

  // Use production Redis rate limiters
  const limiters = {
    [RateLimitTier.PUBLIC]: prodRateLimit,
    [RateLimitTier.AUTHENTICATED]: strictProdRateLimit,
    [RateLimitTier.ADMIN]: strictProdRateLimit, // Same as authenticated for now
    [RateLimitTier.FILE_UPLOAD]: fileUploadRateLimit,
    [RateLimitTier.PASSWORD_RESET]: passwordResetRateLimit,
  };

  const limiter = limiters[tier];
  if (!limiter) {
    throw new Error(`Rate limiter not found for tier: ${tier}`);
  }

  return limiter;
};

// Legacy exports for backward compatibility
export const rateLimit = getRateLimiter(RateLimitTier.PUBLIC);
export const strictRateLimit = getRateLimiter(RateLimitTier.AUTHENTICATED);

// Rate limiting middleware factory
export const createRateLimitMiddleware = (
  tier: RateLimitTier = RateLimitTier.PUBLIC
) => {
  return async (identifier: string): Promise<RateLimitConfig> => {
    const limiter = getRateLimiter(tier);
    return await limiter.limit(identifier);
  };
};

// Rate limiting utilities
export const isRateLimited = (result: RateLimitConfig): boolean =>
  !result.success;

export const getRateLimitHeaders = (result: RateLimitConfig) => ({
  "X-RateLimit-Limit": result.limit.toString(),
  "X-RateLimit-Remaining": result.remaining.toString(),
  "X-RateLimit-Reset": new Date(result.reset).toISOString(),
});

export const getRetryAfter = (result: RateLimitConfig): number => {
  return Math.ceil((result.reset - Date.now()) / 1000);
};
