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
import { useSession } from "next-auth/react";
import Link from "next/link";

export default function Home() {
  const { data: session, status } = useSession();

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

          {/* Authentication Section */}
          <div className="text-center space-y-4">
            {status === "loading" ? (
              <div className="animate-pulse">
                <div className="h-10 bg-gray-200 rounded w-32 mx-auto"></div>
              </div>
            ) : session ? (
              <div className="space-y-4">
                <p className="text-lg">
                  Welcome back,{" "}
                  <span className="font-semibold">{session.user?.name}</span>!
                </p>
                <div className="flex gap-4 justify-center">
                  <Link href="/dashboard">
                    <Button size="lg">Go to Dashboard</Button>
                  </Link>
                  <Link href="/components-demo">
                    <Button size="lg" variant="outline">
                      View Components
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-lg">Get started with Patchwave</p>
                <div className="flex gap-4 justify-center">
                  <Link href="/auth/signin">
                    <Button size="lg">Sign In</Button>
                  </Link>
                  <Link href="/auth/signup">
                    <Button size="lg" variant="outline">
                      Sign Up
                    </Button>
                  </Link>
                  <Link href="/components-demo">
                    <Button size="lg" variant="secondary">
                      View Components
                    </Button>
                  </Link>
                </div>
              </div>
            )}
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

          {/* Design System Info */}
          <Card>
            <CardHeader>
              <CardTitle>Design System</CardTitle>
              <CardDescription>
                Built with Tailwind CSS v4 and shadcn/ui
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <h4 className="font-semibold">Colors</h4>
                  <p className="text-sm text-muted-foreground">
                    Neutral-based color palette with dark mode support
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold">Typography</h4>
                  <p className="text-sm text-muted-foreground">
                    Consistent font scales and weights
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold">Components</h4>
                  <p className="text-sm text-muted-foreground">
                    Accessible, customizable UI components
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
