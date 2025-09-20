import {
  devRateLimit,
  getRateLimiter,
  RateLimitTier,
  createRateLimitMiddleware,
  isRateLimited,
  getRateLimitHeaders,
  getRetryAfter,
} from "../rate-limit";

// Mock environment variables
const originalEnv = process.env;

beforeEach(() => {
  jest.resetModules();
  process.env = { ...originalEnv };
});

afterAll(() => {
  process.env = originalEnv;
});

describe("Rate Limiting", () => {
  describe("Development Rate Limiting", () => {
    beforeEach(() => {
      process.env.NODE_ENV = "development";
    });

    it("should allow requests within limit", async () => {
      const result = await devRateLimit.limit("test-user", 5, 1000);

      expect(result.success).toBe(true);
      expect(result.limit).toBe(5);
      expect(result.remaining).toBe(4);
      expect(result.reset).toBeGreaterThan(Date.now());
    });

    it("should block requests when limit exceeded", async () => {
      const identifier = "test-user-limit";

      // Make 5 requests (the limit)
      for (let i = 0; i < 5; i++) {
        const result = await devRateLimit.limit(identifier, 5, 1000);
        expect(result.success).toBe(true);
      }

      // 6th request should be blocked
      const result = await devRateLimit.limit(identifier, 5, 1000);
      expect(result.success).toBe(false);
      expect(result.remaining).toBe(0);
    });

    it("should reset window after time expires", async () => {
      const identifier = "test-user-reset";

      // Make 5 requests
      for (let i = 0; i < 5; i++) {
        await devRateLimit.limit(identifier, 5, 100);
      }

      // Wait for window to reset
      await new Promise(resolve => setTimeout(resolve, 150));

      // Should allow requests again
      const result = await devRateLimit.limit(identifier, 5, 100);
      expect(result.success).toBe(true);
    });

    it("should handle different identifiers separately", async () => {
      const user1 = "user-1";
      const user2 = "user-2";

      // User 1 hits limit
      for (let i = 0; i < 5; i++) {
        await devRateLimit.limit(user1, 5, 1000);
      }

      // User 2 should still be able to make requests
      const result = await devRateLimit.limit(user2, 5, 1000);
      expect(result.success).toBe(true);
    });
  });

  describe("Rate Limiter Factory", () => {
    it("should return development rate limiter in development", () => {
      process.env.NODE_ENV = "development";
      const limiter = getRateLimiter(RateLimitTier.PUBLIC);

      expect(limiter).toBeDefined();
      expect(typeof limiter.limit).toBe("function");
    });

    it("should handle different tiers in development", () => {
      process.env.NODE_ENV = "development";

      const publicLimiter = getRateLimiter(RateLimitTier.PUBLIC);
      const authLimiter = getRateLimiter(RateLimitTier.AUTHENTICATED);
      const adminLimiter = getRateLimiter(RateLimitTier.ADMIN);
      const uploadLimiter = getRateLimiter(RateLimitTier.FILE_UPLOAD);
      const passwordResetLimiter = getRateLimiter(RateLimitTier.PASSWORD_RESET);

      expect(publicLimiter).toBeDefined();
      expect(authLimiter).toBeDefined();
      expect(adminLimiter).toBeDefined();
      expect(uploadLimiter).toBeDefined();
      expect(passwordResetLimiter).toBeDefined();
    });
  });

  describe("Rate Limit Middleware", () => {
    it("should create middleware for different tiers", () => {
      const publicMiddleware = createRateLimitMiddleware(RateLimitTier.PUBLIC);
      const authMiddleware = createRateLimitMiddleware(
        RateLimitTier.AUTHENTICATED
      );

      expect(typeof publicMiddleware).toBe("function");
      expect(typeof authMiddleware).toBe("function");
    });

    it("should apply rate limiting through middleware", async () => {
      const middleware = createRateLimitMiddleware(RateLimitTier.PUBLIC);

      const result = await middleware("test-user");
      expect(result.success).toBe(true);
    });
  });

  describe("Rate Limit Utilities", () => {
    it("should correctly identify rate limited results", () => {
      const limitedResult = {
        success: false,
        limit: 10,
        remaining: 0,
        reset: Date.now() + 1000,
      };
      const allowedResult = {
        success: true,
        limit: 10,
        remaining: 5,
        reset: Date.now() + 1000,
      };

      expect(isRateLimited(limitedResult)).toBe(true);
      expect(isRateLimited(allowedResult)).toBe(false);
    });

    it("should generate correct rate limit headers", () => {
      const result = {
        success: true,
        limit: 10,
        remaining: 5,
        reset: Date.now() + 1000,
      };
      const headers = getRateLimitHeaders(result);

      expect(headers["X-RateLimit-Limit"]).toBe("10");
      expect(headers["X-RateLimit-Remaining"]).toBe("5");
      expect(headers["X-RateLimit-Reset"]).toBeDefined();
    });

    it("should calculate retry after correctly", () => {
      const futureTime = Date.now() + 5000;
      const result = {
        success: false,
        limit: 10,
        remaining: 0,
        reset: futureTime,
      };
      const retryAfter = getRetryAfter(result);

      expect(retryAfter).toBeGreaterThan(4);
      expect(retryAfter).toBeLessThanOrEqual(5);
    });
  });

  describe("Rate Limit Tiers", () => {
    it("should have correct tier values", () => {
      expect(RateLimitTier.PUBLIC).toBe("public");
      expect(RateLimitTier.AUTHENTICATED).toBe("authenticated");
      expect(RateLimitTier.ADMIN).toBe("admin");
      expect(RateLimitTier.FILE_UPLOAD).toBe("file_upload");
      expect(RateLimitTier.PASSWORD_RESET).toBe("password_reset");
    });
  });

  describe("Error Handling", () => {
    it("should handle invalid tier gracefully", () => {
      process.env.NODE_ENV = "development";

      // This should not throw an error in development
      const limiter = getRateLimiter("invalid" as RateLimitTier);
      expect(limiter).toBeDefined();
    });
  });

  describe("Performance", () => {
    it("should handle many concurrent requests", async () => {
      const promises = [];
      const identifier = "concurrent-test";

      // Create 100 concurrent requests
      for (let i = 0; i < 100; i++) {
        promises.push(devRateLimit.limit(identifier, 10, 1000));
      }

      const results = await Promise.all(promises);

      // Should have some successful and some rate limited
      const successful = results.filter(r => r.success);
      const limited = results.filter(r => !r.success);

      expect(successful.length).toBeGreaterThan(0);
      expect(limited.length).toBeGreaterThan(0);
      expect(successful.length + limited.length).toBe(100);
    });
  });
});
