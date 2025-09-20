import { router, protectedProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";
import {
  createNodeSchema,
  updateNodeSchema,
  getNodeSchema,
  deleteNodeSchema,
  listNodesSchema,
} from "../schemas/node";

export const nodeRouter = router({
  create: protectedProcedure
    .input(createNodeSchema)
    .mutation(async ({ input, ctx }) => {
      // TODO: Implement node creation with database
      // Check if user has access to the graph
      return {
        id: "node_" + Math.random().toString(36).substr(2, 9),
        graphId: input.graphId,
        type: input.type,
        data: input.data,
        position: input.position,
        userId: ctx.user!.id,
        createdAt: new Date(),
      };
    }),

  get: protectedProcedure.input(getNodeSchema).query(async ({ input, ctx }) => {
    // TODO: Implement node retrieval from database
    // Check if user has access to the node's graph
    return {
      id: input.id,
      graphId: "graph_1",
      type: "text",
      data: { content: "Hello World" },
      position: { x: 100, y: 100 },
      userId: ctx.user!.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }),

  update: protectedProcedure
    .input(updateNodeSchema)
    .mutation(async ({ input, ctx }) => {
      // TODO: Implement node update with database
      // Check if user has access to the node's graph
      return {
        id: input.id,
        graphId: "graph_1",
        type: input.type || "text",
        data: input.data || { content: "Hello World" },
        position: input.position || { x: 100, y: 100 },
        userId: ctx.user!.id,
        updatedAt: new Date(),
      };
    }),

  delete: protectedProcedure
    .input(deleteNodeSchema)
    .mutation(async ({ input, ctx }) => {
      // TODO: Implement node deletion with database
      // Check if user has access to the node's graph
      return {
        success: true,
        deletedAt: new Date(),
      };
    }),

  list: protectedProcedure
    .input(listNodesSchema)
    .query(async ({ input, ctx }) => {
      // TODO: Implement node listing from database
      // Check if user has access to the graph
      return {
        nodes: [
          {
            id: "node_1",
            graphId: input.graphId,
            type: "text",
            data: { content: "Node 1" },
            position: { x: 100, y: 100 },
            userId: ctx.user!.id,
            createdAt: new Date(),
          },
          {
            id: "node_2",
            graphId: input.graphId,
            type: "image",
            data: { src: "image.jpg" },
            position: { x: 200, y: 200 },
            userId: ctx.user!.id,
            createdAt: new Date(),
          },
        ],
        total: 2,
        limit: input.limit,
        offset: input.offset,
      };
    }),
});
