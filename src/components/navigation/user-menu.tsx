"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  User,
  Settings,
  CreditCard,
  Bell,
  HelpCircle,
  LogOut,
  ChevronDown,
  Crown,
  Shield,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface UserMenuProps {
  className?: string;
  showUserInfo?: boolean;
  variant?: "default" | "compact" | "minimal";
}

export function UserMenu({
  className,
  showUserInfo = true,
  variant = "default",
}: UserMenuProps) {
  const { data: session, status } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  const handleSignOut = () => {
    signOut({ callbackUrl: "/" });
    setIsOpen(false);
  };

  if (status === "loading") {
    return (
      <div className={cn("flex items-center space-x-2", className)}>
        <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse" />
        {showUserInfo && variant !== "minimal" && (
          <div className="space-y-1">
            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
            <div className="h-3 w-16 bg-gray-200 rounded animate-pulse" />
          </div>
        )}
      </div>
    );
  }

  if (!session) {
    return (
      <div className={cn("flex items-center space-x-2", className)}>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/auth/signin">Sign In</Link>
        </Button>
        <Button size="sm" asChild>
          <Link href="/auth/signup">Sign Up</Link>
        </Button>
      </div>
    );
  }

  const user = session.user;
  const userInitials =
    user?.name
      ?.split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase() || "U";

  const getUserRole = () => {
    // This would typically come from your user data
    return "free"; // or "pro", "admin", etc.
  };

  const userRole = getUserRole();

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "pro":
        return <Crown className="h-3 w-3 text-yellow-500" />;
      case "admin":
        return <Shield className="h-3 w-3 text-red-500" />;
      default:
        return null;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "pro":
        return (
          <Badge variant="secondary" className="text-xs">
            Pro
          </Badge>
        );
      case "admin":
        return (
          <Badge variant="destructive" className="text-xs">
            Admin
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={cn(
            "flex items-center space-x-2 p-2 hover:bg-gray-100",
            variant === "compact" && "p-1",
            variant === "minimal" && "p-1",
            className
          )}
        >
          <Avatar className="h-8 w-8">
            <AvatarImage src={user?.image || ""} alt={user?.name || ""} />
            <AvatarFallback className="bg-blue-100 text-blue-700 text-sm font-medium">
              {userInitials}
            </AvatarFallback>
          </Avatar>

          {showUserInfo && variant !== "minimal" && (
            <div className="flex items-center space-x-2">
              <div className="text-left">
                <div className="text-sm font-medium text-gray-900 truncate max-w-32">
                  {user?.name || user?.email}
                </div>
                {variant === "default" && (
                  <div className="flex items-center space-x-1">
                    {getRoleIcon(userRole)}
                    <span className="text-xs text-gray-500 capitalize">
                      {userRole} Plan
                    </span>
                  </div>
                )}
              </div>
              <ChevronDown className="h-4 w-4 text-gray-500" />
            </div>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex items-center space-x-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user?.image || ""} alt={user?.name || ""} />
            <AvatarFallback className="bg-blue-100 text-blue-700 text-sm font-medium">
              {userInitials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-gray-900 truncate">
              {user?.name || "User"}
            </div>
            <div className="text-xs text-gray-500 truncate">{user?.email}</div>
            {getRoleBadge(userRole)}
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/profile" className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span>Profile</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link href="/settings" className="flex items-center space-x-2">
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link href="/billing" className="flex items-center space-x-2">
              <CreditCard className="h-4 w-4" />
              <span>Billing</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link href="/notifications" className="flex items-center space-x-2">
              <Bell className="h-4 w-4" />
              <span>Notifications</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link href="/help" className="flex items-center space-x-2">
              <HelpCircle className="h-4 w-4" />
              <span>Help & Support</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={handleSignOut}
          className="text-red-600 focus:text-red-600"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
