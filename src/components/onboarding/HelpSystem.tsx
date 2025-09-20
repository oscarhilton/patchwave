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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import {
  HelpCircle,
  Search,
  Book,
  Video,
  MessageCircle,
  ExternalLink,
  FileText,
  Play,
} from "lucide-react";

interface HelpArticle {
  id: string;
  title: string;
  description: string;
  category: string;
  content: string;
  tags: string[];
  lastUpdated: string;
  difficulty: "beginner" | "intermediate" | "advanced";
}

interface HelpVideo {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: string;
  thumbnail: string;
  url: string;
  tags: string[];
}

interface HelpSystemProps {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const HELP_ARTICLES: HelpArticle[] = [
  {
    id: "getting-started",
    title: "Getting Started with Patchwave",
    description: "Learn the basics of creating audio/visual compositions",
    category: "Basics",
    content: `
      <h2>Welcome to Patchwave!</h2>
      <p>Patchwave is a collaborative audio/visual playground where you can create real-time compositions using a node-based interface.</p>
      
      <h3>Key Concepts</h3>
      <ul>
        <li><strong>Nodes:</strong> Building blocks that process audio or visual data</li>
        <li><strong>Connections:</strong> Links between nodes that pass data</li>
        <li><strong>Canvas:</strong> The workspace where you build your composition</li>
        <li><strong>Transport:</strong> Controls for playback, recording, and tempo</li>
      </ul>
      
      <h3>Your First Composition</h3>
      <ol>
        <li>Drag an Oscillator node from the Node Library</li>
        <li>Connect it to an Output node</li>
        <li>Press the Play button or Spacebar</li>
        <li>Adjust the oscillator frequency to hear different tones</li>
      </ol>
    `,
    tags: ["basics", "tutorial", "getting-started"],
    lastUpdated: "2024-01-15",
    difficulty: "beginner",
  },
  {
    id: "node-types",
    title: "Understanding Node Types",
    description: "Learn about different types of nodes and their functions",
    category: "Nodes",
    content: `
      <h2>Node Types in Patchwave</h2>
      
      <h3>Audio Nodes</h3>
      <ul>
        <li><strong>Oscillator:</strong> Generates audio waveforms (sine, square, sawtooth, triangle)</li>
        <li><strong>Filter:</strong> Modifies audio frequency content</li>
        <li><strong>Gain:</strong> Controls audio volume and amplitude</li>
        <li><strong>Delay:</strong> Creates echo and delay effects</li>
        <li><strong>Reverb:</strong> Adds spatial audio effects</li>
      </ul>
      
      <h3>Visual Nodes</h3>
      <ul>
        <li><strong>Oscilloscope:</strong> Displays audio waveforms visually</li>
        <li><strong>Spectrum Analyzer:</strong> Shows frequency content</li>
        <li><strong>Audio Meter:</strong> Displays audio levels</li>
      </ul>
      
      <h3>Control Nodes</h3>
      <ul>
        <li><strong>Input:</strong> Receives external audio input</li>
        <li><strong>Output:</strong> Sends audio to speakers/headphones</li>
        <li><strong>Mixer:</strong> Combines multiple audio sources</li>
      </ul>
    `,
    tags: ["nodes", "audio", "visual", "reference"],
    lastUpdated: "2024-01-15",
    difficulty: "beginner",
  },
  {
    id: "collaboration",
    title: "Collaborative Editing",
    description: "Work together with others in real-time",
    category: "Collaboration",
    content: `
      <h2>Collaborative Editing</h2>
      <p>Patchwave supports real-time collaborative editing, allowing multiple users to work on the same composition simultaneously.</p>
      
      <h3>Getting Started with Collaboration</h3>
      <ol>
        <li>Create a new project or open an existing one</li>
        <li>Click the "Share" button in the top toolbar</li>
        <li>Copy the share link and send it to collaborators</li>
        <li>Collaborators can join and see your changes in real-time</li>
      </ol>
      
      <h3>Collaboration Features</h3>
      <ul>
        <li><strong>Real-time sync:</strong> See changes as they happen</li>
        <li><strong>User presence:</strong> See who's online and what they're editing</li>
        <li><strong>Conflict resolution:</strong> Automatic merging of compatible changes</li>
        <li><strong>Chat:</strong> Communicate with collaborators</li>
      </ul>
      
      <h3>Best Practices</h3>
      <ul>
        <li>Communicate before making major changes</li>
        <li>Use the chat feature to coordinate</li>
        <li>Save frequently to avoid conflicts</li>
        <li>Test changes before sharing</li>
      </ul>
    `,
    tags: ["collaboration", "sharing", "real-time"],
    lastUpdated: "2024-01-15",
    difficulty: "intermediate",
  },
  {
    id: "keyboard-shortcuts",
    title: "Keyboard Shortcuts",
    description: "Master productivity with keyboard shortcuts",
    category: "Productivity",
    content: `
      <h2>Keyboard Shortcuts</h2>
      <p>Use keyboard shortcuts to work faster and more efficiently in Patchwave.</p>
      
      <h3>Transport Controls</h3>
      <ul>
        <li><strong>Spacebar:</strong> Play/Pause</li>
        <li><strong>Ctrl+S:</strong> Stop</li>
        <li><strong>Ctrl+R:</strong> Start/Stop Recording</li>
        <li><strong>Ctrl+L:</strong> Toggle Loop</li>
        <li><strong>Ctrl+M:</strong> Toggle Metronome</li>
      </ul>
      
      <h3>Editor Shortcuts</h3>
      <ul>
        <li><strong>Ctrl+A:</strong> Select All</li>
        <li><strong>Ctrl+C:</strong> Copy</li>
        <li><strong>Ctrl+V:</strong> Paste</li>
        <li><strong>Ctrl+X:</strong> Cut</li>
        <li><strong>Ctrl+D:</strong> Duplicate</li>
        <li><strong>Delete:</strong> Delete Selected</li>
        <li><strong>Escape:</strong> Clear Selection</li>
      </ul>
      
      <h3>File Operations</h3>
      <ul>
        <li><strong>Ctrl+N:</strong> New Project</li>
        <li><strong>Ctrl+O:</strong> Open Project</li>
        <li><strong>Ctrl+S:</strong> Save</li>
        <li><strong>Ctrl+Shift+S:</strong> Save As</li>
      </ul>
      
      <h3>General</h3>
      <ul>
        <li><strong>Ctrl+Z:</strong> Undo</li>
        <li><strong>Ctrl+Y:</strong> Redo</li>
        <li><strong>Ctrl+?:</strong> Show Shortcuts Help</li>
      </ul>
    `,
    tags: ["shortcuts", "productivity", "keyboard"],
    lastUpdated: "2024-01-15",
    difficulty: "beginner",
  },
];

const HELP_VIDEOS: HelpVideo[] = [
  {
    id: "intro-video",
    title: "Patchwave Introduction",
    description: "A quick overview of Patchwave's features and capabilities",
    category: "Basics",
    duration: "3:45",
    thumbnail: "/api/placeholder/320/180",
    url: "https://example.com/video1",
    tags: ["introduction", "overview", "basics"],
  },
  {
    id: "first-composition",
    title: "Your First Composition",
    description:
      "Step-by-step tutorial for creating your first audio/visual piece",
    category: "Tutorial",
    duration: "8:20",
    thumbnail: "/api/placeholder/320/180",
    url: "https://example.com/video2",
    tags: ["tutorial", "composition", "beginner"],
  },
  {
    id: "advanced-techniques",
    title: "Advanced Techniques",
    description: "Learn advanced composition techniques and creative workflows",
    category: "Advanced",
    duration: "15:30",
    thumbnail: "/api/placeholder/320/180",
    url: "https://example.com/video3",
    tags: ["advanced", "techniques", "workflow"],
  },
];

export function HelpSystem({ trigger, open, onOpenChange }: HelpSystemProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [internalOpen, setInternalOpen] = useState(false);

  const isOpen = open !== undefined ? open : internalOpen;
  const setIsOpen = onOpenChange || setInternalOpen;

  const filteredArticles = HELP_ARTICLES.filter(
    article =>
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.tags.some(tag =>
        tag.toLowerCase().includes(searchTerm.toLowerCase())
      )
  );

  const filteredVideos = HELP_VIDEOS.filter(
    video =>
      video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      video.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      video.tags.some(tag =>
        tag.toLowerCase().includes(searchTerm.toLowerCase())
      )
  );

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-100 text-green-800 border-green-200";
      case "intermediate":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "advanced":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const defaultTrigger = (
    <Button variant="outline" className="gap-2">
      <HelpCircle className="w-4 h-4" />
      Help
    </Button>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger || defaultTrigger}</DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5" />
            Help & Documentation
          </DialogTitle>
          <DialogDescription>
            Find tutorials, guides, and answers to common questions.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search help articles and videos..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Tabs */}
          <Tabs defaultValue="articles" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="articles">Articles</TabsTrigger>
              <TabsTrigger value="videos">Videos</TabsTrigger>
              <TabsTrigger value="support">Support</TabsTrigger>
            </TabsList>

            <TabsContent value="articles" className="space-y-4">
              {filteredArticles.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No articles found matching "{searchTerm}"
                </div>
              ) : (
                <div className="grid gap-4">
                  {filteredArticles.map(article => (
                    <Card
                      key={article.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                    >
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-start justify-between text-base">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <FileText className="w-4 h-4" />
                              {article.title}
                            </div>
                            <CardDescription className="text-sm">
                              {article.description}
                            </CardDescription>
                          </div>
                          <div className="flex items-center gap-2 ml-4">
                            <Badge variant="outline">{article.category}</Badge>
                            <Badge
                              variant="outline"
                              className={getDifficultyColor(article.difficulty)}
                            >
                              {article.difficulty}
                            </Badge>
                          </div>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="flex items-center justify-between">
                          <div className="flex flex-wrap gap-1">
                            {article.tags.map(tag => (
                              <Badge
                                key={tag}
                                variant="secondary"
                                className="text-xs"
                              >
                                {tag}
                              </Badge>
                            ))}
                          </div>
                          <Button variant="ghost" size="sm" className="gap-2">
                            Read More
                            <ExternalLink className="w-3 h-3" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="videos" className="space-y-4">
              {filteredVideos.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No videos found matching "{searchTerm}"
                </div>
              ) : (
                <div className="grid gap-4">
                  {filteredVideos.map(video => (
                    <Card
                      key={video.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                    >
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-start justify-between text-base">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Video className="w-4 h-4" />
                              {video.title}
                            </div>
                            <CardDescription className="text-sm">
                              {video.description}
                            </CardDescription>
                          </div>
                          <div className="flex items-center gap-2 ml-4">
                            <Badge variant="outline">{video.category}</Badge>
                            <Badge variant="outline">{video.duration}</Badge>
                          </div>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="flex items-center justify-between">
                          <div className="flex flex-wrap gap-1">
                            {video.tags.map(tag => (
                              <Badge
                                key={tag}
                                variant="secondary"
                                className="text-xs"
                              >
                                {tag}
                              </Badge>
                            ))}
                          </div>
                          <Button variant="ghost" size="sm" className="gap-2">
                            <Play className="w-3 h-3" />
                            Watch
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="support" className="space-y-4">
              <div className="grid gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageCircle className="w-4 h-4" />
                      Community Support
                    </CardTitle>
                    <CardDescription>
                      Get help from the Patchwave community
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Discord Community</h4>
                        <p className="text-sm text-gray-500">
                          Join our Discord server for real-time help
                        </p>
                      </div>
                      <Button variant="outline" size="sm">
                        Join Discord
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">GitHub Discussions</h4>
                        <p className="text-sm text-gray-500">
                          Ask questions and share ideas
                        </p>
                      </div>
                      <Button variant="outline" size="sm">
                        View Discussions
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Report Issues</CardTitle>
                    <CardDescription>
                      Found a bug or have a feature request?
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Bug Reports</h4>
                        <p className="text-sm text-gray-500">
                          Report bugs and technical issues
                        </p>
                      </div>
                      <Button variant="outline" size="sm">
                        Report Bug
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Feature Requests</h4>
                        <p className="text-sm text-gray-500">
                          Suggest new features and improvements
                        </p>
                      </div>
                      <Button variant="outline" size="sm">
                        Request Feature
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="text-sm text-gray-600">
              Need more help? Check out our community resources.
            </div>
            <Button onClick={() => setIsOpen(false)}>Close</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
