# Rate Limiting Documentation

## Overview

Patchwave implements a comprehensive rate limiting system that works in both development and production environments. The system provides different rate limiting tiers for different types of operations and includes proper fallbacks for development.

## Features

- **Development Fallback**: In-memory rate limiting for development without Redis
- **Production Redis**: Upstash Redis for production rate limiting
- **Multiple Tiers**: Different rate limits for different operation types
- **IP-based Limiting**: Rate limiting by IP address
- **User-based Limiting**: Rate limiting by authenticated user
- **tRPC Integration**: Built-in rate limiting middleware for tRPC procedures
- **Next.js Middleware**: Rate limiting for Next.js API routes
- **Monitoring**: Rate limit headers and analytics

## Rate Limiting Tiers

| Tier             | Requests | Window     | Use Case                                   |
| ---------------- | -------- | ---------- | ------------------------------------------ |
| `PUBLIC`         | 10       | 10 seconds | Public endpoints, unauthenticated requests |
| `AUTHENTICATED`  | 50       | 10 seconds | Authenticated user endpoints               |
| `ADMIN`          | 100      | 10 seconds | Admin-only endpoints                       |
| `FILE_UPLOAD`    | 5        | 1 minute   | File upload operations                     |
| `PASSWORD_RESET` | 3        | 1 hour     | Password reset, login, registration        |

## Usage

### tRPC Procedures

```typescript
import {
  rateLimitProcedure,
  authenticatedRateLimitProcedure,
  fileUploadRateLimitProcedure,
} from "@/lib/trpc";

// Public endpoint with rate limiting
export const publicRouter = router({
  getPublicData: rateLimitProcedure.query(async ({ ctx }) => {
    // Your logic here
  }),
});

// Authenticated endpoint with higher limits
export const userRouter = router({
  getUserData: authenticatedRateLimitProcedure.query(async ({ ctx }) => {
    // Your logic here
  }),
});

// File upload with strict limits
export const uploadRouter = router({
  uploadFile: fileUploadRateLimitProcedure.mutation(async ({ ctx, input }) => {
    // Your upload logic here
  }),
});
```

### Next.js API Routes

```typescript
import { withRateLimit, withIPRateLimit } from "@/lib/middleware";
import { RateLimitTier } from "@/lib/rate-limit";

// Basic rate limiting
export default withRateLimit(RateLimitTier.PUBLIC)(async req => {
  return NextResponse.json({ data: "Hello World" });
});

// IP-based rate limiting
export default withIPRateLimit(RateLimitTier.AUTHENTICATED)(async req => {
  return NextResponse.json({ data: "Protected data" });
});
```

### Custom Rate Limiting

```typescript
import { createRateLimitMiddleware, RateLimitTier } from "@/lib/rate-limit";

// Create custom rate limiter
const customRateLimit = createRateLimitMiddleware(RateLimitTier.FILE_UPLOAD);

// Use in your code
const result = await customRateLimit("user-123");
if (!result.success) {
  throw new Error("Rate limit exceeded");
}
```

## Configuration

### Environment Variables

```bash
# Production Redis (required for production)
UPSTASH_REDIS_REST_URL=your_redis_url
UPSTASH_REDIS_REST_TOKEN=your_redis_token

# Development (optional - uses in-memory fallback)
NODE_ENV=development
```

### Development vs Production

- **Development**: Uses in-memory rate limiting, no Redis required
- **Production**: Uses Upstash Redis for distributed rate limiting

## Rate Limit Headers

All rate-limited responses include standard headers:

```
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 5
X-RateLimit-Reset: 2024-01-01T12:00:00.000Z
Retry-After: 30
```

## Error Handling

Rate limit errors return HTTP 429 with JSON response:

```json
{
  "error": "Rate limit exceeded",
  "message": "Too many requests. Try again in 30 seconds.",
  "retryAfter": 30
}
```

## Monitoring

### Rate Limit Analytics

In production, rate limiting includes analytics:

- Request counts per identifier
- Rate limit hit tracking
- Performance metrics
- User behavior analysis

### Logging

Rate limit events are logged with context:

```typescript
// Rate limit hit
console.warn("Rate limit exceeded", {
  identifier: "user-123",
  tier: "authenticated",
  limit: 50,
  remaining: 0,
  reset: "2024-01-01T12:00:00.000Z",
});
```

## Testing

Run the rate limiting tests:

```bash
npm test -- rate-limit
npm test -- middleware
```

### Test Coverage

- Development fallback functionality
- Production Redis integration
- Different rate limiting tiers
- Error handling and edge cases
- Performance under load
- Middleware integration

## Best Practices

### 1. Choose Appropriate Tiers

- Use `PUBLIC` for unauthenticated endpoints
- Use `AUTHENTICATED` for user-specific operations
- Use `FILE_UPLOAD` for file operations
- Use `PASSWORD_RESET` for sensitive auth operations

### 2. Handle Rate Limit Errors

```typescript
try {
  const result = await api.getData();
  return result;
} catch (error) {
  if (error.code === "TOO_MANY_REQUESTS") {
    // Show user-friendly message
    return { error: "Please wait before making another request" };
  }
  throw error;
}
```

### 3. Use Appropriate Identifiers

- Use user ID for user-specific operations
- Use IP address for IP-based limiting
- Use session ID for session-based limiting

### 4. Monitor Rate Limit Usage

- Track rate limit hits in your monitoring
- Set up alerts for unusual patterns
- Monitor Redis performance in production

## Troubleshooting

### Common Issues

1. **Rate limiting not working in development**
   - Check that `NODE_ENV=development`
   - Verify in-memory fallback is being used

2. **Redis connection errors in production**
   - Verify `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`
   - Check Redis service status
   - Review error logs for connection issues

3. **Rate limits too strict/lenient**
   - Adjust tier configurations in `rate-limit.ts`
   - Consider different limits for different user types
   - Monitor actual usage patterns

### Debug Mode

Enable debug logging:

```typescript
// In your environment
DEBUG_RATE_LIMIT = true;
```

This will log all rate limiting decisions and Redis operations.

## Security Considerations

1. **IP Spoofing**: Use `x-forwarded-for` header carefully
2. **User Identification**: Ensure user IDs are properly validated
3. **Redis Security**: Use secure Redis connections in production
4. **Rate Limit Bypass**: Monitor for attempts to bypass rate limiting

## Performance

- **Memory Usage**: In-memory fallback uses minimal memory
- **Redis Performance**: Upstash Redis provides sub-millisecond latency
- **Concurrent Requests**: System handles high concurrency efficiently
- **Window Management**: Sliding window algorithm for accurate limiting
