"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Input } from "../ui/input";
import { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts";
import { KeyboardShortcut } from "../../lib/keyboard-shortcuts";
import { Search, Keyboard, Play, Edit, File, Globe } from "lucide-react";

interface KeyboardShortcutsHelpProps {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function KeyboardShortcutsHelp({
  trigger,
  open,
  onOpenChange,
}: KeyboardShortcutsHelpProps) {
  const { categories, formatKeys } = useKeyboardShortcuts({ autoStart: false });
  const [searchTerm, setSearchTerm] = useState("");
  const [internalOpen, setInternalOpen] = useState(false);

  const isOpen = open !== undefined ? open : internalOpen;
  const setIsOpen = onOpenChange || setInternalOpen;

  const getCategoryIcon = (categoryId: string) => {
    switch (categoryId) {
      case "global":
        return <Globe className="w-4 h-4" />;
      case "transport":
        return <Play className="w-4 h-4" />;
      case "editor":
        return <Edit className="w-4 h-4" />;
      case "edit":
        return <Edit className="w-4 h-4" />;
      case "file":
        return <File className="w-4 h-4" />;
      default:
        return <Keyboard className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (categoryId: string) => {
    switch (categoryId) {
      case "global":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "transport":
        return "bg-green-100 text-green-800 border-green-200";
      case "editor":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "edit":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "file":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const filteredCategories = categories
    .map(category => ({
      ...category,
      shortcuts: category.shortcuts.filter(
        shortcut =>
          shortcut.description
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          shortcut.keys.some(key =>
            key.toLowerCase().includes(searchTerm.toLowerCase())
          )
      ),
    }))
    .filter(category => category.shortcuts.length > 0);

  const allShortcuts = categories.flatMap(category => category.shortcuts);
  const filteredAllShortcuts = allShortcuts.filter(
    shortcut =>
      shortcut.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shortcut.keys.some(key =>
        key.toLowerCase().includes(searchTerm.toLowerCase())
      )
  );

  const defaultTrigger = (
    <Button variant="outline" className="gap-2">
      <Keyboard className="w-4 h-4" />
      Shortcuts
    </Button>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger || defaultTrigger}</DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="w-5 h-5" />
            Keyboard Shortcuts
          </DialogTitle>
          <DialogDescription>
            Master Patchwave with these keyboard shortcuts for faster workflow.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search shortcuts..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Tabs */}
          <Tabs defaultValue="categories" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="categories">By Category</TabsTrigger>
              <TabsTrigger value="all">All Shortcuts</TabsTrigger>
            </TabsList>

            <TabsContent value="categories" className="space-y-4">
              {filteredCategories.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No shortcuts found matching "{searchTerm}"
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredCategories.map(category => (
                    <Card key={category.id}>
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-base">
                          {getCategoryIcon(category.id)}
                          {category.name}
                          <Badge
                            variant="outline"
                            className={getCategoryColor(category.id)}
                          >
                            {category.shortcuts.length}
                          </Badge>
                        </CardTitle>
                        <CardDescription className="text-sm">
                          {category.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="grid gap-2">
                          {category.shortcuts.map(shortcut => (
                            <div
                              key={shortcut.id}
                              className="flex items-center justify-between py-2 px-3 rounded-md hover:bg-gray-50"
                            >
                              <div className="flex-1">
                                <div className="text-sm font-medium text-gray-900">
                                  {shortcut.description}
                                </div>
                              </div>
                              <div className="flex items-center gap-1 ml-4">
                                {shortcut.keys.map((key, index) => (
                                  <React.Fragment key={index}>
                                    <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-md">
                                      {key}
                                    </kbd>
                                    {index < shortcut.keys.length - 1 && (
                                      <span className="text-xs text-gray-400">
                                        +
                                      </span>
                                    )}
                                  </React.Fragment>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="all" className="space-y-4">
              {filteredAllShortcuts.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No shortcuts found matching "{searchTerm}"
                </div>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Keyboard className="w-4 h-4" />
                      All Shortcuts
                      <Badge variant="outline">
                        {filteredAllShortcuts.length}
                      </Badge>
                    </CardTitle>
                    <CardDescription>
                      Complete list of all available keyboard shortcuts
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-2">
                      {filteredAllShortcuts.map(shortcut => (
                        <div
                          key={shortcut.id}
                          className="flex items-center justify-between py-2 px-3 rounded-md hover:bg-gray-50"
                        >
                          <div className="flex items-center gap-3 flex-1">
                            <Badge
                              variant="outline"
                              className={getCategoryColor(shortcut.category)}
                            >
                              {getCategoryIcon(shortcut.category)}
                              <span className="ml-1 capitalize">
                                {shortcut.category}
                              </span>
                            </Badge>
                            <div className="text-sm font-medium text-gray-900">
                              {shortcut.description}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 ml-4">
                            {shortcut.keys.map((key, index) => (
                              <React.Fragment key={index}>
                                <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-md">
                                  {key}
                                </kbd>
                                {index < shortcut.keys.length - 1 && (
                                  <span className="text-xs text-gray-400">
                                    +
                                  </span>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="text-sm text-gray-600">
              Press{" "}
              <kbd className="px-1 py-0.5 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">
                Ctrl + ?
              </kbd>{" "}
              to open this help anytime
            </div>
            <Button onClick={() => setIsOpen(false)}>Close</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
