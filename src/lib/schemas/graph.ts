import { z } from "zod";

export const createGraphSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  isPublic: z.boolean().default(false),
});

export const updateGraphSchema = z.object({
  id: z.string(),
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  isPublic: z.boolean().optional(),
});

export const getGraphSchema = z.object({
  id: z.string(),
});

export const deleteGraphSchema = z.object({
  id: z.string(),
});

export const listGraphsSchema = z.object({
  limit: z.number().min(1).max(100).default(10),
  offset: z.number().min(0).default(0),
  isPublic: z.boolean().optional(),
});

export type CreateGraphInput = z.infer<typeof createGraphSchema>;
export type UpdateGraphInput = z.infer<typeof updateGraphSchema>;
export type GetGraphInput = z.infer<typeof getGraphSchema>;
export type DeleteGraphInput = z.infer<typeof deleteGraphSchema>;
export type ListGraphsInput = z.infer<typeof listGraphsSchema>;
