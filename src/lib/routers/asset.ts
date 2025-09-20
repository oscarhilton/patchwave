import { router, protectedProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";
import { prisma } from "../prisma";
import {
  uploadAssetSchema,
  getAssetSchema,
  deleteAssetSchema,
  listAssetsSchema,
} from "../schemas/asset";

export const assetRouter = router({
  upload: protectedProcedure
    .input(uploadAssetSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        // Validate file size (max 10MB)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (input.size > maxSize) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "File size exceeds maximum limit of 10MB",
          });
        }

        // Validate content type
        const allowedTypes = [
          "image/jpeg",
          "image/png",
          "image/gif",
          "image/webp",
          "audio/mpeg",
          "audio/wav",
          "audio/ogg",
          "video/mp4",
          "video/webm",
          "application/pdf",
          "text/plain",
        ];

        if (!allowedTypes.includes(input.contentType)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "File type not supported",
          });
        }

        // Check if graph exists and user has access (if graphId provided)
        if (input.graphId) {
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

          const hasAccess =
            graph.ownerId === ctx.user!.id ||
            graph.isPublic ||
            graph.collaborators.some(
              collab => collab.userId === ctx.user!.id
            ) ||
            ctx.user!.role === "admin";

          if (!hasAccess) {
            throw new TRPCError({
              code: "FORBIDDEN",
              message: "You don't have access to this graph",
            });
          }
        }

        // Generate unique filename
        const timestamp = Date.now();
        const randomId = Math.random().toString(36).substr(2, 9);
        const fileExtension = input.filename.split(".").pop();
        const uniqueFilename = `${timestamp}_${randomId}.${fileExtension}`;

        // For now, store as mock URL - in production this would upload to S3
        const mockUrl = `/api/assets/${uniqueFilename}`;

        // Create asset record
        const asset = await prisma.asset.create({
          data: {
            ownerId: ctx.user!.id,
            name: input.filename,
            type: input.contentType.startsWith("image/")
              ? "image"
              : input.contentType.startsWith("audio/")
                ? "audio"
                : input.contentType.startsWith("video/")
                  ? "video"
                  : "document",
            size: input.size,
            mimeType: input.contentType,
            url: mockUrl,
            metadata: {
              originalFilename: input.filename,
              uploadedAt: new Date().toISOString(),
              graphId: input.graphId,
            },
          },
        });

        return {
          id: asset.id,
          filename: asset.name,
          contentType: asset.mimeType,
          size: asset.size,
          type: asset.type,
          url: asset.url,
          metadata: asset.metadata,
          createdAt: asset.createdAt,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to upload asset",
          cause: error,
        });
      }
    }),

  get: protectedProcedure
    .input(getAssetSchema)
    .query(async ({ input, ctx }) => {
      try {
        const asset = await prisma.asset.findUnique({
          where: { id: input.id },
        });

        if (!asset) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Asset not found",
          });
        }

        // Check if user has access to the asset
        const hasAccess =
          asset.ownerId === ctx.user!.id || ctx.user!.role === "admin";

        if (!hasAccess) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You don't have access to this asset",
          });
        }

        return {
          id: asset.id,
          filename: asset.name,
          contentType: asset.mimeType,
          size: asset.size,
          type: asset.type,
          url: asset.url,
          metadata: asset.metadata,
          createdAt: asset.createdAt,
          updatedAt: asset.updatedAt,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to retrieve asset",
          cause: error,
        });
      }
    }),

  delete: protectedProcedure
    .input(deleteAssetSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const asset = await prisma.asset.findUnique({
          where: { id: input.id },
        });

        if (!asset) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Asset not found",
          });
        }

        // Check if user has access to the asset
        const hasAccess =
          asset.ownerId === ctx.user!.id || ctx.user!.role === "admin";

        if (!hasAccess) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You don't have permission to delete this asset",
          });
        }

        // TODO: In production, delete from S3 storage here
        // await deleteFromS3(asset.url);

        // Delete asset record
        await prisma.asset.delete({
          where: { id: input.id },
        });

        return {
          success: true,
          deletedAt: new Date(),
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete asset",
          cause: error,
        });
      }
    }),

  list: protectedProcedure
    .input(listAssetsSchema)
    .query(async ({ input, ctx }) => {
      try {
        // Build where clause for filtering
        const whereClause: any = {
          ownerId: ctx.user!.id, // Only user's own assets
        };

        // Add graph filter if specified
        if (input.graphId) {
          // Check if user has access to the graph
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

          const hasAccess =
            graph.ownerId === ctx.user!.id ||
            graph.isPublic ||
            graph.collaborators.some(
              collab => collab.userId === ctx.user!.id
            ) ||
            ctx.user!.role === "admin";

          if (!hasAccess) {
            throw new TRPCError({
              code: "FORBIDDEN",
              message: "You don't have access to this graph",
            });
          }

          // Filter assets by graph association in metadata
          whereClause.metadata = {
            contains: `"graphId":"${input.graphId}"`,
          };
        }

        // Get total count
        const total = await prisma.asset.count({
          where: whereClause,
        });

        // Get assets with pagination
        const assets = await prisma.asset.findMany({
          where: whereClause,
          orderBy: {
            createdAt: "desc",
          },
          take: input.limit,
          skip: input.offset,
        });

        return {
          assets: assets.map(asset => ({
            id: asset.id,
            filename: asset.name,
            contentType: asset.mimeType,
            size: asset.size,
            type: asset.type,
            url: asset.url,
            metadata: asset.metadata,
            createdAt: asset.createdAt,
            updatedAt: asset.updatedAt,
          })),
          total,
          limit: input.limit,
          offset: input.offset,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to list assets",
          cause: error,
        });
      }
    }),
});
