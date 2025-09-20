"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Plus,
  FolderPlus,
  FileText,
  Music,
  Share2,
  Download,
  Upload,
  Settings,
  Zap,
  Star,
  Clock,
} from "lucide-react";

interface QuickAction {
  id: string;
  label: string;
  description?: string;
  icon: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "default" | "primary" | "secondary";
  badge?: string;
  disabled?: boolean;
  shortcut?: string;
}

interface QuickActionsProps {
  className?: string;
  variant?: "horizontal" | "vertical" | "grid";
  showLabels?: boolean;
  showTooltips?: boolean;
  maxActions?: number;
  onActionClick?: (action: QuickAction) => void;
}

const defaultActions: QuickAction[] = [
  {
    id: "new-project",
    label: "New Project",
    description: "Create a new audio project",
    icon: <Plus className="h-4 w-4" />,
    href: "/projects/new",
    variant: "primary",
    shortcut: "⌘N",
  },
  {
    id: "new-folder",
    label: "New Folder",
    description: "Organize your projects",
    icon: <FolderPlus className="h-4 w-4" />,
    onClick: () => console.log("Create folder"),
  },
  {
    id: "import",
    label: "Import",
    description: "Import audio files or projects",
    icon: <Upload className="h-4 w-4" />,
    onClick: () => console.log("Import files"),
  },
  {
    id: "export",
    label: "Export",
    description: "Export your project",
    icon: <Download className="h-4 w-4" />,
    onClick: () => console.log("Export project"),
  },
  {
    id: "share",
    label: "Share",
    description: "Share with collaborators",
    icon: <Share2 className="h-4 w-4" />,
    onClick: () => console.log("Share project"),
  },
  {
    id: "templates",
    label: "Templates",
    description: "Browse project templates",
    icon: <FileText className="h-4 w-4" />,
    href: "/templates",
  },
  {
    id: "recent",
    label: "Recent",
    description: "View recent projects",
    icon: <Clock className="h-4 w-4" />,
    href: "/projects/recent",
  },
  {
    id: "favorites",
    label: "Favorites",
    description: "Your starred projects",
    icon: <Star className="h-4 w-4" />,
    href: "/projects/favorites",
  },
  {
    id: "settings",
    label: "Settings",
    description: "App preferences",
    icon: <Settings className="h-4 w-4" />,
    href: "/settings",
  },
];

export function QuickActions({
  className,
  variant = "horizontal",
  showLabels = true,
  showTooltips = true,
  maxActions,
  onActionClick,
}: QuickActionsProps) {
  const router = useRouter();

  const actions = maxActions
    ? defaultActions.slice(0, maxActions)
    : defaultActions;

  const handleActionClick = (action: QuickAction) => {
    onActionClick?.(action);

    if (action.onClick) {
      action.onClick();
    } else if (action.href) {
      router.push(action.href);
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case "vertical":
        return "flex flex-col space-y-2";
      case "grid":
        return "grid grid-cols-2 gap-2";
      default:
        return "flex items-center space-x-2";
    }
  };

  const getButtonSize = () => {
    switch (variant) {
      case "grid":
        return "sm";
      case "vertical":
        return "sm";
      default:
        return "sm";
    }
  };

  const ActionButton = ({ action }: { action: QuickAction }) => {
    const button = (
      <Button
        variant={action.variant || "outline"}
        size={getButtonSize()}
        onClick={() => handleActionClick(action)}
        disabled={action.disabled}
        className={cn(
          "flex items-center space-x-2",
          variant === "grid" && "w-full justify-start",
          variant === "vertical" && "w-full justify-start",
          action.disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        {action.icon}
        {showLabels && <span className="truncate">{action.label}</span>}
        {action.badge && (
          <Badge variant="secondary" className="ml-auto text-xs">
            {action.badge}
          </Badge>
        )}
      </Button>
    );

    if (showTooltips && !showLabels) {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>{button}</TooltipTrigger>
            <TooltipContent>
              <div className="text-center">
                <div className="font-medium">{action.label}</div>
                {action.description && (
                  <div className="text-xs text-gray-500 mt-1">
                    {action.description}
                  </div>
                )}
                {action.shortcut && (
                  <div className="text-xs text-gray-400 mt-1">
                    {action.shortcut}
                  </div>
                )}
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    return button;
  };

  return (
    <div className={cn("quick-actions", getVariantClasses(), className)}>
      {actions.map(action => (
        <ActionButton key={action.id} action={action} />
      ))}
    </div>
  );
}

// Specialized quick action components for common use cases
export function ProjectQuickActions({ className }: { className?: string }) {
  const projectActions: QuickAction[] = [
    {
      id: "new-project",
      label: "New Project",
      icon: <Plus className="h-4 w-4" />,
      href: "/projects/new",
      variant: "primary",
    },
    {
      id: "import-project",
      label: "Import",
      icon: <Upload className="h-4 w-4" />,
      onClick: () => console.log("Import project"),
    },
    {
      id: "templates",
      label: "Templates",
      icon: <FileText className="h-4 w-4" />,
      href: "/templates",
    },
  ];

  return (
    <QuickActions
      className={className}
      variant="horizontal"
      showLabels={true}
      maxActions={3}
    />
  );
}

export function EditorQuickActions({ className }: { className?: string }) {
  const editorActions: QuickAction[] = [
    {
      id: "save",
      label: "Save",
      icon: <Zap className="h-4 w-4" />,
      onClick: () => console.log("Save project"),
      shortcut: "⌘S",
    },
    {
      id: "export",
      label: "Export",
      icon: <Download className="h-4 w-4" />,
      onClick: () => console.log("Export audio"),
    },
    {
      id: "share",
      label: "Share",
      icon: <Share2 className="h-4 w-4" />,
      onClick: () => console.log("Share project"),
    },
  ];

  return (
    <QuickActions
      className={className}
      variant="horizontal"
      showLabels={true}
      maxActions={3}
    />
  );
}
