import { NextRequest } from "next/server";
import {
  withRateLimit,
  withIPRateLimit,
  withUserRateLimit,
  getRateLimitTierForEndpoint,
  endpointRateLimits,
} from "../middleware";
import { RateLimitTier } from "../rate-limit";

// Mock NextRequest
const createMockRequest = (
  ip?: string,
  headers?: Record<string, string>
): NextRequest => {
  const mockHeaders = new Map();
  if (headers) {
    Object.entries(headers).forEach(([key, value]) => {
      mockHeaders.set(key, value);
    });
  }

  return {
    ip: ip || "127.0.0.1",
    headers: {
      get: (name: string) => mockHeaders.get(name) || null,
    },
  } as unknown as NextRequest;
};

// Mock NextResponse
const createMockResponse = (status: number = 200, body?: any) => {
  const headers = new Map();

  return {
    status,
    headers: {
      set: (key: string, value: string) => headers.set(key, value),
      get: (key: string) => headers.get(key),
    },
    json: () => body,
  };
};

describe("Rate Limiting Middleware", () => {
  beforeEach(() => {
    // Clear any rate limiting state between tests
    jest.clearAllMocks();
  });

  describe("withRateLimit", () => {
    it("should allow requests within limit", async () => {
      const handler = jest.fn().mockResolvedValue(createMockResponse());
      const wrappedHandler = withRateLimit(RateLimitTier.PUBLIC)(handler);

      const req = createMockRequest("127.0.0.1");
      const response = await wrappedHandler(req);

      expect(handler).toHaveBeenCalledWith(req);
      expect(response.status).toBe(200);
    });

    it("should block requests when rate limit exceeded", async () => {
      const handler = jest.fn().mockResolvedValue(createMockResponse());
      const wrappedHandler = withRateLimit(RateLimitTier.PUBLIC)(handler);

      const req = createMockRequest("127.0.0.1");

      // Make multiple requests to exceed rate limit
      const promises = [];
      for (let i = 0; i < 15; i++) {
        promises.push(wrappedHandler(req));
      }

      const responses = await Promise.all(promises);

      // Some requests should be rate limited
      const rateLimitedResponses = responses.filter(r => r.status === 429);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });

    it("should include rate limit headers in response", async () => {
      const handler = jest.fn().mockResolvedValue(createMockResponse());
      const wrappedHandler = withRateLimit(RateLimitTier.PUBLIC)(handler);

      const req = createMockRequest("127.0.0.1");
      const response = await wrappedHandler(req);

      expect(response.headers.get("X-RateLimit-Limit")).toBeDefined();
      expect(response.headers.get("X-RateLimit-Remaining")).toBeDefined();
      expect(response.headers.get("X-RateLimit-Reset")).toBeDefined();
    });

    it("should handle handler errors gracefully", async () => {
      const handler = jest.fn().mockRejectedValue(new Error("Handler error"));
      const wrappedHandler = withRateLimit(RateLimitTier.PUBLIC)(handler);

      // Use a different IP to avoid rate limiting from previous tests
      const req = createMockRequest("192.168.1.100");

      // Should call handler and let handler errors propagate
      await expect(wrappedHandler(req)).rejects.toThrow("Handler error");
      expect(handler).toHaveBeenCalledWith(req);
    });
  });

  describe("withIPRateLimit", () => {
    it("should rate limit by IP address", async () => {
      const handler = jest.fn().mockResolvedValue(createMockResponse());
      const wrappedHandler = withIPRateLimit(RateLimitTier.PUBLIC)(handler);

      const req1 = createMockRequest("192.168.1.1");
      const req2 = createMockRequest("192.168.1.2");

      // Different IPs should be treated separately
      const response1 = await wrappedHandler(req1);
      const response2 = await wrappedHandler(req2);

      expect(response1.status).toBe(200);
      expect(response2.status).toBe(200);
    });

    it("should use x-forwarded-for header when available", async () => {
      const handler = jest.fn().mockResolvedValue(createMockResponse());
      const wrappedHandler = withIPRateLimit(RateLimitTier.PUBLIC)(handler);

      const req = createMockRequest(undefined, {
        "x-forwarded-for": "203.0.113.1",
      });

      const response = await wrappedHandler(req);
      expect(response.status).toBe(200);
    });
  });

  describe("withUserRateLimit", () => {
    it("should rate limit by user ID", async () => {
      const handler = jest.fn().mockResolvedValue(createMockResponse());
      const wrappedHandler = withUserRateLimit(RateLimitTier.AUTHENTICATED)(
        handler
      );

      const req = createMockRequest("127.0.0.1");
      const userId = "user-123";

      const response = await wrappedHandler(req, userId);
      expect(response.status).toBe(200);
      expect(handler).toHaveBeenCalledWith(req, userId);
    });

    it("should handle different users separately", async () => {
      const handler = jest.fn().mockResolvedValue(createMockResponse());
      const wrappedHandler = withUserRateLimit(RateLimitTier.AUTHENTICATED)(
        handler
      );

      const req = createMockRequest("127.0.0.1");

      // Different users should be treated separately
      const response1 = await wrappedHandler(req, "user-1");
      const response2 = await wrappedHandler(req, "user-2");

      expect(response1.status).toBe(200);
      expect(response2.status).toBe(200);
    });
  });

  describe("Endpoint Rate Limit Detection", () => {
    it("should detect auth endpoints", () => {
      expect(getRateLimitTierForEndpoint("/api/auth/login")).toBe(
        RateLimitTier.PASSWORD_RESET
      );
      expect(getRateLimitTierForEndpoint("/api/auth/register")).toBe(
        RateLimitTier.PASSWORD_RESET
      );
      expect(getRateLimitTierForEndpoint("/auth/password-reset")).toBe(
        RateLimitTier.PASSWORD_RESET
      );
    });

    it("should detect file upload endpoints", () => {
      expect(getRateLimitTierForEndpoint("/api/upload")).toBe(
        RateLimitTier.FILE_UPLOAD
      );
      expect(getRateLimitTierForEndpoint("/api/files/upload")).toBe(
        RateLimitTier.FILE_UPLOAD
      );
    });

    it("should detect admin endpoints", () => {
      expect(getRateLimitTierForEndpoint("/api/admin/users")).toBe(
        RateLimitTier.ADMIN
      );
      expect(getRateLimitTierForEndpoint("/admin/dashboard")).toBe(
        RateLimitTier.ADMIN
      );
    });

    it("should detect API endpoints", () => {
      expect(getRateLimitTierForEndpoint("/api/users")).toBe(
        RateLimitTier.AUTHENTICATED
      );
      expect(getRateLimitTierForEndpoint("/api/projects")).toBe(
        RateLimitTier.AUTHENTICATED
      );
    });

    it("should default to public for unknown endpoints", () => {
      expect(getRateLimitTierForEndpoint("/")).toBe(RateLimitTier.PUBLIC);
      expect(getRateLimitTierForEndpoint("/about")).toBe(RateLimitTier.PUBLIC);
    });
  });

  describe("Endpoint Rate Limits Configuration", () => {
    it("should have correct rate limit tiers", () => {
      expect(endpointRateLimits.public).toBe(RateLimitTier.PUBLIC);
      expect(endpointRateLimits.login).toBe(RateLimitTier.PASSWORD_RESET);
      expect(endpointRateLimits.register).toBe(RateLimitTier.PASSWORD_RESET);
      expect(endpointRateLimits.passwordReset).toBe(
        RateLimitTier.PASSWORD_RESET
      );
      expect(endpointRateLimits.upload).toBe(RateLimitTier.FILE_UPLOAD);
      expect(endpointRateLimits.download).toBe(RateLimitTier.AUTHENTICATED);
      expect(endpointRateLimits.api).toBe(RateLimitTier.AUTHENTICATED);
      expect(endpointRateLimits.admin).toBe(RateLimitTier.ADMIN);
    });
  });

  describe("Error Handling", () => {
    it("should handle missing IP gracefully", async () => {
      const handler = jest.fn().mockResolvedValue(createMockResponse());
      const wrappedHandler = withIPRateLimit(RateLimitTier.PUBLIC)(handler);

      const req = createMockRequest(undefined);
      const response = await wrappedHandler(req);

      expect(response.status).toBe(200);
    });

    it("should handle rate limiting errors gracefully", async () => {
      const handler = jest.fn().mockResolvedValue(createMockResponse());
      const wrappedHandler = withRateLimit(RateLimitTier.PUBLIC)(handler);

      // Use a different IP to avoid rate limiting from previous tests
      const req = createMockRequest("192.168.1.200");

      // Make many requests to trigger rate limiting
      const promises = [];
      for (let i = 0; i < 15; i++) {
        promises.push(wrappedHandler(req));
      }

      const responses = await Promise.all(promises);

      // Some requests should be rate limited (429)
      const rateLimitedResponses = responses.filter(r => r.status === 429);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);

      // The first few requests should succeed (200)
      const successfulResponses = responses.filter(r => r.status === 200);
      expect(successfulResponses.length).toBeGreaterThan(0);
    });
  });
});
