"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ChevronRight, Home } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ReactNode;
}

interface BreadcrumbsProps {
  className?: string;
  items?: BreadcrumbItem[];
  showHome?: boolean;
  separator?: React.ReactNode;
  maxItems?: number;
}

// Default breadcrumb mapping based on pathname
const getBreadcrumbsFromPath = (pathname: string): BreadcrumbItem[] => {
  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbs: BreadcrumbItem[] = [];

  let currentPath = "";

  segments.forEach((segment, index) => {
    currentPath += `/${segment}`;

    // Convert segment to readable label
    const label = segment
      .split("-")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

    breadcrumbs.push({
      label,
      href: index === segments.length - 1 ? undefined : currentPath,
    });
  });

  return breadcrumbs;
};

export function Breadcrumbs({
  className,
  items,
  showHome = true,
  separator = <ChevronRight className="h-4 w-4" />,
  maxItems = 5,
}: BreadcrumbsProps) {
  const pathname = usePathname();

  // Use provided items or generate from pathname
  const breadcrumbItems = items || getBreadcrumbsFromPath(pathname);

  // Limit items if maxItems is specified
  const displayItems =
    maxItems && breadcrumbItems.length > maxItems
      ? [
          ...breadcrumbItems.slice(0, 1),
          { label: "...", href: undefined },
          ...breadcrumbItems.slice(-(maxItems - 2)),
        ]
      : breadcrumbItems;

  if (breadcrumbItems.length === 0) {
    return null;
  }

  return (
    <nav
      className={cn("flex items-center space-x-1 text-sm", className)}
      aria-label="Breadcrumb"
    >
      {showHome && (
        <>
          <Link
            href="/"
            className="text-gray-500 hover:text-gray-700 transition-colors"
            aria-label="Home"
          >
            <Home className="h-4 w-4" />
          </Link>
          {displayItems.length > 0 && (
            <span className="text-gray-400" aria-hidden="true">
              {separator}
            </span>
          )}
        </>
      )}

      {displayItems.map((item, index) => {
        const isLast = index === displayItems.length - 1;
        const isEllipsis = item.label === "...";

        return (
          <React.Fragment key={index}>
            {isEllipsis ? (
              <span className="text-gray-500 px-2">...</span>
            ) : (
              <div className="flex items-center">
                {item.icon && (
                  <span className="mr-1 text-gray-500">{item.icon}</span>
                )}
                {item.href && !isLast ? (
                  <Link
                    href={item.href}
                    className="text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    className={cn(
                      "font-medium",
                      isLast ? "text-gray-900" : "text-gray-500"
                    )}
                    aria-current={isLast ? "page" : undefined}
                  >
                    {item.label}
                  </span>
                )}
              </div>
            )}

            {!isLast && (
              <span className="text-gray-400" aria-hidden="true">
                {separator}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

// Utility function to create breadcrumb items
export function createBreadcrumbItem(
  label: string,
  href?: string,
  icon?: React.ReactNode
): BreadcrumbItem {
  return { label, href, icon };
}

// Predefined breadcrumb configurations for common pages
export const breadcrumbConfigs = {
  projects: [createBreadcrumbItem("Projects", "/projects")],
  project: (projectName: string, projectId: string) => [
    createBreadcrumbItem("Projects", "/projects"),
    createBreadcrumbItem(projectName, `/projects/${projectId}`),
  ],
  editor: (projectName?: string, projectId?: string) => {
    const items = [createBreadcrumbItem("Editor", "/editor")];
    if (projectName && projectId) {
      items.unshift(createBreadcrumbItem("Projects", "/projects"));
      items.splice(
        1,
        0,
        createBreadcrumbItem(projectName, `/projects/${projectId}`)
      );
    }
    return items;
  },
  dashboard: [createBreadcrumbItem("Dashboard", "/dashboard")],
  profile: [createBreadcrumbItem("Profile", "/profile")],
  settings: [createBreadcrumbItem("Settings", "/settings")],
};
