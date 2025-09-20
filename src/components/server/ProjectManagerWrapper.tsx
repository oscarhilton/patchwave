import { Suspense } from "react";
import { ProjectManagerProps } from "../project/project-manager";
import { ProjectManagerClient } from "./ProjectManagerClient";

interface ProjectManagerWrapperProps extends ProjectManagerProps {
  // Additional server-side props can be added here
  className?: string;
}

export async function ProjectManagerWrapper(props: ProjectManagerWrapperProps) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-2 text-gray-600">Loading projects...</span>
        </div>
      }
    >
      <ProjectManagerClient {...props} />
    </Suspense>
  );
}
