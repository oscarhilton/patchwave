import { prisma } from "../prisma";
import {
  CreateProjectSchema,
  UpdateProjectSchema,
  ProjectFiltersSchema,
  type CreateProjectInput,
  type UpdateProjectInput,
  type ProjectFilters,
  type Project,
  type ProjectListResponse,
} from "@/types/project";

export class ProjectService {
  async createProject(
    data: CreateProjectInput,
    userId: string
  ): Promise<Project> {
    const validatedData = CreateProjectSchema.parse(data);

    const project = await prisma.graph.create({
      data: {
        userId,
        name: validatedData.name,
        description: validatedData.description,
        isPublic: validatedData.isPublic,
        tags: JSON.stringify(validatedData.tags || []),
        nodes: JSON.stringify([]),
        edges: JSON.stringify([]),
        meta: JSON.stringify({}),
      },
    });

    return this.mapProjectFromPrisma(project);
  }

  async getProject(
    projectId: string,
    userId?: string
  ): Promise<Project | null> {
    const project = await prisma.graph.findFirst({
      where: {
        id: projectId,
        OR: [{ userId: userId }, { isPublic: true }],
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

    return project ? this.mapProjectFromPrisma(project) : null;
  }

  async updateProject(
    projectId: string,
    data: UpdateProjectInput,
    userId: string
  ): Promise<Project> {
    const validatedData = UpdateProjectSchema.parse(data);

    // Ensure user owns the project
    const existingProject = await prisma.graph.findFirst({
      where: {
        id: projectId,
        userId,
      },
    });

    if (!existingProject) {
      throw new Error("Project not found or access denied");
    }

    const project = await prisma.graph.update({
      where: { id: projectId },
      data: {
        name: validatedData.name,
        description: validatedData.description,
        isPublic: validatedData.isPublic,
        tags: JSON.stringify(validatedData.tags || []),
        updatedAt: new Date(),
      },
    });

    return this.mapProjectFromPrisma(project);
  }

  async deleteProject(projectId: string, userId: string): Promise<void> {
    // Ensure user owns the project
    const existingProject = await prisma.graph.findFirst({
      where: {
        id: projectId,
        userId,
      },
    });

    if (!existingProject) {
      throw new Error("Project not found or access denied");
    }

    await prisma.graph.delete({
      where: { id: projectId },
    });
  }

  async listProjects(
    filters: ProjectFilters,
    userId?: string
  ): Promise<ProjectListResponse> {
    const validatedFilters = ProjectFiltersSchema.parse(filters);

    const where: any = {};

    // Add search filter
    if (validatedFilters.search) {
      where.OR = [
        { name: { contains: validatedFilters.search, mode: "insensitive" } },
        {
          description: {
            contains: validatedFilters.search,
            mode: "insensitive",
          },
        },
        { tags: { hasSome: [validatedFilters.search] } },
      ];
    }

    // Add visibility filter
    if (validatedFilters.isPublic !== undefined) {
      where.isPublic = validatedFilters.isPublic;
    }

    // Add user filter
    if (validatedFilters.userId) {
      where.userId = validatedFilters.userId;
    } else if (userId) {
      // If no specific userId filter, show user's projects and public projects
      where.OR = [{ userId }, { isPublic: true }];
    }

    // Add tags filter - for SQLite, we need to use string contains
    if (validatedFilters.tags && validatedFilters.tags.length > 0) {
      where.OR = [
        ...(where.OR || []),
        ...validatedFilters.tags.map(tag => ({
          tags: { contains: tag },
        })),
      ];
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
      projects: projects.map(project => this.mapProjectFromPrisma(project)),
      total,
      hasMore: validatedFilters.offset + projects.length < total,
    };
  }

  async duplicateProject(
    projectId: string,
    newName: string,
    userId: string
  ): Promise<Project> {
    const originalProject = await prisma.graph.findFirst({
      where: {
        id: projectId,
        OR: [{ userId }, { isPublic: true }],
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

    if (!originalProject) {
      throw new Error("Project not found or access denied");
    }

    const project = await prisma.graph.create({
      data: {
        name: newName,
        description: originalProject.description,
        isPublic: false, // Duplicates are private by default
        tags: originalProject.tags,
        nodes: originalProject.nodes,
        edges: originalProject.edges,
        meta: originalProject.meta,
        userId,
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

    return this.mapProjectFromPrisma(project);
  }

  private mapProjectFromPrisma(prismaProject: any): Project {
    return {
      id: prismaProject.id,
      name: prismaProject.name,
      description: prismaProject.description,
      isPublic: prismaProject.isPublic,
      tags: JSON.parse(prismaProject.tags || "[]"),
      nodes: JSON.parse(prismaProject.nodes || "[]"),
      edges: JSON.parse(prismaProject.edges || "[]"),
      meta: JSON.parse(prismaProject.meta || "{}"),
      userId: prismaProject.userId,
      user: prismaProject.user
        ? {
            id: prismaProject.user.id,
            username: prismaProject.user.username,
            displayName: prismaProject.user.displayName,
            avatarUrl: prismaProject.user.avatarUrl,
          }
        : undefined,
      createdAt: prismaProject.createdAt,
      updatedAt: prismaProject.updatedAt,
    };
  }
}

export const projectService = new ProjectService();
