import { initTRPC, TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCNext } from "@trpc/next";
import { httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import { rateLimit, strictRateLimit } from "./rate-limit";
import { handleError, logError } from "./error-handler";

// Create context type
export interface Context {
  user?: {
    id: string;
    email: string;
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

// Rate limiting middleware
export const rateLimitProcedure = t.procedure.use(async ({ ctx, next }) => {
  const identifier = ctx.user?.id || "anonymous";
  const { success, limit, reset, remaining } =
    await rateLimit.limit(identifier);

  if (!success) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: `Rate limit exceeded. Try again in ${Math.ceil((reset - Date.now()) / 1000)} seconds.`,
    });
  }

  return next({ ctx });
});

// Strict rate limiting middleware for sensitive operations
export const strictRateLimitProcedure = t.procedure.use(
  async ({ ctx, next }) => {
    const identifier = ctx.user?.id || "anonymous";
    const { success, limit, reset, remaining } =
      await strictRateLimit.limit(identifier);

    if (!success) {
      throw new TRPCError({
        code: "TOO_MANY_REQUESTS",
        message: `Rate limit exceeded. Try again in ${Math.ceil((reset - Date.now()) / 1000)} seconds.`,
      });
    }

    return next({ ctx });
  }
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
