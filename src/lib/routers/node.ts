import { router, protectedProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";
import {
  createNodeSchema,
  updateNodeSchema,
  getNodeSchema,
  deleteNodeSchema,
  listNodesSchema,
} from "../schemas/node";
import { prisma } from "../prisma";

export const nodeRouter = router({
  create: protectedProcedure
    .input(createNodeSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        // Check if graph exists and user has access
        const graph = await prisma.graph.findUnique({
          where: { id: input.graphId },
          include: {
            collaborators: true,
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
          graph.userId === ctx.user!.id || 
          graph.isPublic || 
          graph.collaborators.some(collab => collab.userId === ctx.user!.id) ||
          ctx.user!.role === "admin";

        if (!hasAccess) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You don't have access to this graph",
          });
        }

        // Create node
        const node = await prisma.node.create({
          data: {
            graphId: input.graphId,
            type: input.type,
            position: JSON.stringify(input.position),
            data: JSON.stringify(input.data),
            label: input.data.label || `${input.type} node`,
          },
        });

        return {
          id: node.id,
          graphId: node.graphId,
          type: node.type,
          data: JSON.parse(node.data || "{}"),
          position: JSON.parse(node.position),
          label: node.label,
          createdAt: node.createdAt,
          updatedAt: node.updatedAt,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create node",
          cause: error,
        });
      }
    }),

  get: protectedProcedure.input(getNodeSchema).query(async ({ input, ctx }) => {
    try {
      const node = await prisma.node.findUnique({
        where: { id: input.id },
        include: {
          graph: {
            include: {
              collaborators: true,
            },
          },
        },
      });

      if (!node) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Node not found",
        });
      }

      // Check if user has access to the node's graph
      const hasAccess = 
        node.graph.userId === ctx.user!.id || 
        node.graph.isPublic || 
        node.graph.collaborators.some(collab => collab.userId === ctx.user!.id) ||
        ctx.user!.role === "admin";

      if (!hasAccess) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You don't have access to this node",
        });
      }

      return {
        id: node.id,
        graphId: node.graphId,
        type: node.type,
        data: JSON.parse(node.data || "{}"),
        position: JSON.parse(node.position),
        label: node.label,
        createdAt: node.createdAt,
        updatedAt: node.updatedAt,
      };
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error;
      }
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to retrieve node",
        cause: error,
      });
    }
  }),

  update: protectedProcedure
    .input(updateNodeSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const node = await prisma.node.findUnique({
          where: { id: input.id },
          include: {
            graph: {
              include: {
                collaborators: true,
              },
            },
          },
        });

        if (!node) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Node not found",
          });
        }

        // Check if user has access to the node's graph
        const hasAccess = 
          node.graph.userId === ctx.user!.id || 
          node.graph.collaborators.some(collab => 
            collab.userId === ctx.user!.id && 
            (collab.role === "editor" || collab.role === "admin")
          ) ||
          ctx.user!.role === "admin";

        if (!hasAccess) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You don't have permission to update this node",
          });
        }

        // Update node
        const updatedNode = await prisma.node.update({
          where: { id: input.id },
          data: {
            ...(input.type && { type: input.type }),
            ...(input.data && { data: JSON.stringify(input.data) }),
            ...(input.position && { position: JSON.stringify(input.position) }),
            ...(input.data?.label && { label: input.data.label }),
          },
        });

        return {
          id: updatedNode.id,
          graphId: updatedNode.graphId,
          type: updatedNode.type,
          data: JSON.parse(updatedNode.data || "{}"),
          position: JSON.parse(updatedNode.position),
          label: updatedNode.label,
          createdAt: updatedNode.createdAt,
          updatedAt: updatedNode.updatedAt,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update node",
          cause: error,
        });
      }
    }),

  delete: protectedProcedure
    .input(deleteNodeSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const node = await prisma.node.findUnique({
          where: { id: input.id },
          include: {
            graph: {
              include: {
                collaborators: true,
              },
            },
          },
        });

        if (!node) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Node not found",
          });
        }

        // Check if user has access to the node's graph
        const hasAccess = 
          node.graph.userId === ctx.user!.id || 
          node.graph.collaborators.some(collab => 
            collab.userId === ctx.user!.id && 
            (collab.role === "editor" || collab.role === "admin")
          ) ||
          ctx.user!.role === "admin";

        if (!hasAccess) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You don't have permission to delete this node",
          });
        }

        // Delete node (cascade will handle related edges)
        await prisma.node.delete({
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
          message: "Failed to delete node",
          cause: error,
        });
      }
    }),

  list: protectedProcedure
    .input(listNodesSchema)
    .query(async ({ input, ctx }) => {
      try {
        // Check if graph exists and user has access
        const graph = await prisma.graph.findUnique({
          where: { id: input.graphId },
          include: {
            collaborators: true,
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
          graph.userId === ctx.user!.id || 
          graph.isPublic || 
          graph.collaborators.some(collab => collab.userId === ctx.user!.id) ||
          ctx.user!.role === "admin";

        if (!hasAccess) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You don't have access to this graph",
          });
        }

        // Get total count
        const total = await prisma.node.count({
          where: { graphId: input.graphId },
        });

        // Get nodes with pagination
        const nodes = await prisma.node.findMany({
          where: { graphId: input.graphId },
          orderBy: {
            createdAt: "desc",
          },
          take: input.limit,
          skip: input.offset,
        });

        return {
          nodes: nodes.map(node => ({
            id: node.id,
            graphId: node.graphId,
            type: node.type,
            data: JSON.parse(node.data || "{}"),
            position: JSON.parse(node.position),
            label: node.label,
            createdAt: node.createdAt,
            updatedAt: node.updatedAt,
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
          message: "Failed to list nodes",
          cause: error,
        });
      }
    }),
});
