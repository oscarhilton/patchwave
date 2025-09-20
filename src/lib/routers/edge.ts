import { router, protectedProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";
import {
  createEdgeSchema,
  updateEdgeSchema,
  getEdgeSchema,
  deleteEdgeSchema,
  listEdgesSchema,
} from "../schemas/edge";
import { prisma } from "../prisma";

export const edgeRouter = router({
  create: protectedProcedure
    .input(createEdgeSchema)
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

        // Check if both nodes exist and belong to the graph
        const [sourceNode, targetNode] = await Promise.all([
          prisma.node.findFirst({
            where: { id: input.sourceNodeId, graphId: input.graphId },
          }),
          prisma.node.findFirst({
            where: { id: input.targetNodeId, graphId: input.graphId },
          }),
        ]);

        if (!sourceNode) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Source node not found",
          });
        }

        if (!targetNode) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Target node not found",
          });
        }

        // Check if edge already exists
        const existingEdge = await prisma.edge.findFirst({
          where: {
            sourceNodeId: input.sourceNodeId,
            targetNodeId: input.targetNodeId,
          },
        });

        if (existingEdge) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Edge already exists between these nodes",
          });
        }

        // Create edge
        const edge = await prisma.edge.create({
          data: {
            graphId: input.graphId,
            sourceNodeId: input.sourceNodeId,
            targetNodeId: input.targetNodeId,
            type: input.type,
            data: JSON.stringify(input.data || {}),
            label: input.data?.label || `${input.type} connection`,
          },
        });

        return {
          id: edge.id,
          graphId: edge.graphId,
          sourceNodeId: edge.sourceNodeId,
          targetNodeId: edge.targetNodeId,
          type: edge.type,
          data: JSON.parse(edge.data || "{}"),
          label: edge.label,
          createdAt: edge.createdAt,
          updatedAt: edge.updatedAt,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create edge",
          cause: error,
        });
      }
    }),

  get: protectedProcedure.input(getEdgeSchema).query(async ({ input, ctx }) => {
    try {
      const edge = await prisma.edge.findUnique({
        where: { id: input.id },
        include: {
          graph: {
            include: {
              collaborators: true,
            },
          },
        },
      });

      if (!edge) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Edge not found",
        });
      }

      // Check if user has access to the edge's graph
      const hasAccess = 
        edge.graph.userId === ctx.user!.id || 
        edge.graph.isPublic || 
        edge.graph.collaborators.some(collab => collab.userId === ctx.user!.id) ||
        ctx.user!.role === "admin";

      if (!hasAccess) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You don't have access to this edge",
        });
      }

      return {
        id: edge.id,
        graphId: edge.graphId,
        sourceNodeId: edge.sourceNodeId,
        targetNodeId: edge.targetNodeId,
        type: edge.type,
        data: JSON.parse(edge.data || "{}"),
        label: edge.label,
        createdAt: edge.createdAt,
        updatedAt: edge.updatedAt,
      };
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error;
      }
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to retrieve edge",
        cause: error,
      });
    }
  }),

  update: protectedProcedure
    .input(updateEdgeSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const edge = await prisma.edge.findUnique({
          where: { id: input.id },
          include: {
            graph: {
              include: {
                collaborators: true,
              },
            },
          },
        });

        if (!edge) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Edge not found",
          });
        }

        // Check if user has access to the edge's graph
        const hasAccess = 
          edge.graph.userId === ctx.user!.id || 
          edge.graph.collaborators.some(collab => 
            collab.userId === ctx.user!.id && 
            (collab.role === "editor" || collab.role === "admin")
          ) ||
          ctx.user!.role === "admin";

        if (!hasAccess) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You don't have permission to update this edge",
          });
        }

        // Update edge
        const updatedEdge = await prisma.edge.update({
          where: { id: input.id },
          data: {
            ...(input.type && { type: input.type }),
            ...(input.data && { data: JSON.stringify(input.data) }),
            ...(input.data?.label && { label: input.data.label }),
          },
        });

        return {
          id: updatedEdge.id,
          graphId: updatedEdge.graphId,
          sourceNodeId: updatedEdge.sourceNodeId,
          targetNodeId: updatedEdge.targetNodeId,
          type: updatedEdge.type,
          data: JSON.parse(updatedEdge.data || "{}"),
          label: updatedEdge.label,
          createdAt: updatedEdge.createdAt,
          updatedAt: updatedEdge.updatedAt,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update edge",
          cause: error,
        });
      }
    }),

  delete: protectedProcedure
    .input(deleteEdgeSchema)
    .mutation(async ({ input, ctx }) => {
      // TODO: Implement edge deletion with database
      // Check if user has access to the edge's graph
      return {
        success: true,
        deletedAt: new Date(),
      };
    }),

  list: protectedProcedure
    .input(listEdgesSchema)
    .query(async ({ input, ctx }) => {
      // TODO: Implement edge listing from database
      // Check if user has access to the graph
      return {
        edges: [
          {
            id: "edge_1",
            graphId: input.graphId,
            sourceNodeId: "node_1",
            targetNodeId: "node_2",
            type: "connection",
            data: {},
            userId: ctx.user!.id,
            createdAt: new Date(),
          },
        ],
        total: 1,
        limit: input.limit,
        offset: input.offset,
      };
    }),
});
