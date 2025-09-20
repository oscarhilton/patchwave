import { prisma } from "./prisma";
import type { User, Graph, Prisma } from "../../generated/prisma";

/**
 * Example database operations for Patchwave
 * These examples show how to use the Prisma client with our schema
 */

// User Operations
export class UserService {
  static async createUser(data: Prisma.UserCreateInput): Promise<User> {
    return await prisma.user.create({ data });
  }

  static async findUserByEmail(email: string): Promise<User | null> {
    return await prisma.user.findUnique({ where: { email } });
  }

  static async findUserByUsername(username: string): Promise<User | null> {
    return await prisma.user.findUnique({ where: { username } });
  }

  static async updateUserPreferences(
    userId: string,
    preferences: Prisma.JsonValue
  ): Promise<User> {
    return await prisma.user.update({
      where: { id: userId },
      data: { preferences: preferences as any },
    });
  }

  static async getUserGraphs(userId: string): Promise<Graph[]> {
    return await prisma.graph.findMany({
      where: { ownerId: userId },
      orderBy: { updatedAt: "desc" },
    });
  }
}

// Graph Operations
export class GraphService {
  static async createGraph(data: Prisma.GraphCreateInput): Promise<Graph> {
    return await prisma.graph.create({ data });
  }

  static async findGraphById(id: string): Promise<Graph | null> {
    return await prisma.graph.findUnique({
      where: { id },
      include: {
        // owner: true, // This field doesn't exist in the schema
        collaborators: {
          include: { user: true },
        },
      },
    });
  }

  static async updateGraphNodes(
    graphId: string,
    nodes: Prisma.JsonValue
  ): Promise<Graph> {
    return await prisma.graph.update({
      where: { id: graphId },
      data: {
        nodes: nodes as any,
        version: { increment: 1 },
        updatedAt: new Date(),
      },
    });
  }

  static async updateGraphEdges(
    graphId: string,
    edges: Prisma.JsonValue
  ): Promise<Graph> {
    return await prisma.graph.update({
      where: { id: graphId },
      data: {
        edges: edges as any,
        version: { increment: 1 },
        updatedAt: new Date(),
      },
    });
  }

  static async addCollaborator(
    graphId: string,
    userId: string,
    role: "viewer" | "editor" | "admin",
    addedBy: string
  ): Promise<void> {
    await prisma.graphCollaborator.create({
      data: {
        graphId,
        userId,
        role,
        addedBy,
      },
    });
  }

  static async removeCollaborator(
    graphId: string,
    userId: string
  ): Promise<void> {
    await prisma.graphCollaborator.deleteMany({
      where: {
        graphId,
        userId,
      },
    });
  }

  static async getPublicGraphs(limit = 20): Promise<Graph[]> {
    return await prisma.graph.findMany({
      where: {
        meta: {
          path: ["isPublic"],
          equals: true,
        },
      },
      orderBy: { updatedAt: "desc" },
      take: limit,
      include: {
        // owner: {
        //   select: {
        //     id: true,
        //     username: true,
        //     displayName: true,
        //     avatarUrl: true,
        //   },
        // },
      },
    });
  }
}

// Asset Operations
export class AssetService {
  static async createAsset(data: Prisma.AssetCreateInput): Promise<void> {
    await prisma.asset.create({ data });
  }

  static async getUserAssets(userId: string): Promise<any[]> {
    return await prisma.asset.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
    });
  }

  static async findAssetById(id: string): Promise<any | null> {
    return await prisma.asset.findUnique({ where: { id } });
  }

  static async deleteAsset(id: string): Promise<void> {
    await prisma.asset.delete({ where: { id } });
  }
}

// Export Job Operations
export class ExportJobService {
  static async createExportJob(
    data: Prisma.ExportJobCreateInput
  ): Promise<void> {
    await prisma.exportJob.create({ data });
  }

  static async getUserExportJobs(userId: string): Promise<any[]> {
    return await prisma.exportJob.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
      include: {
        graph: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  static async updateExportJobStatus(
    id: string,
    status: "pending" | "processing" | "completed" | "failed",
    s3Key?: string,
    errorMessage?: string
  ): Promise<void> {
    await prisma.exportJob.update({
      where: { id },
      data: {
        status,
        s3Key: s3Key || null,
        errorMessage: errorMessage || null,
        completedAt:
          status === "completed" || status === "failed" ? new Date() : null,
      },
    });
  }

  static async getPendingExportJobs(): Promise<any[]> {
    return await prisma.exportJob.findMany({
      where: { status: "pending" },
      orderBy: { createdAt: "asc" },
      include: {
        graph: true,
        user: {
          select: {
            id: true,
            email: true,
            username: true,
          },
        },
      },
    });
  }
}

// Search Operations
export class SearchService {
  static async searchGraphs(query: string, userId?: string): Promise<Graph[]> {
    const where: Prisma.GraphWhereInput = {
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
        {
          meta: {
            path: ["tags"],
            array_contains: [query],
          },
        },
      ],
    };

    // If userId provided, include user's private graphs
    if (userId) {
      where.OR = [
        ...(where.OR || []),
        {
          AND: [
            { ownerId: userId },
            { meta: { path: ["isPublic"], equals: false } },
          ],
        },
      ];
    } else {
      // Only public graphs if no user
      where.meta = {
        path: ["isPublic"],
        equals: true,
      };
    }

    return await prisma.graph.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: {
        // owner: {
        //   select: {
        //     id: true,
        //     username: true,
        //     displayName: true,
        //     avatarUrl: true,
        //   },
        // },
      },
    });
  }

  static async searchUsers(query: string): Promise<any[]> {
    return await prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: query, mode: "insensitive" } },
          { displayName: { contains: query, mode: "insensitive" } },
        ],
        isActive: true,
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        createdAt: true,
      },
      orderBy: { username: "asc" },
    });
  }
}

// Analytics Operations
export class AnalyticsService {
  static async getUserStats(userId: string): Promise<{
    totalGraphs: number;
    totalAssets: number;
    totalExports: number;
    publicGraphs: number;
  }> {
    const [totalGraphs, totalAssets, totalExports, publicGraphs] =
      await Promise.all([
        prisma.graph.count({ where: { ownerId: userId } }),
        prisma.asset.count({ where: { ownerId: userId } }),
        prisma.exportJob.count({ where: { userId } }),
        prisma.graph.count({
          where: {
            ownerId: userId,
            meta: {
              path: ["isPublic"],
              equals: true,
            },
          },
        }),
      ]);

    return {
      totalGraphs,
      totalAssets,
      totalExports,
      publicGraphs,
    };
  }

  static async getPopularGraphs(limit = 10): Promise<Graph[]> {
    // This would need to be implemented with actual popularity metrics
    // For now, return recently updated public graphs
    return await prisma.graph.findMany({
      where: {
        meta: {
          path: ["isPublic"],
          equals: true,
        },
      },
      orderBy: { updatedAt: "desc" },
      take: limit,
      include: {
        // owner: {
        //   select: {
        //     id: true,
        //     username: true,
        //     displayName: true,
        //     avatarUrl: true,
        //   },
        // },
      },
    });
  }
}
