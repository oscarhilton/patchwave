import { router, publicProcedure, protectedProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";
import {
  createUserSchema,
  updateUserSchema,
  getUserSchema,
  deleteUserSchema,
  listUsersSchema,
} from "../schemas/user";

export const userRouter = router({
  create: publicProcedure
    .input(createUserSchema)
    .mutation(async ({ input }) => {
      // TODO: Implement user creation with database
      // For now, return a mock response
      return {
        id: "user_" + Math.random().toString(36).substr(2, 9),
        email: input.email,
        name: input.name,
        createdAt: new Date(),
      };
    }),

  get: protectedProcedure.input(getUserSchema).query(async ({ input }) => {
    // TODO: Implement user retrieval from database
    // For now, return a mock response
    return {
      id: input.id,
      email: "user@example.com",
      name: "Test User",
      createdAt: new Date(),
    };
  }),

  update: protectedProcedure
    .input(updateUserSchema)
    .mutation(async ({ input, ctx }) => {
      // TODO: Implement user update with database
      // Check if user is updating their own profile
      if (ctx.user?.id !== input.id) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only update your own profile",
        });
      }

      return {
        id: input.id,
        email: input.email || "user@example.com",
        name: input.name || "Test User",
        updatedAt: new Date(),
      };
    }),

  delete: protectedProcedure
    .input(deleteUserSchema)
    .mutation(async ({ input, ctx }) => {
      // TODO: Implement user deletion with database
      // Check if user is deleting their own profile
      if (ctx.user?.id !== input.id) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You can only delete your own profile",
        });
      }

      return {
        success: true,
        deletedAt: new Date(),
      };
    }),

  list: protectedProcedure.input(listUsersSchema).query(async ({ input }) => {
    // TODO: Implement user listing from database
    // For now, return a mock response
    return {
      users: [
        {
          id: "user_1",
          email: "user1@example.com",
          name: "User 1",
          createdAt: new Date(),
        },
        {
          id: "user_2",
          email: "user2@example.com",
          name: "User 2",
          createdAt: new Date(),
        },
      ],
      total: 2,
      limit: input.limit,
      offset: input.offset,
    };
  }),
});
