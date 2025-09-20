"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function SimpleHome() {
  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-foreground">Patchwave</h1>
            <p className="text-xl text-muted-foreground">
              Collaborative audio/visual playground
            </p>
            <p className="text-lg text-muted-foreground">
              Create, collaborate, and share real-time compositions with a
              node-based interface
            </p>
          </div>

          {/* Simple Authentication Section */}
          <div className="text-center space-y-4">
            <p className="text-lg">Get started with Patchwave</p>
            <div className="flex gap-4 justify-center">
              <Button size="lg">Sign In</Button>
              <Button size="lg" variant="outline">
                Sign Up
              </Button>
              <Button size="lg" variant="secondary">View Components</Button>
            </div>
          </div>

          {/* Component Showcase */}
          <div className="grid gap-8 md:grid-cols-2">
            {/* Buttons Card */}
            <Card>
              <CardHeader>
                <CardTitle>Buttons</CardTitle>
                <CardDescription>
                  Various button styles and sizes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Button>Default</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="link">Link</Button>
                  <Button variant="destructive">Destructive</Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm">Small</Button>
                  <Button>Default</Button>
                  <Button size="lg">Large</Button>
                </div>
              </CardContent>
            </Card>

            {/* Input Card */}
            <Card>
              <CardHeader>
                <CardTitle>Inputs</CardTitle>
                <CardDescription>Form input components</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input placeholder="Enter your name" />
                <Input placeholder="Enter your email" type="email" />
                <Input placeholder="Enter a password" type="password" />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
