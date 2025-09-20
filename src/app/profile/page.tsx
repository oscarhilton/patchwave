"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Settings,
  Bell,
  Shield,
  CreditCard,
  Music,
  Users,
  Eye,
  Calendar,
} from "lucide-react";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin?callbackUrl=/profile");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-700 rounded w-64 mb-6"></div>
          <div className="h-64 bg-gray-700 rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return null;
  }

  const user = session.user;
  const stats = {
    projects: 12,
    collaborators: 8,
    publicProjects: 5,
    memberSince: new Date("2024-01-01"),
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">Profile</h1>
        <p className="text-gray-400 mt-2">
          Manage your account and preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Overview */}
        <div className="lg:col-span-1">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={user.image || ""} alt={user.name || ""} />
                  <AvatarFallback className="bg-blue-600 text-white text-xl">
                    {user.name?.charAt(0).toUpperCase() ||
                      user.email?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </div>
              <CardTitle className="text-white">
                {user.name || "User"}
              </CardTitle>
              <CardDescription className="text-gray-400">
                {user.email}
              </CardDescription>
              <Badge variant="secondary" className="mt-2">
                Free Plan
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center text-sm text-gray-400">
                <Calendar className="w-4 h-4 inline mr-1" />
                Member since {stats.memberSince.toLocaleDateString()}
              </div>
              <Button
                className="w-full bg-blue-600 hover:bg-blue-700"
                onClick={() => router.push("/profile/settings")}
              >
                <Settings className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Stats and Actions */}
        <div className="lg:col-span-2 space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-4 text-center">
                <Music className="w-6 h-6 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">
                  {stats.projects}
                </div>
                <div className="text-xs text-gray-400">Projects</div>
              </CardContent>
            </Card>
            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-4 text-center">
                <Users className="w-6 h-6 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">
                  {stats.collaborators}
                </div>
                <div className="text-xs text-gray-400">Collaborators</div>
              </CardContent>
            </Card>
            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-4 text-center">
                <Eye className="w-6 h-6 text-purple-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">
                  {stats.publicProjects}
                </div>
                <div className="text-xs text-gray-400">Public</div>
              </CardContent>
            </Card>
            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-4 text-center">
                <Calendar className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">
                  {Math.floor(
                    (Date.now() - stats.memberSince.getTime()) /
                      (1000 * 60 * 60 * 24)
                  )}
                </div>
                <div className="text-xs text-gray-400">Days</div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Quick Actions</CardTitle>
              <CardDescription className="text-gray-400">
                Manage your account and preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button
                variant="outline"
                onClick={() => router.push("/profile/settings")}
                className="justify-start h-auto p-4"
              >
                <Settings className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <div className="font-semibold">Account Settings</div>
                  <div className="text-sm text-gray-400">
                    Update your profile information
                  </div>
                </div>
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push("/profile/preferences")}
                className="justify-start h-auto p-4"
              >
                <Bell className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <div className="font-semibold">Preferences</div>
                  <div className="text-sm text-gray-400">
                    Customize your experience
                  </div>
                </div>
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push("/profile/security")}
                className="justify-start h-auto p-4"
              >
                <Shield className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <div className="font-semibold">Security</div>
                  <div className="text-sm text-gray-400">
                    Password and 2FA settings
                  </div>
                </div>
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push("/profile/billing")}
                className="justify-start h-auto p-4"
              >
                <CreditCard className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <div className="font-semibold">Billing</div>
                  <div className="text-sm text-gray-400">
                    Manage subscription
                  </div>
                </div>
              </Button>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Recent Activity</CardTitle>
              <CardDescription className="text-gray-400">
                Your latest projects and collaborations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center">
                    <Music className="w-4 h-4 text-blue-500 mr-3" />
                    <div>
                      <div className="text-white text-sm font-medium">
                        Created "Ambient Soundscape"
                      </div>
                      <div className="text-gray-400 text-xs">2 hours ago</div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center">
                    <Users className="w-4 h-4 text-green-500 mr-3" />
                    <div>
                      <div className="text-white text-sm font-medium">
                        Invited collaborator to "Electronic Beat"
                      </div>
                      <div className="text-gray-400 text-xs">1 day ago</div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center">
                    <Eye className="w-4 h-4 text-purple-500 mr-3" />
                    <div>
                      <div className="text-white text-sm font-medium">
                        Made "Experimental Mix" public
                      </div>
                      <div className="text-gray-400 text-xs">3 days ago</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
