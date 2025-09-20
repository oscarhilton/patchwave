"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Search,
  Clock,
  TrendingUp,
  FileText,
  Music,
  User,
  X,
  Command as CommandIcon,
} from "lucide-react";

interface SearchResult {
  id: string;
  title: string;
  description?: string;
  type: "project" | "node" | "help" | "user" | "recent";
  href: string;
  icon?: React.ReactNode;
  tags?: string[];
}

interface SearchBarProps {
  className?: string;
  placeholder?: string;
  showShortcuts?: boolean;
  maxResults?: number;
  onSearch?: (query: string) => void;
  onResultSelect?: (result: SearchResult) => void;
}

// Mock search results - in a real app, this would come from an API
const mockSearchResults: SearchResult[] = [
  {
    id: "1",
    title: "My Audio Project",
    description: "Latest project with synthesizer nodes",
    type: "project",
    href: "/projects/1",
    icon: <Music className="h-4 w-4" />,
    tags: ["audio", "synthesizer"],
  },
  {
    id: "2",
    title: "Oscillator Node",
    description: "Generate sine, square, and sawtooth waves",
    type: "node",
    href: "/help/nodes/oscillator",
    icon: <Music className="h-4 w-4" />,
    tags: ["audio", "generator"],
  },
  {
    id: "3",
    title: "Getting Started Guide",
    description: "Learn the basics of Patchwave",
    type: "help",
    href: "/help/getting-started",
    icon: <FileText className="h-4 w-4" />,
    tags: ["tutorial", "beginner"],
  },
  {
    id: "4",
    title: "John Doe",
    description: "Collaborator on recent projects",
    type: "user",
    href: "/users/john-doe",
    icon: <User className="h-4 w-4" />,
  },
];

const recentSearches = [
  "oscillator",
  "filter node",
  "my project",
  "audio effects",
];

const trendingSearches = [
  "synthesizer",
  "audio processing",
  "collaboration",
  "export audio",
];

export function SearchBar({
  className,
  placeholder = "Search projects, nodes, or help...",
  showShortcuts = true,
  maxResults = 8,
  onSearch,
  onResultSelect,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Mock search function
  const search = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));

    // Filter mock results based on query
    const filteredResults = mockSearchResults.filter(
      result =>
        result.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        result.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        result.tags?.some(tag =>
          tag.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    setResults(filteredResults.slice(0, maxResults));
    setIsLoading(false);
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      search(query);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleResultSelect = (result: SearchResult) => {
    onResultSelect?.(result);
    router.push(result.href);
    setIsOpen(false);
    setQuery("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const clearSearch = () => {
    setQuery("");
    setResults([]);
    inputRef.current?.focus();
  };

  const getResultIcon = (type: SearchResult["type"]) => {
    switch (type) {
      case "project":
        return <Music className="h-4 w-4 text-blue-500" />;
      case "node":
        return <FileText className="h-4 w-4 text-green-500" />;
      case "help":
        return <FileText className="h-4 w-4 text-purple-500" />;
      case "user":
        return <User className="h-4 w-4 text-orange-500" />;
      case "recent":
        return <Clock className="h-4 w-4 text-gray-500" />;
      default:
        return <Search className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className={cn("relative", className)}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              ref={inputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsOpen(true)}
              placeholder={placeholder}
              className="pl-10 pr-10 w-full"
            />
            {query && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearSearch}
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
              >
                <X className="h-3 w-3" />
              </Button>
            )}
            {showShortcuts && !query && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                <kbd className="px-1.5 py-0.5 text-xs bg-gray-100 border border-gray-300 rounded">
                  ⌘
                </kbd>
                <kbd className="px-1.5 py-0.5 text-xs bg-gray-100 border border-gray-300 rounded">
                  K
                </kbd>
              </div>
            )}
          </div>
        </PopoverTrigger>

        <PopoverContent className="w-96 p-0" align="start">
          <Command>
            <CommandList>
              {!query && (
                <>
                  {/* Recent Searches */}
                  {recentSearches.length > 0 && (
                    <CommandGroup heading="Recent">
                      {recentSearches.map((search, index) => (
                        <CommandItem
                          key={index}
                          onSelect={() => {
                            setQuery(search);
                            onSearch?.(search);
                          }}
                          className="flex items-center space-x-2"
                        >
                          <Clock className="h-4 w-4 text-gray-500" />
                          <span>{search}</span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}

                  {/* Trending Searches */}
                  {trendingSearches.length > 0 && (
                    <CommandGroup heading="Trending">
                      {trendingSearches.map((search, index) => (
                        <CommandItem
                          key={index}
                          onSelect={() => {
                            setQuery(search);
                            onSearch?.(search);
                          }}
                          className="flex items-center space-x-2"
                        >
                          <TrendingUp className="h-4 w-4 text-gray-500" />
                          <span>{search}</span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}
                </>
              )}

              {/* Search Results */}
              {query && (
                <>
                  {isLoading ? (
                    <CommandEmpty>Searching...</CommandEmpty>
                  ) : results.length > 0 ? (
                    <CommandGroup heading="Results">
                      {results.map(result => (
                        <CommandItem
                          key={result.id}
                          onSelect={() => handleResultSelect(result)}
                          className="flex items-start space-x-3 p-3"
                        >
                          <div className="flex-shrink-0 mt-0.5">
                            {result.icon || getResultIcon(result.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-gray-900 truncate">
                              {result.title}
                            </div>
                            {result.description && (
                              <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                                {result.description}
                              </div>
                            )}
                            {result.tags && result.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {result.tags.map((tag, index) => (
                                  <Badge
                                    key={index}
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  ) : (
                    <CommandEmpty>No results found for "{query}"</CommandEmpty>
                  )}
                </>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
