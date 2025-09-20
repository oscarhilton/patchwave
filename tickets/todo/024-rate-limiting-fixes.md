# 024: Rate Limiting Configuration Fixes

**Priority:** P1 (High)  
**ICE Score:** 8/10 (Impact: 8, Confidence: 9, Ease: 6)  
**Phase:** Foundation

## Overview

Fix rate limiting configuration to work in both development and production environments. Currently requires Upstash Redis but has no fallback for development.

## Acceptance Criteria

- [ ] Add development fallback for rate limiting
- [ ] Add production Redis configuration
- [ ] Add rate limiting middleware
- [ ] Add rate limiting tests
- [ ] Add rate limiting documentation
- [ ] Add rate limiting monitoring

## Technical Requirements

- Upstash Redis for production
- In-memory fallback for development
- Rate limiting middleware
- Proper error handling
- Monitoring and logging

## Success Metric

**Rate limiting working** in both development and production

## Owner

**Backend Developer** - @oscar

## ETA

**1 day**

## Next Steps

1. Add development fallback
2. Configure production Redis
3. Add rate limiting middleware
4. Add tests
5. Add monitoring
6. Update documentation

## Dependencies

- 023: Environment Configuration
- 004: API Gateway & tRPC

## Notes

Rate limiting is important for API security but shouldn't block development. Need proper fallback.

## Current Issues

- Requires Upstash Redis but no fallback
- Will fail in development without Redis
- No rate limiting middleware
- No monitoring or logging
- No tests

## Files to Update

- `src/lib/rate-limit.ts`
- `src/lib/trpc.ts`
- `src/lib/middleware.ts` (new)
- `src/lib/__tests__/rate-limit.test.ts` (new)

## Implementation Details

### Development Fallback

```typescript
// In-memory rate limiting for development
const memoryRateLimit = new Map<string, { count: number; resetTime: number }>();

export const devRateLimit = {
  limit: async (identifier: string) => {
    const now = Date.now();
    const windowMs = 10 * 1000; // 10 seconds
    const max = 10; // 10 requests per window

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
```

### Production Configuration

```typescript
// Upstash Redis for production
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export const prodRateLimit = new Ratelimit({
  redis: redis,
  limiter: Ratelimit.slidingWindow(10, "10 s"),
  analytics: true,
  prefix: "patchwave",
});
```

### Rate Limiting Middleware

- Different limits for different operations
- User-based rate limiting
- IP-based rate limiting
- Proper error responses
- Rate limit headers

### Rate Limiting Tiers

- **Public endpoints**: 10 requests per 10 seconds
- **Authenticated endpoints**: 50 requests per 10 seconds
- **Admin endpoints**: 100 requests per 10 seconds
- **File uploads**: 5 requests per minute
- **Password reset**: 3 requests per hour

### Monitoring

- Rate limit hit tracking
- User behavior analysis
- Abuse detection
- Performance metrics
