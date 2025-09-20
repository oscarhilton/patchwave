import { Suspense } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/server";
import { ComponentsDemoClient } from "./ComponentsDemoClient";

export default function ComponentsDemoPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Component Organization Demo
          </h1>
          <p className="mt-2 text-gray-600">
            Demonstrating client vs server component separation
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Server Components</CardTitle>
              <CardDescription>
                These components can be rendered on the server and don't require
                client-side JavaScript
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li>• Static UI components (Button, Card, etc.)</li>
                <li>• Data fetching components</li>
                <li>• Layout components</li>
                <li>• Authentication wrappers</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Client Components</CardTitle>
              <CardDescription>
                These components require client-side rendering for browser APIs
                and interactivity
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li>• Canvas/WebGL components</li>
                <li>• Audio processing components</li>
                <li>• Interactive editors</li>
                <li>• Real-time collaboration</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8">
          <Suspense
            fallback={
              <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                <span className="ml-2 text-gray-600">
                  Loading components...
                </span>
              </div>
            }
          >
            <ComponentsDemoClient />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
