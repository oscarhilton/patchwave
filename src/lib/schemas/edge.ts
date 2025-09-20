import { z } from "zod";

export const createEdgeSchema = z.object({
  graphId: z.string(),
  sourceNodeId: z.string(),
  targetNodeId: z.string(),
  type: z.string().min(1),
  data: z.record(z.any()).optional(),
});

export const updateEdgeSchema = z.object({
  id: z.string(),
  type: z.string().min(1).optional(),
  data: z.record(z.any()).optional(),
});

export const getEdgeSchema = z.object({
  id: z.string(),
});

export const deleteEdgeSchema = z.object({
  id: z.string(),
});

export const listEdgesSchema = z.object({
  graphId: z.string(),
  limit: z.number().min(1).max(100).default(10),
  offset: z.number().min(0).default(0),
});

export type CreateEdgeInput = z.infer<typeof createEdgeSchema>;
export type UpdateEdgeInput = z.infer<typeof updateEdgeSchema>;
export type GetEdgeInput = z.infer<typeof getEdgeSchema>;
export type DeleteEdgeInput = z.infer<typeof deleteEdgeSchema>;
export type ListEdgesInput = z.infer<typeof listEdgesSchema>;
