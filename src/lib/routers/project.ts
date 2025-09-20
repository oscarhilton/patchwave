import { z } from "zod";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "../trpc";
import {
  ProjectManager,
  CreateProjectSchema,
  UpdateProjectSchema,
  ProjectFiltersSchema,
} from "../project-manager";

export const projectRouter = createTRPCRouter({
  // Create a new project
  create: protectedProcedure
    .input(CreateProjectSchema)
    .mutation(async ({ input, ctx }) => {
      return await ProjectManager.createProject(ctx.session.user.id, input);
    }),

  // Get a project by ID
  get: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const userId = ctx.session?.user?.id;
      return await ProjectManager.getProject(input.id, userId);
    }),

  // List projects with filtering
  list: publicProcedure
    .input(ProjectFiltersSchema.optional())
    .query(async ({ input, ctx }) => {
      const userId = ctx.session?.user?.id;

      // If no userId, only show public projects
      const filters = {
        ...input,
        userId: userId || undefined,
        isPublic: userId ? input?.isPublic : true,
      };

      return await ProjectManager.listProjects(filters);
    }),

  // Update a project
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        data: UpdateProjectSchema,
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await ProjectManager.updateProject(
        input.id,
        ctx.session.user.id,
        input.data
      );
    }),

  // Delete a project
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await ProjectManager.deleteProject(input.id, ctx.session.user.id);
      return { success: true };
    }),

  // Duplicate a project
  duplicate: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await ProjectManager.duplicateProject(
        input.id,
        ctx.session.user.id,
        input.name
      );
    }),

  // Add collaborator to project
  addCollaborator: protectedProcedure
    .input(
      z.object({
        projectId: z.string(),
        userId: z.string(),
        role: z.enum(["viewer", "editor", "admin"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await ProjectManager.addCollaborator(
        input.projectId,
        ctx.session.user.id,
        input.userId,
        input.role
      );
      return { success: true };
    }),

  // Remove collaborator from project
  removeCollaborator: protectedProcedure
    .input(
      z.object({
        projectId: z.string(),
        userId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await ProjectManager.removeCollaborator(
        input.projectId,
        ctx.session.user.id,
        input.userId
      );
      return { success: true };
    }),

  // Get user's recent projects
  getRecent: protectedProcedure.query(async ({ ctx }) => {
    // This would typically be stored in user preferences or a separate table
    // For now, we'll return the user's most recently updated projects
    const result = await ProjectManager.listProjects({
      userId: ctx.session.user.id,
      sortBy: "updatedAt",
      sortOrder: "desc",
      limit: 10,
    });
    return result.projects;
  }),

  // Search projects
  search: publicProcedure
    .input(
      z.object({
        query: z.string(),
        limit: z.number().min(1).max(50).default(20),
        includePublic: z.boolean().default(true),
      })
    )
    .query(async ({ input, ctx }) => {
      const userId = ctx.session?.user?.id;

      const filters = {
        search: input.query,
        limit: input.limit,
        isPublic: input.includePublic ? undefined : false,
        userId: userId || undefined,
      };

      return await ProjectManager.listProjects(filters);
    }),

  // Get project statistics
  getStats: protectedProcedure.query(async ({ ctx }) => {
    const [ownedProjects, collaboratedProjects, publicProjects] =
      await Promise.all([
        ProjectManager.listProjects({
          userId: ctx.session.user.id,
          limit: 1,
        }),
        ProjectManager.listProjects({
          // This would need to be implemented to filter by collaboration
          limit: 1,
        }),
        ProjectManager.listProjects({
          isPublic: true,
          limit: 1,
        }),
      ]);

    return {
      ownedProjects: ownedProjects.total,
      collaboratedProjects: collaboratedProjects.total,
      publicProjects: publicProjects.total,
      totalProjects: ownedProjects.total + collaboratedProjects.total,
    };
  }),

  // Export project data
  export: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const project = await ProjectManager.getProject(
        input.id,
        ctx.session.user.id
      );

      if (!project) {
        throw new Error("Project not found");
      }

      // Check if user has access to the project
      const hasAccess =
        project.userId === ctx.session.user.id ||
        project.isPublic ||
        project.collaborators?.some(
          collab => collab.userId === ctx.session.user.id
        );

      if (!hasAccess) {
        throw new Error("Insufficient permissions");
      }

      const exportData = {
        version: "1.0",
        project: {
          name: project.name,
          description: project.description,
          nodes: project.nodes,
          edges: project.edges,
          meta: project.meta,
          tags: project.tags,
        },
        exportedAt: new Date().toISOString(),
      };

      return JSON.stringify(exportData, null, 2);
    }),

  // Import project data
  import: protectedProcedure
    .input(
      z.object({
        data: z.string(),
        name: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const parsed = JSON.parse(input.data);

        if (!parsed.project) {
          throw new Error("Invalid project data");
        }

        const projectData = parsed.project;

        const newProject = await ProjectManager.createProject(
          ctx.session.user.id,
          {
            name: input.name || projectData.name || "Imported Project",
            description: projectData.description,
            tags: projectData.tags || [],
            isPublic: false,
          }
        );

        // Update the project with imported data
        await ProjectManager.updateProject(newProject.id, ctx.session.user.id, {
          nodes: projectData.nodes || [],
          edges: projectData.edges || [],
          meta: projectData.meta || {},
        });

        return newProject;
      } catch (error) {
        throw new Error("Invalid project data");
      }
    }),

  // Get project collaborators
  getCollaborators: protectedProcedure
    .input(z.object({ projectId: z.string() }))
    .query(async ({ input, ctx }) => {
      const project = await ProjectManager.getProject(
        input.projectId,
        ctx.session.user.id
      );

      if (!project) {
        throw new Error("Project not found");
      }

      // Check if user has access to view collaborators
      const hasAccess =
        project.userId === ctx.session.user.id ||
        project.collaborators?.some(
          collab => collab.userId === ctx.session.user.id
        );

      if (!hasAccess) {
        throw new Error("Insufficient permissions");
      }

      return project.collaborators || [];
    }),

  // Update project permissions
  updatePermissions: protectedProcedure
    .input(
      z.object({
        projectId: z.string(),
        isPublic: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Check if user owns the project
      const project = await ProjectManager.getProject(
        input.projectId,
        ctx.session.user.id
      );

      if (!project || project.userId !== ctx.session.user.id) {
        throw new Error("Insufficient permissions");
      }

      return await ProjectManager.updateProject(
        input.projectId,
        ctx.session.user.id,
        {
          isPublic: input.isPublic,
        }
      );
    }),
});
