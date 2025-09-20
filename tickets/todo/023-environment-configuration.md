# 023: Environment Configuration & Validation

**Priority:** P0 (Critical)  
**ICE Score:** 9/10 (Impact: 9, Confidence: 9, Ease: 7)  
**Phase:** Foundation

## Overview

Add proper environment variable validation and configuration management. Currently missing validation for required environment variables which will cause runtime failures.

## Acceptance Criteria

- [ ] Create environment validation schema
- [ ] Add required environment variables
- [ ] Add environment variable validation
- [ ] Add configuration management
- [ ] Add development vs production configs
- [ ] Add environment variable documentation
- [ ] Add validation error handling

## Technical Requirements

- Zod schema for environment validation
- Type-safe environment variables
- Development and production configs
- Proper error messages for missing vars
- Environment variable documentation

## Success Metric

**All environment variables validated** with clear error messages

## Owner

**Backend Developer** - @oscar

## ETA

**1 day**

## Next Steps

1. Create environment validation schema
2. Add all required environment variables
3. Add validation on application startup
4. Create configuration management
5. Add documentation
6. Test validation

## Dependencies

- 001: Foundation Setup

## Notes

This prevents runtime failures from missing environment variables. Critical for deployment and development.

## Current Issues

- No environment variable validation
- Missing required variables
- No configuration management
- Runtime failures from missing vars
- No documentation for required vars

## Files to Create/Update

- `src/lib/env.ts` (new)
- `src/lib/config.ts` (new)
- `.env.example` (update)
- `README.md` (update)
- `DEVELOPMENT.md` (update)

## Required Environment Variables

### Database

- `DATABASE_URL` - PostgreSQL connection string
- `DIRECT_URL` - Direct database connection (for migrations)

### Authentication

- `NEXTAUTH_SECRET` - JWT secret key
- `NEXTAUTH_URL` - Application URL
- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth client secret
- `GITHUB_CLIENT_ID` - GitHub OAuth client ID
- `GITHUB_CLIENT_SECRET` - GitHub OAuth client secret
- `DISCORD_CLIENT_ID` - Discord OAuth client ID
- `DISCORD_CLIENT_SECRET` - Discord OAuth client secret

### Redis (Rate Limiting)

- `UPSTASH_REDIS_REST_URL` - Redis REST URL
- `UPSTASH_REDIS_REST_TOKEN` - Redis REST token

### Storage (Future)

- `AWS_ACCESS_KEY_ID` - AWS access key
- `AWS_SECRET_ACCESS_KEY` - AWS secret key
- `AWS_REGION` - AWS region
- `S3_BUCKET_NAME` - S3 bucket name

### Email (Future)

- `RESEND_API_KEY` - Resend API key
- `EMAIL_FROM` - From email address

## Implementation Details

### Environment Validation Schema

```typescript
const envSchema = z.object({
  // Database
  DATABASE_URL: z.string().url(),
  DIRECT_URL: z.string().url().optional(),

  // Authentication
  NEXTAUTH_SECRET: z.string().min(32),
  NEXTAUTH_URL: z.string().url(),

  // OAuth Providers
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  GITHUB_CLIENT_ID: z.string().min(1),
  GITHUB_CLIENT_SECRET: z.string().min(1),
  DISCORD_CLIENT_ID: z.string().min(1),
  DISCORD_CLIENT_SECRET: z.string().min(1),

  // Redis
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),

  // Environment
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.string().default("3000"),
});
```

### Configuration Management

- Type-safe environment variables
- Development vs production configs
- Optional vs required variables
- Clear error messages
- Validation on startup
