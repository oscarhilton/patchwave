"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  Video,
  MessageCircle,
  FileText,
  Zap,
  Users,
  Music,
  Play,
  HelpCircle,
  ArrowRight,
} from "lucide-react";

export default function HelpPage() {
  const helpSections = [
    {
      title: "Getting Started",
      description: "Learn the basics of Patchwave",
      icon: Zap,
      color: "bg-blue-600",
      items: [
        {
          title: "Quick Start Guide",
          description: "Create your first composition",
        },
        {
          title: "Interface Overview",
          description: "Understand the workspace",
        },
        { title: "Basic Nodes", description: "Audio and visual components" },
      ],
    },
    {
      title: "Tutorials",
      description: "Step-by-step video guides",
      icon: Video,
      color: "bg-green-600",
      items: [
        {
          title: "Creating Ambient Music",
          description: "Build peaceful soundscapes",
        },
        {
          title: "Visual Effects",
          description: "Add stunning visuals to your audio",
        },
        { title: "Collaboration", description: "Work together in real-time" },
      ],
    },
    {
      title: "Node Library",
      description: "Complete reference guide",
      icon: Music,
      color: "bg-purple-600",
      items: [
        {
          title: "Audio Nodes",
          description: "Oscillators, filters, and effects",
        },
        {
          title: "Visual Nodes",
          description: "Shaders, particles, and graphics",
        },
        {
          title: "Utility Nodes",
          description: "Math, logic, and control nodes",
        },
      ],
    },
    {
      title: "Collaboration",
      description: "Working with others",
      icon: Users,
      color: "bg-orange-600",
      items: [
        {
          title: "Sharing Projects",
          description: "Make your work public or private",
        },
        {
          title: "Real-time Editing",
          description: "Collaborate simultaneously",
        },
        {
          title: "Permissions",
          description: "Control access and editing rights",
        },
      ],
    },
  ];

  const faqs = [
    {
      question: "How do I save my work?",
      answer:
        "Projects are automatically saved as you work. You can also manually save using Ctrl+S (Cmd+S on Mac).",
    },
    {
      question: "Can I export my compositions?",
      answer:
        "Yes! You can export as audio (MP3, WAV) or video (MP4) files from the project settings.",
    },
    {
      question: "How many collaborators can join a project?",
      answer:
        "Free accounts can have up to 3 collaborators per project. Pro accounts support unlimited collaborators.",
    },
    {
      question: "What audio formats are supported?",
      answer:
        "We support WAV, MP3, FLAC, and AIFF files for importing audio samples.",
    },
    {
      question: "Is my work private?",
      answer:
        "By default, projects are private. You can choose to make them public when sharing or publishing.",
    },
  ];

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-4">Help Center</h1>
        <p className="text-gray-400 text-lg">
          Everything you need to create amazing audio-visual compositions
        </p>
      </div>

      {/* Quick Start */}
      <Card className="bg-gradient-to-r from-blue-600 to-purple-600 border-0 mb-8">
        <CardContent className="p-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">
                New to Patchwave?
              </h2>
              <p className="text-blue-100 mb-4">
                Start with our interactive tutorial and create your first
                composition in minutes
              </p>
              <Button className="bg-white text-blue-600 hover:bg-gray-100">
                <Play className="w-4 h-4 mr-2" />
                Start Tutorial
              </Button>
            </div>
            <div className="hidden md:block">
              <div className="w-32 h-32 bg-white/20 rounded-full flex items-center justify-center">
                <BookOpen className="w-16 h-16 text-white" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Help Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {helpSections.map(section => {
          const IconComponent = section.icon;
          return (
            <Card
              key={section.title}
              className="bg-gray-800 border-gray-700 hover:border-gray-600 transition-colors"
            >
              <CardHeader>
                <div className="flex items-center mb-3">
                  <div className={`p-3 rounded-lg ${section.color} mr-4`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-white">
                      {section.title}
                    </CardTitle>
                    <CardDescription className="text-gray-400">
                      {section.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {section.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="text-white font-medium">
                          {item.title}
                        </div>
                        <div className="text-gray-400 text-sm">
                          {item.description}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* FAQ Section */}
      <Card className="bg-gray-800 border-gray-700 mb-8">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <HelpCircle className="w-5 h-5 mr-2" />
            Frequently Asked Questions
          </CardTitle>
          <CardDescription className="text-gray-400">
            Quick answers to common questions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="border-b border-gray-700 pb-4 last:border-b-0"
              >
                <h3 className="text-white font-semibold mb-2">
                  {faq.question}
                </h3>
                <p className="text-gray-400">{faq.answer}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Contact Support */}
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-8 text-center">
          <MessageCircle className="w-12 h-12 text-blue-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">
            Still need help?
          </h3>
          <p className="text-gray-400 mb-6">
            Our support team is here to help you get the most out of Patchwave
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="bg-blue-600 hover:bg-blue-700">
              <MessageCircle className="w-4 h-4 mr-2" />
              Contact Support
            </Button>
            <Button variant="outline">
              <FileText className="w-4 h-4 mr-2" />
              Submit Feedback
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
