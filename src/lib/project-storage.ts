import {
  ProjectManager,
  type Project,
  type CreateProjectInput,
  type UpdateProjectInput,
} from "./project-manager";

export interface ProjectStorageState {
  currentProject: Project | null;
  recentProjects: Project[];
  isLoading: boolean;
  error: string | null;
  lastSaved: Date | null;
  hasUnsavedChanges: boolean;
}

export interface ProjectStorageActions {
  // Project management
  createProject: (data: CreateProjectInput) => Promise<Project>;
  loadProject: (projectId: string) => Promise<Project | null>;
  saveProject: (data: UpdateProjectInput) => Promise<Project>;
  deleteProject: (projectId: string) => Promise<void>;
  duplicateProject: (projectId: string, newName?: string) => Promise<Project>;

  // Local storage
  saveToLocalStorage: (projectId: string, data: any) => void;
  loadFromLocalStorage: (projectId: string) => any | null;
  clearLocalStorage: (projectId: string) => void;

  // Auto-save
  enableAutoSave: () => void;
  disableAutoSave: () => void;
  setAutoSaveInterval: (intervalMs: number) => void;

  // State management
  setCurrentProject: (project: Project | null) => void;
  setHasUnsavedChanges: (hasChanges: boolean) => void;
  clearError: () => void;
}

export class ProjectStorage {
  private static instance: ProjectStorage;
  private userId: string | null = null;
  private autoSaveInterval: number = 30000; // 30 seconds
  private autoSaveTimer: NodeJS.Timeout | null = null;
  private pendingChanges: Map<string, any> = new Map();

  private constructor() {
    this.setupLocalStorageListeners();
  }

  public static getInstance(): ProjectStorage {
    if (!ProjectStorage.instance) {
      ProjectStorage.instance = new ProjectStorage();
    }
    return ProjectStorage.instance;
  }

  public setUserId(userId: string): void {
    this.userId = userId;
  }

  /**
   * Create a new project
   */
  public async createProject(data: CreateProjectInput): Promise<Project> {
    if (!this.userId) {
      throw new Error("User not authenticated");
    }

    try {
      const project = await ProjectManager.createProject(this.userId, data);

      // Initialize local storage for the project
      this.saveToLocalStorage(project.id, {
        nodes: project.nodes,
        edges: project.edges,
        meta: project.meta,
        lastSaved: new Date().toISOString(),
      });

      return project;
    } catch (error) {
      console.error("Failed to create project:", error);
      throw error;
    }
  }

  /**
   * Load a project by ID
   */
  public async loadProject(projectId: string): Promise<Project | null> {
    if (!this.userId) {
      throw new Error("User not authenticated");
    }

    try {
      const project = await ProjectManager.getProject(projectId, this.userId);

      if (project) {
        // Load local changes if any
        const localData = this.loadFromLocalStorage(projectId);
        if (
          localData &&
          this.isLocalDataNewer(localData.lastSaved, project.updatedAt)
        ) {
          // Local data is newer, merge it
          project.nodes = localData.nodes || project.nodes;
          project.edges = localData.edges || project.edges;
          project.meta = localData.meta || project.meta;
        }
      }

      return project;
    } catch (error) {
      console.error("Failed to load project:", error);
      throw error;
    }
  }

  /**
   * Save project changes
   */
  public async saveProject(
    projectId: string,
    data: UpdateProjectInput
  ): Promise<Project> {
    if (!this.userId) {
      throw new Error("User not authenticated");
    }

    try {
      const project = await ProjectManager.updateProject(
        projectId,
        this.userId,
        data
      );

      // Update local storage
      this.saveToLocalStorage(projectId, {
        nodes: project.nodes,
        edges: project.edges,
        meta: project.meta,
        lastSaved: new Date().toISOString(),
      });

      // Clear pending changes
      this.pendingChanges.delete(projectId);

      return project;
    } catch (error) {
      console.error("Failed to save project:", error);
      throw error;
    }
  }

  /**
   * Delete a project
   */
  public async deleteProject(projectId: string): Promise<void> {
    if (!this.userId) {
      throw new Error("User not authenticated");
    }

    try {
      await ProjectManager.deleteProject(projectId, this.userId);

      // Clear local storage
      this.clearLocalStorage(projectId);
      this.pendingChanges.delete(projectId);
    } catch (error) {
      console.error("Failed to delete project:", error);
      throw error;
    }
  }

  /**
   * Duplicate a project
   */
  public async duplicateProject(
    projectId: string,
    newName?: string
  ): Promise<Project> {
    if (!this.userId) {
      throw new Error("User not authenticated");
    }

    try {
      const newProject = await ProjectManager.duplicateProject(
        projectId,
        this.userId,
        newName
      );

      // Copy local storage data if it exists
      const localData = this.loadFromLocalStorage(projectId);
      if (localData) {
        this.saveToLocalStorage(newProject.id, localData);
      }

      return newProject;
    } catch (error) {
      console.error("Failed to duplicate project:", error);
      throw error;
    }
  }

  /**
   * Save data to local storage
   */
  public saveToLocalStorage(projectId: string, data: any): void {
    try {
      const key = `patchwave_project_${projectId}`;
      const storageData = {
        ...data,
        timestamp: Date.now(),
        userId: this.userId,
      };
      localStorage.setItem(key, JSON.stringify(storageData));
    } catch (error) {
      console.warn("Failed to save to local storage:", error);
    }
  }

  /**
   * Load data from local storage
   */
  public loadFromLocalStorage(projectId: string): any | null {
    try {
      const key = `patchwave_project_${projectId}`;
      const data = localStorage.getItem(key);

      if (!data) return null;

      const parsed = JSON.parse(data);

      // Check if data belongs to current user
      if (parsed.userId !== this.userId) {
        this.clearLocalStorage(projectId);
        return null;
      }

      return parsed;
    } catch (error) {
      console.warn("Failed to load from local storage:", error);
      return null;
    }
  }

  /**
   * Clear local storage for a project
   */
  public clearLocalStorage(projectId: string): void {
    try {
      const key = `patchwave_project_${projectId}`;
      localStorage.removeItem(key);
    } catch (error) {
      console.warn("Failed to clear local storage:", error);
    }
  }

  /**
   * Enable auto-save
   */
  public enableAutoSave(): void {
    if (this.autoSaveTimer) {
      clearInterval(this.autoSaveTimer);
    }

    this.autoSaveTimer = setInterval(() => {
      this.performAutoSave();
    }, this.autoSaveInterval);
  }

  /**
   * Disable auto-save
   */
  public disableAutoSave(): void {
    if (this.autoSaveTimer) {
      clearInterval(this.autoSaveTimer);
      this.autoSaveTimer = null;
    }
  }

  /**
   * Set auto-save interval
   */
  public setAutoSaveInterval(intervalMs: number): void {
    this.autoSaveInterval = Math.max(5000, intervalMs); // Minimum 5 seconds

    if (this.autoSaveTimer) {
      this.enableAutoSave(); // Restart with new interval
    }
  }

  /**
   * Mark project as having unsaved changes
   */
  public markProjectAsChanged(projectId: string, changes: any): void {
    this.pendingChanges.set(projectId, {
      ...this.pendingChanges.get(projectId),
      ...changes,
      timestamp: Date.now(),
    });
  }

  /**
   * Get pending changes for a project
   */
  public getPendingChanges(projectId: string): any | null {
    return this.pendingChanges.get(projectId) || null;
  }

  /**
   * Clear pending changes for a project
   */
  public clearPendingChanges(projectId: string): void {
    this.pendingChanges.delete(projectId);
  }

  /**
   * Check if project has unsaved changes
   */
  public hasUnsavedChanges(projectId: string): boolean {
    return this.pendingChanges.has(projectId);
  }

  /**
   * Get all recent projects from local storage
   */
  public getRecentProjects(): string[] {
    try {
      const recent = localStorage.getItem("patchwave_recent_projects");
      return recent ? JSON.parse(recent) : [];
    } catch (error) {
      console.warn("Failed to load recent projects:", error);
      return [];
    }
  }

  /**
   * Add project to recent list
   */
  public addToRecentProjects(projectId: string): void {
    try {
      const recent = this.getRecentProjects();
      const updated = [
        projectId,
        ...recent.filter(id => id !== projectId),
      ].slice(0, 10);
      localStorage.setItem(
        "patchwave_recent_projects",
        JSON.stringify(updated)
      );
    } catch (error) {
      console.warn("Failed to update recent projects:", error);
    }
  }

  /**
   * Export project data
   */
  public async exportProject(projectId: string): Promise<string> {
    const project = await this.loadProject(projectId);
    if (!project) {
      throw new Error("Project not found");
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
  }

  /**
   * Import project data
   */
  public async importProject(data: string, name?: string): Promise<Project> {
    try {
      const parsed = JSON.parse(data);

      if (!parsed.project) {
        throw new Error("Invalid project data");
      }

      const projectData = parsed.project;

      return await this.createProject({
        name: name || projectData.name || "Imported Project",
        description: projectData.description,
        tags: projectData.tags || [],
        isPublic: false,
      });
    } catch (error) {
      console.error("Failed to import project:", error);
      throw new Error("Invalid project data");
    }
  }

  /**
   * Perform auto-save
   */
  private async performAutoSave(): Promise<void> {
    if (!this.userId || this.pendingChanges.size === 0) return;

    const promises = Array.from(this.pendingChanges.entries()).map(
      async ([projectId, changes]) => {
        try {
          await this.saveProject(projectId, changes);
          console.log(`Auto-saved project ${projectId}`);
        } catch (error) {
          console.error(`Failed to auto-save project ${projectId}:`, error);
        }
      }
    );

    await Promise.allSettled(promises);
  }

  /**
   * Setup local storage event listeners
   */
  private setupLocalStorageListeners(): void {
    // Listen for storage events from other tabs
    window.addEventListener("storage", event => {
      if (event.key?.startsWith("patchwave_project_")) {
        const projectId = event.key.replace("patchwave_project_", "");

        // Emit custom event for other parts of the app to listen to
        window.dispatchEvent(
          new CustomEvent("projectStorageChanged", {
            detail: {
              projectId,
              newValue: event.newValue,
              oldValue: event.oldValue,
            },
          })
        );
      }
    });
  }

  /**
   * Check if local data is newer than server data
   */
  private isLocalDataNewer(
    localLastSaved: string,
    serverUpdatedAt: Date
  ): boolean {
    try {
      const localDate = new Date(localLastSaved);
      return localDate > serverUpdatedAt;
    } catch {
      return false;
    }
  }

  /**
   * Cleanup
   */
  public dispose(): void {
    this.disableAutoSave();
    this.pendingChanges.clear();
  }
}
