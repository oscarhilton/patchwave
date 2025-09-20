import { z } from "zod";

export const createNodeSchema = z.object({
  graphId: z.string(),
  type: z.string().min(1),
  data: z.record(z.any()),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
});

export const updateNodeSchema = z.object({
  id: z.string(),
  type: z.string().min(1).optional(),
  data: z.record(z.any()).optional(),
  position: z
    .object({
      x: z.number(),
      y: z.number(),
    })
    .optional(),
});

export const getNodeSchema = z.object({
  id: z.string(),
});

export const deleteNodeSchema = z.object({
  id: z.string(),
});

export const listNodesSchema = z.object({
  graphId: z.string(),
  limit: z.number().min(1).max(100).default(10),
  offset: z.number().min(0).default(0),
});

export type CreateNodeInput = z.infer<typeof createNodeSchema>;
export type UpdateNodeInput = z.infer<typeof updateNodeSchema>;
export type GetNodeInput = z.infer<typeof getNodeSchema>;
export type DeleteNodeInput = z.infer<typeof deleteNodeSchema>;
export type ListNodesInput = z.infer<typeof listNodesSchema>;
