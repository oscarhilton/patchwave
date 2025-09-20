"use client";

import React, { useState, useEffect } from "react";
import { useProjectManager } from "@/hooks/useProjectManager";
import { CreateProjectSchema, type CreateProjectInput } from "@/types/project";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Plus,
  FolderOpen,
  Save,
  Download,
  Upload,
  Copy,
  Trash2,
  Clock,
  Users,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export interface ProjectManagerProps {
  onProjectSelect?: (projectId: string) => void;
  onProjectCreate?: (project: any) => void;
  className?: string;
}

export function ProjectManager({
  onProjectSelect,
  onProjectCreate,
  className,
}: ProjectManagerProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showPublicOnly, setShowPublicOnly] = useState(false);
  const [importData, setImportData] = useState("");
  const [importName, setImportName] = useState("");

  const {
    currentProject,
    isLoading,
    error,
    createProject,
    loadProject,
    deleteProject,
    duplicateProject,
    listProjects,
    exportProject,
    importProject,
    recentProjects,
    clearError,
  } = useProjectManager();

  const { toast } = useToast();

  // Load projects on mount
  useEffect(() => {
    loadProjectsList();
  }, []);

  const loadProjectsList = async () => {
    setIsLoadingProjects(true);
    try {
      const result = await listProjects({
        search: searchQuery || undefined,
        isPublic: showPublicOnly || undefined,
        limit: 50,
      });
      setProjects(result.projects);
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to load projects",
        variant: "destructive",
      });
    } finally {
      setIsLoadingProjects(false);
    }
  };

  const handleCreateProject = async (data: CreateProjectInput) => {
    try {
      const project = await createProject(data);
      setIsCreateDialogOpen(false);
      toast({
        title: "Success",
        description: "Project created successfully",
      });
      onProjectCreate?.(project);
      loadProjectsList();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to create project",
        variant: "destructive",
      });
    }
  };

  const handleLoadProject = async (projectId: string) => {
    try {
      await loadProject(projectId);
      toast({
        title: "Success",
        description: "Project loaded successfully",
      });
      onProjectSelect?.(projectId);
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to load project",
        variant: "destructive",
      });
    }
  };

  const handleDeleteProject = async (
    projectId: string,
    projectName: string
  ) => {
    if (
      !confirm(
        `Are you sure you want to delete "${projectName}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      await deleteProject(projectId);
      toast({
        title: "Success",
        description: "Project deleted successfully",
      });
      loadProjectsList();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to delete project",
        variant: "destructive",
      });
    }
  };

  const handleDuplicateProject = async (
    projectId: string,
    projectName: string
  ) => {
    try {
      const newProject = await duplicateProject(
        projectId,
        `${projectName} (Copy)`
      );
      toast({
        title: "Success",
        description: "Project duplicated successfully",
      });
      loadProjectsList();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to duplicate project",
        variant: "destructive",
      });
    }
  };

  const handleExportProject = async (
    projectId: string,
    projectName: string
  ) => {
    try {
      const data = await exportProject(projectId);
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${projectName.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.patchwave`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Success",
        description: "Project exported successfully",
      });
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to export project",
        variant: "destructive",
      });
    }
  };

  const handleImportProject = async () => {
    if (!importData.trim()) {
      toast({
        title: "Error",
        description: "Please provide project data to import",
        variant: "destructive",
      });
      return;
    }

    try {
      const project = await importProject(importData, importName || undefined);
      setIsImportDialogOpen(false);
      setImportData("");
      setImportName("");
      toast({
        title: "Success",
        description: "Project imported successfully",
      });
      loadProjectsList();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to import project",
        variant: "destructive",
      });
    }
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = e => {
      const content = e.target?.result as string;
      setImportData(content);
      setImportName(file.name.replace(/\.[^/.]+$/, ""));
    };
    reader.readAsText(file);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-muted-foreground">
            Manage your audio/visual compositions
          </p>
        </div>

        <div className="flex gap-2">
          <Dialog
            open={isImportDialogOpen}
            onOpenChange={setIsImportDialogOpen}
          >
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Upload className="h-4 w-4 mr-2" />
                Import
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Import Project</DialogTitle>
                <DialogDescription>
                  Import a project from a file or paste project data
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="import-file">Import from file</Label>
                  <Input
                    id="import-file"
                    type="file"
                    accept=".patchwave,.json"
                    onChange={handleFileImport}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="import-name">Project name (optional)</Label>
                  <Input
                    id="import-name"
                    value={importName}
                    onChange={e => setImportName(e.target.value)}
                    placeholder="Enter project name"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="import-data">Project data</Label>
                  <Textarea
                    id="import-data"
                    value={importData}
                    onChange={e => setImportData(e.target.value)}
                    placeholder="Paste project JSON data here..."
                    rows={6}
                    className="mt-1"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsImportDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleImportProject}
                    disabled={!importData.trim()}
                  >
                    Import
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog
            open={isCreateDialogOpen}
            onOpenChange={setIsCreateDialogOpen}
          >
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Project
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Project</DialogTitle>
                <DialogDescription>
                  Create a new audio/visual composition
                </DialogDescription>
              </DialogHeader>
              <CreateProjectForm onSubmit={handleCreateProject} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex gap-4 items-center">
        <div className="flex-1">
          <Input
            placeholder="Search projects..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter") {
                loadProjectsList();
              }
            }}
          />
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="public-only">Public only</Label>
          <Switch
            id="public-only"
            checked={showPublicOnly}
            onCheckedChange={setShowPublicOnly}
          />
        </div>
        <Button
          variant="outline"
          onClick={loadProjectsList}
          disabled={isLoadingProjects}
        >
          <FolderOpen className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Current Project Info */}
      {currentProject && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5" />
              Current Project
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">{currentProject.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {currentProject.description || "No description"}
                </p>
                <div className="flex gap-2 mt-2">
                  {currentProject.tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {currentProject.isPublic && (
                    <Badge variant="outline" className="text-xs">
                      <Users className="h-3 w-3 mr-1" />
                      Public
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handleExportProject(currentProject.id, currentProject.name)
                  }
                >
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error Display */}
      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <p className="text-destructive">{error}</p>
              <Button variant="ghost" size="sm" onClick={clearError}>
                Dismiss
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Projects List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoadingProjects
          ? Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-3 bg-muted rounded w-full mb-2"></div>
                  <div className="h-3 bg-muted rounded w-2/3"></div>
                </CardContent>
              </Card>
            ))
          : projects.map(project => (
              <ProjectCard
                key={project.id}
                project={project}
                isCurrent={currentProject?.id === project.id}
                onLoad={() => handleLoadProject(project.id)}
                onDelete={() => handleDeleteProject(project.id, project.name)}
                onDuplicate={() =>
                  handleDuplicateProject(project.id, project.name)
                }
                onExport={() => handleExportProject(project.id, project.name)}
              />
            ))}
      </div>

      {projects.length === 0 && !isLoadingProjects && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No projects found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || showPublicOnly
                  ? "Try adjusting your search or filters"
                  : "Create your first project to get started"}
              </p>
              {!searchQuery && !showPublicOnly && (
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Project
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Create Project Form Component
function CreateProjectForm({
  onSubmit,
}: {
  onSubmit: (data: CreateProjectInput) => void;
}) {
  const [formData, setFormData] = useState<CreateProjectInput>({
    name: "",
    description: "",
    isPublic: false,
    tags: [],
  });
  const [tagInput, setTagInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({ name: "", description: "", isPublic: false, tags: [] });
    setTagInput("");
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove),
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Project Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={e =>
            setFormData(prev => ({ ...prev, name: e.target.value }))
          }
          placeholder="Enter project name"
          required
          className="mt-1"
        />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={e =>
            setFormData(prev => ({ ...prev, description: e.target.value }))
          }
          placeholder="Enter project description (optional)"
          rows={3}
          className="mt-1"
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="isPublic"
          checked={formData.isPublic}
          onCheckedChange={checked =>
            setFormData(prev => ({ ...prev, isPublic: checked }))
          }
        />
        <Label htmlFor="isPublic">Make project public</Label>
      </div>

      <div>
        <Label htmlFor="tags">Tags</Label>
        <div className="flex gap-2 mt-1">
          <Input
            id="tags"
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            placeholder="Add a tag"
            onKeyDown={e => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }}
          />
          <Button type="button" variant="outline" onClick={addTag}>
            Add
          </Button>
        </div>
        {formData.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {formData.tags.map(tag => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-1 hover:text-destructive"
                >
                  ×
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={!formData.name.trim()}>
          Create Project
        </Button>
      </div>
    </form>
  );
}

// Project Card Component
function ProjectCard({
  project,
  isCurrent,
  onLoad,
  onDelete,
  onDuplicate,
  onExport,
}: {
  project: any;
  isCurrent: boolean;
  onLoad: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onExport: () => void;
}) {
  return (
    <Card className={isCurrent ? "ring-2 ring-primary" : ""}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{project.name}</CardTitle>
            <CardDescription className="mt-1">
              {project.description || "No description"}
            </CardDescription>
          </div>
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={onExport}>
              <Download className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onDuplicate}>
              <Copy className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1">
            {project.tags.map((tag: string) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {project.isPublic && (
              <Badge variant="outline" className="text-xs">
                <Users className="h-3 w-3 mr-1" />
                Public
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {new Date(project.updatedAt).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {project.user?.displayName || "Unknown User"}
            </div>
          </div>

          <Separator />

          <div className="flex gap-2">
            <Button
              onClick={onLoad}
              className="flex-1"
              variant={isCurrent ? "default" : "outline"}
              size="sm"
            >
              {isCurrent ? (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Current
                </>
              ) : (
                <>
                  <FolderOpen className="h-4 w-4 mr-2" />
                  Load
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
