import {
  type CreateProjectInput,
  type UpdateProjectInput,
  type ProjectFilters,
  type Project,
  type ProjectListResponse,
} from "@/types/project";

export class ProjectApiClient {
  private baseUrl = "/api/projects";

  async createProject(data: CreateProjectInput): Promise<Project> {
    const response = await fetch(this.baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to create project");
    }

    return response.json();
  }

  async getProject(projectId: string): Promise<Project | null> {
    const response = await fetch(`${this.baseUrl}/${projectId}`);

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to fetch project");
    }

    return response.json();
  }

  async updateProject(
    projectId: string,
    data: UpdateProjectInput
  ): Promise<Project> {
    const response = await fetch(`${this.baseUrl}/${projectId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to update project");
    }

    return response.json();
  }

  async deleteProject(projectId: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/${projectId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to delete project");
    }
  }

  async listProjects(filters: ProjectFilters): Promise<ProjectListResponse> {
    const searchParams = new URLSearchParams();

    if (filters.search) searchParams.set("search", filters.search);
    if (filters.tags?.length) searchParams.set("tags", filters.tags.join(","));
    if (filters.isPublic !== undefined)
      searchParams.set("isPublic", String(filters.isPublic));
    if (filters.userId) searchParams.set("userId", filters.userId);
    if (filters.sortBy) searchParams.set("sortBy", filters.sortBy);
    if (filters.sortOrder) searchParams.set("sortOrder", filters.sortOrder);
    if (filters.limit) searchParams.set("limit", String(filters.limit));
    if (filters.offset) searchParams.set("offset", String(filters.offset));

    const response = await fetch(`${this.baseUrl}?${searchParams.toString()}`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to fetch projects");
    }

    return response.json();
  }

  async duplicateProject(projectId: string, newName: string): Promise<Project> {
    const response = await fetch(`${this.baseUrl}/${projectId}/duplicate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: newName }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to duplicate project");
    }

    return response.json();
  }

  async exportProject(projectId: string): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/${projectId}/export`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to export project");
    }

    return response.blob();
  }

  async importProject(file: File): Promise<Project> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${this.baseUrl}/import`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to import project");
    }

    return response.json();
  }
}

export const projectApiClient = new ProjectApiClient();
