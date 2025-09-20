"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronRight, Plus, Folder, Music, BarChart3, HelpCircle } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface SidebarNavigationProps {
  className?: string;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

const navigationSections = [
  {
    title: "Workspace",
    items: [
      { name: "Recent Projects", href: "/projects/recent", icon: Folder },
      { name: "All Projects", href: "/projects", icon: Folder },
      { name: "Templates", href: "/projects/templates", icon: Folder },
    ],
  },
  {
    title: "Tools",
    items: [
      { name: "Audio Editor", href: "/editor", icon: Music },
      { name: "Analytics", href: "/analytics", icon: BarChart3 },
      { name: "Help Center", href: "/help", icon: HelpCircle },
    ],
  },
];

export function SidebarNavigation({ 
  className, 
  isCollapsed = false, 
  onToggleCollapse 
}: SidebarNavigationProps) {
  const [openSections, setOpenSections] = useState<string[]>(["Workspace"]);
  const pathname = usePathname();

  const toggleSection = (sectionTitle: string) => {
    setOpenSections(prev => 
      prev.includes(sectionTitle)
        ? prev.filter(title => title !== sectionTitle)
        : [...prev, sectionTitle]
    );
  };

  return (
    <div className={cn(
      "bg-gray-50 border-r border-gray-200 flex flex-col transition-all duration-300",
      isCollapsed ? "w-16" : "w-64",
      className
    )}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <h2 className="text-lg font-semibold text-gray-900">Navigation</h2>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleCollapse}
            className="p-1"
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Quick Actions */}
      {!isCollapsed && (
        <div className="p-4 border-b border-gray-200">
          <Button className="w-full" size="sm">
            <Plus className="h-4 w-4 mr-2" />
            New Project
          </Button>
        </div>
      )}

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto">
        {navigationSections.map((section) => (
          <Collapsible
            key={section.title}
            open={openSections.includes(section.title)}
            onOpenChange={() => toggleSection(section.title)}
          >
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100",
                  isCollapsed && "px-2"
                )}
              >
                {isCollapsed ? (
                  <section.items[0].icon className="h-4 w-4" />
                ) : (
                  <>
                    <ChevronDown className={cn(
                      "h-4 w-4 mr-2 transition-transform",
                      openSections.includes(section.title) ? "rotate-180" : ""
                    )} />
                    {section.title}
                  </>
                )}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "flex items-center px-4 py-2 text-sm transition-colors",
                      isActive
                        ? "bg-blue-100 text-blue-700 border-r-2 border-blue-700"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                      isCollapsed && "px-2 justify-center"
                    )}
                    title={isCollapsed ? item.name : undefined}
                  >
                    <Icon className={cn("h-4 w-4", !isCollapsed && "mr-3")} />
                    {!isCollapsed && item.name}
                  </Link>
                );
              })}
            </CollapsibleContent>
          </Collapsible>
        ))}
      </div>

      {/* Footer */}
      {!isCollapsed && (
        <div className="p-4 border-t border-gray-200">
          <div className="text-xs text-gray-500">
            <div>Patchwave v1.0.0</div>
            <div>© 2024 All rights reserved</div>
          </div>
        </div>
      )}
    </div>
  );
}
