import { router, publicProcedure, protectedProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";
import { prisma } from "../prisma";
import {
  createUserSchema,
  updateUserSchema,
  getUserSchema,
  deleteUserSchema,
  listUsersSchema,
} from "../schemas/user";
import {
  createUserWithPassword,
  isEmailValid,
  isPasswordStrong,
  isUsernameValid,
} from "../auth-utils";

export const userRouter = router({
  create: publicProcedure
    .input(createUserSchema)
    .mutation(async ({ input }) => {
      try {
        // Validate email format
        if (!isEmailValid(input.email)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid email format",
          });
        }

        // Validate password strength
        const passwordValidation = isPasswordStrong(input.password);
        if (!passwordValidation.isValid) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `Password validation failed: ${passwordValidation.errors.join(", ")}`,
          });
        }

        // Generate username from email if not provided
        const username = input.email.split("@")[0];
        const usernameValidation = isUsernameValid(username);
        if (!usernameValidation.isValid) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `Username validation failed: ${usernameValidation.errors.join(", ")}`,
          });
        }

        // Check if user already exists
        const existingUser = await prisma.user.findFirst({
          where: {
            OR: [{ email: input.email }, { username: username }],
          },
        });

        if (existingUser) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "User with this email or username already exists",
          });
        }

        // Create user with password
        const user = await createUserWithPassword({
          email: input.email,
          username: username,
          displayName: input.name,
          password: input.password,
          role: "viewer",
        });

        return {
          id: user.id,
          email: user.email,
          username: user.username,
          displayName: user.displayName,
          role: user.role,
          createdAt: user.createdAt,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create user",
          cause: error,
        });
      }
    }),

  get: protectedProcedure.input(getUserSchema).query(async ({ input, ctx }) => {
    try {
      // Check if user is requesting their own profile or is admin
      if (ctx.user?.id !== input.id && ctx.user?.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only view your own profile",
        });
      }

      const user = await prisma.user.findUnique({
        where: { id: input.id },
        select: {
          id: true,
          email: true,
          username: true,
          displayName: true,
          avatarUrl: true,
          role: true,
          preferences: true,
          subscription: true,
          createdAt: true,
          lastLoginAt: true,
          isActive: true,
        },
      });

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      return {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        role: user.role,
        preferences: user.preferences,
        subscription: user.subscription,
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt,
        isActive: user.isActive,
      };
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error;
      }
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to retrieve user",
        cause: error,
      });
    }
  }),

  update: protectedProcedure
    .input(updateUserSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        // Check if user is updating their own profile or is admin
        if (ctx.user?.id !== input.id && ctx.user?.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only update your own profile",
          });
        }

        // Check if user exists
        const existingUser = await prisma.user.findUnique({
          where: { id: input.id },
        });

        if (!existingUser) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "User not found",
          });
        }

        // Validate email if provided
        if (input.email && !isEmailValid(input.email)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid email format",
          });
        }

        // Check if email is already taken by another user
        if (input.email && input.email !== existingUser.email) {
          const emailTaken = await prisma.user.findFirst({
            where: {
              email: input.email,
              id: { not: input.id },
            },
          });

          if (emailTaken) {
            throw new TRPCError({
              code: "CONFLICT",
              message: "Email is already taken by another user",
            });
          }
        }

        // Update user
        const updatedUser = await prisma.user.update({
          where: { id: input.id },
          data: {
            ...(input.email && { email: input.email }),
            ...(input.name && { displayName: input.name }),
          },
          select: {
            id: true,
            email: true,
            username: true,
            displayName: true,
            avatarUrl: true,
            role: true,
            preferences: true,
            subscription: true,
            createdAt: true,
            lastLoginAt: true,
            isActive: true,
          },
        });

        return {
          id: updatedUser.id,
          email: updatedUser.email,
          username: updatedUser.username,
          displayName: updatedUser.displayName,
          avatarUrl: updatedUser.avatarUrl,
          role: updatedUser.role,
          preferences: updatedUser.preferences,
          subscription: updatedUser.subscription,
          createdAt: updatedUser.createdAt,
          lastLoginAt: updatedUser.lastLoginAt,
          isActive: updatedUser.isActive,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update user",
          cause: error,
        });
      }
    }),

  delete: protectedProcedure
    .input(deleteUserSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        // Check if user is deleting their own profile or is admin
        if (ctx.user?.id !== input.id && ctx.user?.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only delete your own profile",
          });
        }

        // Check if user exists
        const existingUser = await prisma.user.findUnique({
          where: { id: input.id },
        });

        if (!existingUser) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "User not found",
          });
        }

        // Delete user (cascade will handle related records)
        await prisma.user.delete({
          where: { id: input.id },
        });

        return {
          success: true,
          deletedAt: new Date(),
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete user",
          cause: error,
        });
      }
    }),

  list: protectedProcedure
    .input(listUsersSchema)
    .query(async ({ input, ctx }) => {
      try {
        // Only admins can list all users
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only admins can list users",
          });
        }

        // Get total count
        const total = await prisma.user.count();

        // Get users with pagination
        const users = await prisma.user.findMany({
          select: {
            id: true,
            email: true,
            username: true,
            displayName: true,
            avatarUrl: true,
            role: true,
            createdAt: true,
            lastLoginAt: true,
            isActive: true,
          },
          orderBy: {
            createdAt: "desc",
          },
          take: input.limit,
          skip: input.offset,
        });

        return {
          users: users.map(user => ({
            id: user.id,
            email: user.email,
            username: user.username,
            displayName: user.displayName,
            avatarUrl: user.avatarUrl,
            role: user.role,
            createdAt: user.createdAt,
            lastLoginAt: user.lastLoginAt,
            isActive: user.isActive,
          })),
          total,
          limit: input.limit,
          offset: input.offset,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to list users",
          cause: error,
        });
      }
    }),
});
