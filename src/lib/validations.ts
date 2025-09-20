import { z } from "zod";

// User validation schemas
export const createUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  name: z.string().min(1, "Name is required").max(100, "Name too long"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["viewer", "editor", "admin"]).default("viewer"),
});

export const updateUserSchema = z.object({
  id: z.string().uuid("Invalid user ID"),
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name too long")
    .optional(),
  email: z.string().email("Invalid email address").optional(),
  role: z.enum(["viewer", "editor", "admin"]).optional(),
});

export const getUserByIdSchema = z.object({
  id: z.string().uuid("Invalid user ID"),
});

// Graph validation schemas
export const createGraphSchema = z.object({
  name: z
    .string()
    .min(1, "Graph name is required")
    .max(100, "Graph name too long"),
  description: z.string().max(500, "Description too long").optional(),
  isPublic: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
});

export const updateGraphSchema = z.object({
  id: z.string().uuid("Invalid graph ID"),
  name: z
    .string()
    .min(1, "Graph name is required")
    .max(100, "Graph name too long")
    .optional(),
  description: z.string().max(500, "Description too long").optional(),
  isPublic: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
});

export const getGraphByIdSchema = z.object({
  id: z.string().uuid("Invalid graph ID"),
});

export const getGraphsByUserIdSchema = z.object({
  userId: z.string().uuid("Invalid user ID"),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(10),
});

// Node validation schemas
export const createNodeSchema = z.object({
  graphId: z.string().uuid("Invalid graph ID"),
  type: z.string().min(1, "Node type is required"),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  data: z.record(z.any()).optional(),
  label: z.string().optional(),
});

export const updateNodeSchema = z.object({
  id: z.string().uuid("Invalid node ID"),
  type: z.string().min(1, "Node type is required").optional(),
  position: z
    .object({
      x: z.number(),
      y: z.number(),
    })
    .optional(),
  data: z.record(z.any()).optional(),
  label: z.string().optional(),
});

export const getNodeByIdSchema = z.object({
  id: z.string().uuid("Invalid node ID"),
});

export const getNodesByGraphIdSchema = z.object({
  graphId: z.string().uuid("Invalid graph ID"),
});

// Edge validation schemas
export const createEdgeSchema = z.object({
  graphId: z.string().uuid("Invalid graph ID"),
  sourceNodeId: z.string().uuid("Invalid source node ID"),
  targetNodeId: z.string().uuid("Invalid target node ID"),
  type: z.string().optional(),
  data: z.record(z.any()).optional(),
  label: z.string().optional(),
});

export const updateEdgeSchema = z.object({
  id: z.string().uuid("Invalid edge ID"),
  type: z.string().optional(),
  data: z.record(z.any()).optional(),
  label: z.string().optional(),
});

export const getEdgeByIdSchema = z.object({
  id: z.string().uuid("Invalid edge ID"),
});

export const getEdgesByGraphIdSchema = z.object({
  graphId: z.string().uuid("Invalid graph ID"),
});

// Asset validation schemas
export const createAssetSchema = z.object({
  name: z
    .string()
    .min(1, "Asset name is required")
    .max(100, "Asset name too long"),
  type: z.enum(["audio", "image", "video", "document"]),
  size: z.number().int().positive("Asset size must be positive"),
  mimeType: z.string().min(1, "MIME type is required"),
  url: z.string().url("Invalid asset URL"),
  metadata: z.record(z.any()).optional(),
});

export const updateAssetSchema = z.object({
  id: z.string().uuid("Invalid asset ID"),
  name: z
    .string()
    .min(1, "Asset name is required")
    .max(100, "Asset name too long")
    .optional(),
  metadata: z.record(z.any()).optional(),
});

export const getAssetByIdSchema = z.object({
  id: z.string().uuid("Invalid asset ID"),
});

export const getAssetsByUserIdSchema = z.object({
  userId: z.string().uuid("Invalid user ID"),
  type: z.enum(["audio", "image", "video", "document"]).optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(10),
});

// Collaboration validation schemas
export const createCollaborationSchema = z.object({
  graphId: z.string().uuid("Invalid graph ID"),
  userId: z.string().uuid("Invalid user ID"),
  role: z.enum(["viewer", "editor"]),
});

export const updateCollaborationSchema = z.object({
  id: z.string().uuid("Invalid collaboration ID"),
  role: z.enum(["viewer", "editor"]),
});

export const getCollaborationByIdSchema = z.object({
  id: z.string().uuid("Invalid collaboration ID"),
});

export const getCollaborationsByGraphIdSchema = z.object({
  graphId: z.string().uuid("Invalid graph ID"),
});

// Pagination schema
export const paginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(10),
});

// Search schema
export const searchSchema = z.object({
  query: z.string().min(1, "Search query is required"),
  type: z.enum(["graph", "user", "asset"]).optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(10),
});

