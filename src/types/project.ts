import { z } from "zod";

// Project schemas (client-safe, no Prisma imports)
export const CreateProjectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
});

export const UpdateProjectSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
  nodes: z.array(z.any()).optional(),
  edges: z.array(z.any()).optional(),
  meta: z.record(z.any()).optional(),
});

export const ProjectFiltersSchema = z.object({
  search: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isPublic: z.boolean().optional(),
  userId: z.string().optional(),
  sortBy: z.enum(["name", "createdAt", "updatedAt"]).default("updatedAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
});

// Type definitions
export type CreateProjectInput = z.infer<typeof CreateProjectSchema>;
export type UpdateProjectInput = z.infer<typeof UpdateProjectSchema>;
export type ProjectFilters = z.infer<typeof ProjectFiltersSchema>;

export interface Project {
  id: string;
  name: string;
  description?: string;
  isPublic: boolean;
  tags: string[];
  nodes: any[];
  edges: any[];
  meta: Record<string, any>;
  userId: string;
  user?: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectListResponse {
  projects: Project[];
  total: number;
  hasMore: boolean;
}

export interface ProjectManagerOptions {
  autoSave?: boolean;
  autoSaveInterval?: number;
  enableOfflineMode?: boolean;
}
