import { NextRequest, NextResponse } from "next/server";
import {
  createRateLimitMiddleware,
  RateLimitTier,
  isRateLimited,
  getRateLimitHeaders,
  getRetryAfter,
} from "./rate-limit";

// Rate limiting middleware for Next.js API routes
export const withRateLimit = (tier: RateLimitTier = RateLimitTier.PUBLIC) => {
  return (handler: (req: NextRequest) => Promise<NextResponse>) => {
    return async (req: NextRequest): Promise<NextResponse> => {
      const identifier =
        req.headers.get("x-forwarded-for") ||
        req.headers.get("x-real-ip") ||
        "anonymous";
      const rateLimitMiddleware = createRateLimitMiddleware(tier);

      try {
        const result = await rateLimitMiddleware(identifier);

        if (isRateLimited(result)) {
          const headers = getRateLimitHeaders(result);
          const retryAfter = getRetryAfter(result);

          return new NextResponse(
            JSON.stringify({
              error: "Rate limit exceeded",
              message: `Too many requests. Try again in ${retryAfter} seconds.`,
              retryAfter,
            }),
            {
              status: 429,
              headers: {
                "Content-Type": "application/json",
                "Retry-After": retryAfter.toString(),
                ...headers,
              },
            }
          );
        }

        // Add rate limit headers to successful responses
        const response = await handler(req);
        const rateLimitHeaders = getRateLimitHeaders(result);

        Object.entries(rateLimitHeaders).forEach(([key, value]) => {
          response.headers.set(key, value);
        });

        return response;
      } catch (error) {
        console.error("Rate limiting error:", error);
        // If rate limiting fails, allow the request to proceed
        return handler(req);
      }
    };
  };
};

// IP-based rate limiting
export const withIPRateLimit = (tier: RateLimitTier = RateLimitTier.PUBLIC) => {
  return (handler: (req: NextRequest) => Promise<NextResponse>) => {
    return async (req: NextRequest): Promise<NextResponse> => {
      const ip =
        req.headers.get("x-forwarded-for") ||
        req.headers.get("x-real-ip") ||
        "unknown";
      const identifier = `ip:${ip}`;
      const rateLimitMiddleware = createRateLimitMiddleware(tier);

      try {
        const result = await rateLimitMiddleware(identifier);

        if (isRateLimited(result)) {
          const headers = getRateLimitHeaders(result);
          const retryAfter = getRetryAfter(result);

          return new NextResponse(
            JSON.stringify({
              error: "Rate limit exceeded",
              message: `Too many requests from this IP. Try again in ${retryAfter} seconds.`,
              retryAfter,
            }),
            {
              status: 429,
              headers: {
                "Content-Type": "application/json",
                "Retry-After": retryAfter.toString(),
                ...headers,
              },
            }
          );
        }

        const response = await handler(req);
        const rateLimitHeaders = getRateLimitHeaders(result);

        Object.entries(rateLimitHeaders).forEach(([key, value]) => {
          response.headers.set(key, value);
        });

        return response;
      } catch (error) {
        console.error("IP rate limiting error:", error);
        return handler(req);
      }
    };
  };
};

// User-based rate limiting (requires authentication)
export const withUserRateLimit = (
  tier: RateLimitTier = RateLimitTier.AUTHENTICATED
) => {
  return (
    handler: (req: NextRequest, userId: string) => Promise<NextResponse>
  ) => {
    return async (req: NextRequest, userId: string): Promise<NextResponse> => {
      const identifier = `user:${userId}`;
      const rateLimitMiddleware = createRateLimitMiddleware(tier);

      try {
        const result = await rateLimitMiddleware(identifier);

        if (isRateLimited(result)) {
          const headers = getRateLimitHeaders(result);
          const retryAfter = getRetryAfter(result);

          return new NextResponse(
            JSON.stringify({
              error: "Rate limit exceeded",
              message: `Too many requests. Try again in ${retryAfter} seconds.`,
              retryAfter,
            }),
            {
              status: 429,
              headers: {
                "Content-Type": "application/json",
                "Retry-After": retryAfter.toString(),
                ...headers,
              },
            }
          );
        }

        const response = await handler(req, userId);
        const rateLimitHeaders = getRateLimitHeaders(result);

        Object.entries(rateLimitHeaders).forEach(([key, value]) => {
          response.headers.set(key, value);
        });

        return response;
      } catch (error) {
        console.error("User rate limiting error:", error);
        return handler(req, userId);
      }
    };
  };
};

// Rate limiting for specific endpoints
export const endpointRateLimits = {
  // Public endpoints
  public: RateLimitTier.PUBLIC,

  // Authentication endpoints
  login: RateLimitTier.PASSWORD_RESET,
  register: RateLimitTier.PASSWORD_RESET,
  passwordReset: RateLimitTier.PASSWORD_RESET,

  // File operations
  upload: RateLimitTier.FILE_UPLOAD,
  download: RateLimitTier.AUTHENTICATED,

  // API endpoints
  api: RateLimitTier.AUTHENTICATED,
  admin: RateLimitTier.ADMIN,
} as const;

// Helper to get rate limit tier for endpoint
export const getRateLimitTierForEndpoint = (
  endpoint: string
): RateLimitTier => {
  if (
    endpoint.includes("/auth/") ||
    endpoint.includes("/login") ||
    endpoint.includes("/register")
  ) {
    return RateLimitTier.PASSWORD_RESET;
  }

  if (endpoint.includes("/upload") || endpoint.includes("/file")) {
    return RateLimitTier.FILE_UPLOAD;
  }

  if (endpoint.includes("/admin")) {
    return RateLimitTier.ADMIN;
  }

  if (endpoint.includes("/api/")) {
    return RateLimitTier.AUTHENTICATED;
  }

  return RateLimitTier.PUBLIC;
};
