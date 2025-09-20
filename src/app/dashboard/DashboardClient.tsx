"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/server";
import {
  OnboardingProvider,
  OnboardingModal,
  KeyboardShortcutsHelp,
  UserPreferencesModal,
  HelpSystem,
  ErrorBoundary,
} from "@/components/client";

export function DashboardClient() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const handleSignOut = () => {
    signOut({ callbackUrl: "/" });
  };

  return (
    <OnboardingProvider>
      <ErrorBoundary>
        <div className="min-h-screen bg-gray-50 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    Dashboard
                  </h1>
                  <p className="mt-2 text-gray-600">
                    Welcome back, {session.user?.name || session.user?.email}!
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <OnboardingModal />
                  <KeyboardShortcutsHelp />
                  <UserPreferencesModal />
                  <HelpSystem />
                </div>
              </div>
            </div>

            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              data-tour="dashboard"
            >
              <Card data-tour="compositions">
                <CardHeader>
                  <CardTitle>My Compositions</CardTitle>
                  <CardDescription>
                    Create and manage your audio/visual compositions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-blue-600">0</p>
                  <p className="text-sm text-gray-500">Total compositions</p>
                </CardContent>
              </Card>

              <Card data-tour="collaborations">
                <CardHeader>
                  <CardTitle>Collaborations</CardTitle>
                  <CardDescription>
                    Work with others on shared projects
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-green-600">0</p>
                  <p className="text-sm text-gray-500">Active collaborations</p>
                </CardContent>
              </Card>

              <Card data-tour="exports">
                <CardHeader>
                  <CardTitle>Exports</CardTitle>
                  <CardDescription>
                    Render and download your compositions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-purple-600">0</p>
                  <p className="text-sm text-gray-500">Completed exports</p>
                </CardContent>
              </Card>
            </div>

            <div className="mt-8">
              <Card data-tour="account">
                <CardHeader>
                  <CardTitle>Account Information</CardTitle>
                  <CardDescription>
                    Manage your account settings and preferences
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        Email
                      </label>
                      <p className="text-sm text-gray-900">
                        {session.user?.email}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        Role
                      </label>
                      <p className="text-sm text-gray-900 capitalize">
                        {(session.user as any)?.role || "viewer"}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        Name
                      </label>
                      <p className="text-sm text-gray-900">
                        {session.user?.name}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        User ID
                      </label>
                      <p className="text-sm text-gray-900 font-mono">
                        {(session.user as any)?.id || "N/A"}
                      </p>
                    </div>
                  </div>
                  <div className="pt-4">
                    <Button onClick={handleSignOut} variant="outline">
                      Sign Out
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </ErrorBoundary>
    </OnboardingProvider>
  );
}
