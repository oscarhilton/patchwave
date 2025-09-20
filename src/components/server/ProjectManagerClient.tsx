"use client";

import { ProjectManager } from "../project/project-manager";
import { ProjectManagerProps } from "../project/project-manager";

export function ProjectManagerClient(props: ProjectManagerProps) {
  return <ProjectManager {...props} />;
}
