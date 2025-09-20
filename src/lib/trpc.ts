import { initTRPC, TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCNext } from "@trpc/next";
import { httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import {
  rateLimit,
  strictRateLimit,
  RateLimitTier,
  createRateLimitMiddleware,
  isRateLimited,
  getRateLimitHeaders,
  getRetryAfter,
} from "./rate-limit";
import { handleError, logError } from "./error-handler";

// Create context type
export interface Context {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

// Create tRPC instance
const t = initTRPC.context<Context>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof z.ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

// Base router and procedure helpers
export const router = t.router;
export const publicProcedure = t.procedure;

// Protected procedure that requires authentication
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user, // user is now guaranteed to be non-null
    },
  });
});

// Rate limiting middleware factory
export const createRateLimitProcedure = (
  tier: RateLimitTier = RateLimitTier.PUBLIC
) => {
  return t.procedure.use(async ({ ctx, next }) => {
    const identifier = ctx.user?.id || "anonymous";
    const rateLimitMiddleware = createRateLimitMiddleware(tier);
    const result = await rateLimitMiddleware(identifier);

    if (isRateLimited(result)) {
      throw new TRPCError({
        code: "TOO_MANY_REQUESTS",
        message: `Rate limit exceeded. Try again in ${getRetryAfter(result)} seconds.`,
        cause: {
          rateLimitHeaders: getRateLimitHeaders(result),
          retryAfter: getRetryAfter(result),
        },
      });
    }

    return next({ ctx });
  });
};

// Rate limiting middleware for different tiers
export const rateLimitProcedure = createRateLimitProcedure(
  RateLimitTier.PUBLIC
);
export const authenticatedRateLimitProcedure = createRateLimitProcedure(
  RateLimitTier.AUTHENTICATED
);
export const adminRateLimitProcedure = createRateLimitProcedure(
  RateLimitTier.ADMIN
);
export const fileUploadRateLimitProcedure = createRateLimitProcedure(
  RateLimitTier.FILE_UPLOAD
);
export const passwordResetRateLimitProcedure = createRateLimitProcedure(
  RateLimitTier.PASSWORD_RESET
);

// Legacy rate limiting middleware for backward compatibility
export const strictRateLimitProcedure = createRateLimitProcedure(
  RateLimitTier.AUTHENTICATED
);

// Error handling middleware
export const errorHandlingProcedure = t.procedure.use(async ({ ctx, next }) => {
  try {
    return await next({ ctx });
  } catch (error) {
    logError(error, { userId: ctx.user?.id });
    throw handleError(error);
  }
});

// Export the tRPC instance
export { t };
