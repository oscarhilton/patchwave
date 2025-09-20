import { PrismaClient } from "../../generated/prisma";
import { z } from "zod";

const prisma = new PrismaClient();

// Project schemas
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

export type CreateProjectInput = z.infer<typeof CreateProjectSchema>;
export type UpdateProjectInput = z.infer<typeof UpdateProjectSchema>;
export type ProjectFilters = z.infer<typeof ProjectFiltersSchema>;

export interface Project {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  nodes: any[];
  edges: any[];
  meta: any;
  isPublic: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  version: number;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
  };
  collaborators?: {
    id: string;
    userId: string;
    role: string;
    user: {
      id: string;
      username: string;
      displayName: string;
      avatarUrl: string | null;
    };
  }[];
}

export interface ProjectListResponse {
  projects: Project[];
  total: number;
  hasMore: boolean;
}

export class ProjectManager {
  /**
   * Create a new project
   */
  static async createProject(
    userId: string,
    data: CreateProjectInput
  ): Promise<Project> {
    const validatedData = CreateProjectSchema.parse(data);

    const project = await prisma.graph.create({
      data: {
        userId,
        name: validatedData.name,
        description: validatedData.description,
        isPublic: validatedData.isPublic,
        tags: JSON.stringify(validatedData.tags),
        nodes: JSON.stringify([]),
        edges: JSON.stringify([]),
        meta: JSON.stringify({}),
      },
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
    });

    return this.formatProject(project);
  }

  /**
   * Get a project by ID
   */
  static async getProject(
    projectId: string,
    userId?: string
  ): Promise<Project | null> {
    const project = await prisma.graph.findFirst({
      where: {
        id: projectId,
        OR: [
          { isPublic: true },
          { userId },
          userId
            ? {
                collaborators: {
                  some: { userId },
                },
              }
            : { id: "never" },
        ],
      },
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

    if (!project) return null;
    return this.formatProject(project);
  }

  /**
   * List projects with filtering and pagination
   */
  static async listProjects(
    filters: ProjectFilters
  ): Promise<ProjectListResponse> {
    const validatedFilters = ProjectFiltersSchema.parse(filters);

    const where: any = {};

    if (validatedFilters.userId) {
      where.userId = validatedFilters.userId;
    }

    if (validatedFilters.isPublic !== undefined) {
      where.isPublic = validatedFilters.isPublic;
    }

    if (validatedFilters.search) {
      where.OR = [
        { name: { contains: validatedFilters.search } },
        { description: { contains: validatedFilters.search } },
        { tags: { contains: validatedFilters.search } },
      ];
    }

    if (validatedFilters.tags && validatedFilters.tags.length > 0) {
      where.tags = {
        in: validatedFilters.tags.map(tag => JSON.stringify(tag)),
      };
    }

    const [projects, total] = await Promise.all([
      prisma.graph.findMany({
        where,
        orderBy: {
          [validatedFilters.sortBy]: validatedFilters.sortOrder,
        },
        skip: validatedFilters.offset,
        take: validatedFilters.limit,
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
      }),
      prisma.graph.count({ where }),
    ]);

    return {
      projects: projects.map(this.formatProject),
      total,
      hasMore: validatedFilters.offset + validatedFilters.limit < total,
    };
  }

  /**
   * Update a project
   */
  static async updateProject(
    projectId: string,
    userId: string,
    data: UpdateProjectInput
  ): Promise<Project> {
    const validatedData = UpdateProjectSchema.parse(data);

    // Check if user has permission to update
    const project = await prisma.graph.findFirst({
      where: {
        id: projectId,
        OR: [
          { userId },
          {
            collaborators: {
              some: {
                userId,
                role: { in: ["editor", "admin"] },
              },
            },
          },
        ],
      },
    });

    if (!project) {
      throw new Error("Project not found or insufficient permissions");
    }

    const updateData: any = {};

    if (validatedData.name !== undefined) updateData.name = validatedData.name;
    if (validatedData.description !== undefined)
      updateData.description = validatedData.description;
    if (validatedData.isPublic !== undefined)
      updateData.isPublic = validatedData.isPublic;
    if (validatedData.tags !== undefined)
      updateData.tags = JSON.stringify(validatedData.tags);
    if (validatedData.nodes !== undefined)
      updateData.nodes = JSON.stringify(validatedData.nodes);
    if (validatedData.edges !== undefined)
      updateData.edges = JSON.stringify(validatedData.edges);
    if (validatedData.meta !== undefined)
      updateData.meta = JSON.stringify(validatedData.meta);

    updateData.version = project.version + 1;

    const updatedProject = await prisma.graph.update({
      where: { id: projectId },
      data: updateData,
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

    return this.formatProject(updatedProject);
  }

  /**
   * Delete a project
   */
  static async deleteProject(projectId: string, userId: string): Promise<void> {
    // Check if user has permission to delete (only owner or admin)
    const project = await prisma.graph.findFirst({
      where: {
        id: projectId,
        OR: [
          { userId },
          {
            collaborators: {
              some: {
                userId,
                role: "admin",
              },
            },
          },
        ],
      },
    });

    if (!project) {
      throw new Error("Project not found or insufficient permissions");
    }

    await prisma.graph.delete({
      where: { id: projectId },
    });
  }

  /**
   * Duplicate a project
   */
  static async duplicateProject(
    projectId: string,
    userId: string,
    newName?: string
  ): Promise<Project> {
    const originalProject = await prisma.graph.findFirst({
      where: {
        id: projectId,
        OR: [
          { isPublic: true },
          { userId },
          {
            collaborators: {
              some: { userId },
            },
          },
        ],
      },
    });

    if (!originalProject) {
      throw new Error("Project not found or insufficient permissions");
    }

    const newProject = await prisma.graph.create({
      data: {
        userId,
        name: newName || `${originalProject.name} (Copy)`,
        description: originalProject.description,
        isPublic: false, // Duplicates are private by default
        tags: originalProject.tags,
        nodes: originalProject.nodes,
        edges: originalProject.edges,
        meta: originalProject.meta,
        version: 1,
      },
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
    });

    return this.formatProject(newProject);
  }

  /**
   * Add collaborator to project
   */
  static async addCollaborator(
    projectId: string,
    ownerId: string,
    collaboratorUserId: string,
    role: "viewer" | "editor" | "admin"
  ): Promise<void> {
    // Check if user has permission to add collaborators
    const project = await prisma.graph.findFirst({
      where: {
        id: projectId,
        OR: [
          { userId: ownerId },
          {
            collaborators: {
              some: {
                userId: ownerId,
                role: "admin",
              },
            },
          },
        ],
      },
    });

    if (!project) {
      throw new Error("Project not found or insufficient permissions");
    }

    await prisma.graphCollaborator.upsert({
      where: {
        graphId_userId: {
          graphId: projectId,
          userId: collaboratorUserId,
        },
      },
      create: {
        graphId: projectId,
        userId: collaboratorUserId,
        role,
        addedBy: ownerId,
      },
      update: {
        role,
      },
    });
  }

  /**
   * Remove collaborator from project
   */
  static async removeCollaborator(
    projectId: string,
    ownerId: string,
    collaboratorUserId: string
  ): Promise<void> {
    // Check if user has permission to remove collaborators
    const project = await prisma.graph.findFirst({
      where: {
        id: projectId,
        OR: [
          { userId: ownerId },
          {
            collaborators: {
              some: {
                userId: ownerId,
                role: "admin",
              },
            },
          },
        ],
      },
    });

    if (!project) {
      throw new Error("Project not found or insufficient permissions");
    }

    await prisma.graphCollaborator.deleteMany({
      where: {
        graphId: projectId,
        userId: collaboratorUserId,
      },
    });
  }

  /**
   * Format project data for API response
   */
  private static formatProject(project: any): Project {
    return {
      id: project.id,
      userId: project.userId,
      name: project.name,
      description: project.description,
      nodes: JSON.parse(project.nodes),
      edges: JSON.parse(project.edges),
      meta: JSON.parse(project.meta),
      isPublic: project.isPublic,
      tags: JSON.parse(project.tags),
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      version: project.version,
      user: project.user,
      collaborators: project.collaborators?.map((collab: any) => ({
        id: collab.id,
        userId: collab.userId,
        role: collab.role,
        user: collab.user,
      })),
    };
  }
}
