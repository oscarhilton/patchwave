import { router, protectedProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";
import { prisma } from "../prisma";
import {
  createGraphSchema,
  updateGraphSchema,
  getGraphSchema,
  deleteGraphSchema,
  listGraphsSchema,
} from "../schemas/graph";

export const graphRouter = router({
  create: protectedProcedure
    .input(createGraphSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const graph = await prisma.graph.create({
          data: {
            ownerId: ctx.user!.id,
            name: input.name,
            description: input.description || null,
            isPublic: input.isPublic,
            nodes: [],
            edges: [],
            meta: {},
            tags: [],
          },
        });

        return {
          id: graph.id,
          name: graph.name,
          description: graph.description,
          isPublic: graph.isPublic,
          ownerId: graph.ownerId,
          nodes: graph.nodes,
          edges: graph.edges,
          meta: graph.meta,
          tags: graph.tags,
          createdAt: graph.createdAt,
          updatedAt: graph.updatedAt,
          version: graph.version,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create graph",
          cause: error,
        });
      }
    }),

  get: protectedProcedure
    .input(getGraphSchema)
    .query(async ({ input, ctx }) => {
      try {
        const graph = await prisma.graph.findUnique({
          where: { id: input.id },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                displayName: true,
                avatarUrl: true,
              },
            },
            collaborators: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                    displayName: true,
                    avatarUrl: true,
                  },
                },
              },
            },
          },
        });

        if (!graph) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Graph not found",
          });
        }

        // Check if user has access to the graph
        const hasAccess =
          graph.ownerId === ctx.user!.id ||
          graph.isPublic ||
          graph.collaborators.some(collab => collab.userId === ctx.user!.id) ||
          ctx.user!.role === "admin";

        if (!hasAccess) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You don't have access to this graph",
          });
        }

        return {
          id: graph.id,
          name: graph.name,
          description: graph.description,
          isPublic: graph.isPublic,
          ownerId: graph.ownerId,
          nodes: graph.nodes,
          edges: graph.edges,
          meta: graph.meta,
          tags: graph.tags,
          createdAt: graph.createdAt,
          updatedAt: graph.updatedAt,
          version: graph.version,
          owner: graph.user,
          collaborators: graph.collaborators.map(collab => ({
            id: collab.id,
            role: collab.role,
            addedAt: collab.addedAt,
            user: collab.user,
          })),
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to retrieve graph",
          cause: error,
        });
      }
    }),

  update: protectedProcedure
    .input(updateGraphSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        // Check if graph exists and user has permission to update
        const existingGraph = await prisma.graph.findUnique({
          where: { id: input.id },
          include: {
            collaborators: true,
          },
        });

        if (!existingGraph) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Graph not found",
          });
        }

        // Check if user owns the graph or is a collaborator with edit permissions
        const canEdit =
          existingGraph.ownerId === ctx.user!.id ||
          existingGraph.collaborators.some(
            collab =>
              collab.userId === ctx.user!.id &&
              (collab.role === "editor" || collab.role === "admin")
          ) ||
          ctx.user!.role === "admin";

        if (!canEdit) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You don't have permission to update this graph",
          });
        }

        // Update graph
        const updatedGraph = await prisma.graph.update({
          where: { id: input.id },
          data: {
            ...(input.name && { name: input.name }),
            ...(input.description !== undefined && {
              description: input.description,
            }),
            ...(input.isPublic !== undefined && { isPublic: input.isPublic }),
            version: { increment: 1 },
          },
        });

        return {
          id: updatedGraph.id,
          name: updatedGraph.name,
          description: updatedGraph.description,
          isPublic: updatedGraph.isPublic,
          ownerId: updatedGraph.ownerId,
          nodes: updatedGraph.nodes,
          edges: updatedGraph.edges,
          meta: updatedGraph.meta,
          tags: updatedGraph.tags,
          createdAt: updatedGraph.createdAt,
          updatedAt: updatedGraph.updatedAt,
          version: updatedGraph.version,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update graph",
          cause: error,
        });
      }
    }),

  delete: protectedProcedure
    .input(deleteGraphSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        // Check if graph exists and user has permission to delete
        const existingGraph = await prisma.graph.findUnique({
          where: { id: input.id },
        });

        if (!existingGraph) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Graph not found",
          });
        }

        // Check if user owns the graph or is admin
        const canDelete =
          existingGraph.ownerId === ctx.user!.id || ctx.user!.role === "admin";

        if (!canDelete) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You don't have permission to delete this graph",
          });
        }

        // Delete graph (cascade will handle related records)
        await prisma.graph.delete({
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
          message: "Failed to delete graph",
          cause: error,
        });
      }
    }),

  list: protectedProcedure
    .input(listGraphsSchema)
    .query(async ({ input, ctx }) => {
      try {
        // Build where clause for filtering
        const whereClause = {
          OR: [
            { ownerId: ctx.user!.id }, // User's own graphs
            { isPublic: true }, // Public graphs
            {
              collaborators: {
                some: {
                  userId: ctx.user!.id,
                },
              },
            }, // Graphs user collaborates on
          ],
        };

        // Add public filter if specified
        if (input.isPublic !== undefined) {
          whereClause.AND = [{ isPublic: input.isPublic }];
        }

        // Get total count
        const total = await prisma.graph.count({
          where: whereClause,
        });

        // Get graphs with pagination
        const graphs = await prisma.graph.findMany({
          where: whereClause,
          include: {
            user: {
              select: {
                id: true,
                username: true,
                displayName: true,
                avatarUrl: true,
              },
            },
            collaborators: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                    displayName: true,
                    avatarUrl: true,
                  },
                },
              },
            },
          },
          orderBy: {
            updatedAt: "desc",
          },
          take: input.limit,
          skip: input.offset,
        });

        return {
          graphs: graphs.map(graph => ({
            id: graph.id,
            name: graph.name,
            description: graph.description,
            isPublic: graph.isPublic,
            ownerId: graph.ownerId,
            nodes: graph.nodes,
            edges: graph.edges,
            meta: graph.meta,
            tags: graph.tags,
            createdAt: graph.createdAt,
            updatedAt: graph.updatedAt,
            version: graph.version,
            owner: graph.user,
            collaborators: graph.collaborators.map(collab => ({
              id: collab.id,
              role: collab.role,
              addedAt: collab.addedAt,
              user: collab.user,
            })),
          })),
          total,
          limit: input.limit,
          offset: input.offset,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to list graphs",
          cause: error,
        });
      }
    }),
});
