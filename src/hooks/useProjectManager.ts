"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { projectApiClient } from "@/lib/api/project-api";
import {
  type Project,
  type CreateProjectInput,
  type UpdateProjectInput,
  type ProjectFilters,
} from "@/types/project";

export interface UseProjectManagerOptions {
  autoSave?: boolean;
  autoSaveInterval?: number;
  enableOfflineMode?: boolean;
}

export interface UseProjectManagerReturn {
  // Current project state
  currentProject: Project | null;
  isLoading: boolean;
  error: string | null;

  // Project management
  createProject: (data: CreateProjectInput) => Promise<Project>;
  loadProject: (projectId: string) => Promise<Project | null>;
  saveProject: (data: UpdateProjectInput) => Promise<Project>;
  deleteProject: (projectId: string) => Promise<void>;
  duplicateProject: (projectId: string, newName: string) => Promise<Project>;
  listProjects: (
    filters?: ProjectFilters
  ) => Promise<{ projects: Project[]; total: number; hasMore: boolean }>;

  // Recent projects
  recentProjects: string[];
  addToRecentProjects: (projectId: string) => void;

  // Auto-save
  enableAutoSave: () => void;
  disableAutoSave: () => void;
  setAutoSaveInterval: (intervalMs: number) => void;

  // State management
  setCurrentProject: (project: Project | null) => void;
  markAsChanged: () => void;
  hasUnsavedChanges: boolean;
  lastSaved: Date | null;

  // Export/Import
  exportProject: (projectId: string) => Promise<string>;
  importProject: () => Promise<Project>;

  // Cleanup
  clearError: () => void;
}

export function useProjectManager(
  options: UseProjectManagerOptions = {}
): UseProjectManagerReturn {
  const { data: session } = useSession();
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [recentProjects, setRecentProjects] = useState<string[]>([]);

  const autoSaveEnabled = useRef(options.autoSave ?? true);
  const autoSaveInterval = useRef(options.autoSaveInterval ?? 30000);
  const autoSaveTimeout = useRef<NodeJS.Timeout | null>(null);

  // Load recent projects from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("recentProjects");
    if (stored) {
      try {
        setRecentProjects(JSON.parse(stored));
      } catch {
        // Failed to parse recent projects, use empty array
      }
    }
  }, []);

  // Clear error when component unmounts or session changes
  useEffect(() => {
    setError(null);
  }, [session?.user]);

  // Add project to recent projects
  const addToRecentProjects = useCallback((projectId: string) => {
    setRecentProjects(prev => {
      const updated = [projectId, ...prev.filter(id => id !== projectId)].slice(
        0,
        10
      );
      localStorage.setItem("recentProjects", JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Mark project as changed
  const markAsChanged = useCallback(() => {
    setHasUnsavedChanges(true);
  }, []);

  // Save project changes
  const saveProject = useCallback(
    async (data: UpdateProjectInput): Promise<Project> => {
      if (!currentProject) {
        throw new Error("No project loaded");
      }

      setIsLoading(true);
      setError(null);

      try {
        const updatedProject = await projectApiClient.updateProject(
          currentProject.id,
          data
        );
        setCurrentProject(updatedProject);
        setLastSaved(new Date());
        setHasUnsavedChanges(false);

        return updatedProject;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to save project";
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [currentProject]
  );

  // Auto-save functionality
  const scheduleAutoSave = useCallback(() => {
    if (autoSaveEnabled.current && currentProject && hasUnsavedChanges) {
      if (autoSaveTimeout.current) {
        clearTimeout(autoSaveTimeout.current);
      }

      autoSaveTimeout.current = setTimeout(async () => {
        if (currentProject) {
          try {
            await saveProject({});
          } catch {
            // Auto-save failed, silently continue
          }
        }
      }, autoSaveInterval.current);
    }
  }, [currentProject, hasUnsavedChanges, saveProject]);

  useEffect(() => {
    scheduleAutoSave();
    return () => {
      if (autoSaveTimeout.current) {
        clearTimeout(autoSaveTimeout.current);
      }
    };
  }, [scheduleAutoSave]);

  // Create a new project
  const createProject = useCallback(
    async (data: CreateProjectInput): Promise<Project> => {
      if (!session?.user || !(session.user as { id?: string })?.id) {
        throw new Error("User not authenticated");
      }

      setIsLoading(true);
      setError(null);

      try {
        const project = await projectApiClient.createProject(data);
        setCurrentProject(project);
        setLastSaved(new Date());
        setHasUnsavedChanges(false);

        // Add to recent projects
        addToRecentProjects(project.id);

        return project;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to create project";
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [session?.user, addToRecentProjects]
  );

  // Load a project by ID
  const loadProject = useCallback(
    async (projectId: string): Promise<Project | null> => {
      if (!session?.user || !(session.user as { id?: string })?.id) {
        throw new Error("User not authenticated");
      }

      setIsLoading(true);
      setError(null);

      try {
        const project = await projectApiClient.getProject(projectId);
        setCurrentProject(project);
        setLastSaved(project?.updatedAt || null);
        setHasUnsavedChanges(false);

        if (project) {
          // Add to recent projects
          addToRecentProjects(projectId);
        }

        return project;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to load project";
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [session?.user, addToRecentProjects]
  );

  // Delete a project
  const deleteProject = useCallback(
    async (projectId: string): Promise<void> => {
      if (!session?.user || !(session.user as { id?: string })?.id) {
        throw new Error("User not authenticated");
      }

      setIsLoading(true);
      setError(null);

      try {
        await projectApiClient.deleteProject(projectId);

        // Remove from recent projects
        setRecentProjects(prev => prev.filter(id => id !== projectId));

        // If this was the current project, clear it
        if (currentProject?.id === projectId) {
          setCurrentProject(null);
          setHasUnsavedChanges(false);
          setLastSaved(null);
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to delete project";
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [session?.user, currentProject]
  );

  // Duplicate a project
  const duplicateProject = useCallback(
    async (projectId: string, newName: string): Promise<Project> => {
      if (!session?.user || !(session.user as { id?: string })?.id) {
        throw new Error("User not authenticated");
      }

      setIsLoading(true);
      setError(null);

      try {
        const project = await projectApiClient.duplicateProject(
          projectId,
          newName
        );

        // Add to recent projects
        addToRecentProjects(project.id);

        return project;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to duplicate project";
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [session?.user, addToRecentProjects]
  );

  // List projects
  const listProjects = useCallback(
    async (
      filters: ProjectFilters = {
        limit: 20,
        offset: 0,
        sortBy: "updatedAt",
        sortOrder: "desc",
      }
    ): Promise<{ projects: Project[]; total: number; hasMore: boolean }> => {
      if (!session?.user || !(session.user as { id?: string })?.id) {
        throw new Error("User not authenticated");
      }

      setIsLoading(true);
      setError(null);

      try {
        const result = await projectApiClient.listProjects(filters);
        return result;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to list projects";
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [session?.user]
  );

  // Auto-save controls
  const enableAutoSave = useCallback(() => {
    autoSaveEnabled.current = true;
  }, []);

  const disableAutoSave = useCallback(() => {
    autoSaveEnabled.current = false;
    if (autoSaveTimeout.current) {
      clearTimeout(autoSaveTimeout.current);
      autoSaveTimeout.current = null;
    }
  }, []);

  const setAutoSaveInterval = useCallback((intervalMs: number) => {
    autoSaveInterval.current = intervalMs;
  }, []);

  // Export project
  const exportProject = useCallback(
    async (projectId: string): Promise<string> => {
      try {
        const blob = await projectApiClient.exportProject(projectId);
        const url = URL.createObjectURL(blob);
        return url;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to export project";
        setError(errorMessage);
        throw err;
      }
    },
    []
  );

  // Import project
  const importProject = useCallback(async (): Promise<Project> => {
    // This would need to be implemented based on your import format
    throw new Error("Import not implemented yet");
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    currentProject,
    isLoading,
    error,
    createProject,
    loadProject,
    saveProject,
    deleteProject,
    duplicateProject,
    listProjects,
    recentProjects,
    addToRecentProjects,
    enableAutoSave,
    disableAutoSave,
    setAutoSaveInterval,
    setCurrentProject,
    markAsChanged,
    hasUnsavedChanges,
    lastSaved,
    exportProject,
    importProject,
    clearError,
  };
}
