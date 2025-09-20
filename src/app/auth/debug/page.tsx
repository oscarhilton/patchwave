"use client";

import { useState, useEffect } from "react";
import { getSession } from "next-auth/react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, AlertCircle } from "lucide-react";

interface DiagnosticResult {
  name: string;
  status: "success" | "error" | "warning";
  message: string;
}

export default function AuthDebugPage() {
  const [results, setResults] = useState<DiagnosticResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    runDiagnostics();
  }, []);

  const runDiagnostics = async () => {
    const diagnostics: DiagnosticResult[] = [];

    // Check if we're in the browser
    if (typeof window === "undefined") {
      diagnostics.push({
        name: "Environment",
        status: "error",
        message: "This page must be run in the browser",
      });
      setResults(diagnostics);
      setIsLoading(false);
      return;
    }

    // Check NEXTAUTH_URL
    const nextAuthUrl =
      process.env.NEXT_PUBLIC_NEXTAUTH_URL || window.location.origin;
    const currentUrl = window.location.origin;

    if (nextAuthUrl === currentUrl) {
      diagnostics.push({
        name: "NEXTAUTH_URL",
        status: "success",
        message: `Correctly set to ${nextAuthUrl}`,
      });
    } else {
      diagnostics.push({
        name: "NEXTAUTH_URL",
        status: "error",
        message: `Mismatch: expected ${nextAuthUrl}, got ${currentUrl}`,
      });
    }

    // Check if we can access the auth API
    try {
      const response = await fetch("/api/auth/providers");
      if (response.ok) {
        const providers = await response.json();
        diagnostics.push({
          name: "Auth API",
          status: "success",
          message: "Auth API is accessible",
        });

        // Check available providers
        const providerCount = Object.keys(providers).length;
        if (providerCount > 0) {
          diagnostics.push({
            name: "OAuth Providers",
            status: "success",
            message: `${providerCount} provider(s) configured: ${Object.keys(providers).join(", ")}`,
          });
        } else {
          diagnostics.push({
            name: "OAuth Providers",
            status: "warning",
            message: "No OAuth providers configured",
          });
        }
      } else {
        diagnostics.push({
          name: "Auth API",
          status: "error",
          message: `Auth API returned ${response.status}: ${response.statusText}`,
        });
      }
    } catch (error) {
      diagnostics.push({
        name: "Auth API",
        status: "error",
        message: `Failed to access auth API: ${error}`,
      });
    }

    // Check session
    try {
      const session = await getSession();
      if (session) {
        diagnostics.push({
          name: "Session",
          status: "success",
          message: `User is signed in as ${session.user?.email}`,
        });
      } else {
        diagnostics.push({
          name: "Session",
          status: "warning",
          message: "No active session",
        });
      }
    } catch (error) {
      diagnostics.push({
        name: "Session",
        status: "error",
        message: `Failed to get session: ${error}`,
      });
    }

    setResults(diagnostics);
    setIsLoading(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "error":
        return <XCircle className="w-5 h-5 text-red-500" />;
      case "warning":
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "text-green-600";
      case "error":
        return "text-red-600";
      case "warning":
        return "text-yellow-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">
              Authentication Debug
            </CardTitle>
            <CardDescription>
              Diagnostic information for NextAuth configuration
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                <p className="mt-2 text-gray-600">Running diagnostics...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {results.map((result, index) => (
                  <div
                    key={index}
                    className="flex items-start space-x-3 p-4 border rounded-lg"
                  >
                    {getStatusIcon(result.status)}
                    <div className="flex-1">
                      <h3
                        className={`font-medium ${getStatusColor(result.status)}`}
                      >
                        {result.name}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {result.message}
                      </p>
                    </div>
                  </div>
                ))}

                <div className="mt-6 pt-6 border-t">
                  <h3 className="font-medium text-gray-900 mb-3">
                    Common Solutions:
                  </h3>
                  <ul className="text-sm text-gray-600 space-y-2">
                    <li>
                      • Ensure NEXTAUTH_SECRET is set in your environment
                      variables
                    </li>
                    <li>• Verify NEXTAUTH_URL matches your current domain</li>
                    <li>
                      • Check that your database is running and accessible
                    </li>
                    <li>• Verify OAuth provider credentials are correct</li>
                    <li>
                      • Make sure all required environment variables are set
                    </li>
                  </ul>
                </div>

                <div className="mt-6 flex space-x-3">
                  <Button onClick={runDiagnostics} variant="outline">
                    Run Again
                  </Button>
                  <Button
                    onClick={() => (window.location.href = "/auth/signin")}
                  >
                    Go to Sign In
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
