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
import { Badge } from "../ui/badge";
import { useOnboardingContext } from "./OnboardingProvider";
import { OnboardingButton } from "./OnboardingButton";
import {
  Play,
  BookOpen,
  Keyboard,
  CheckCircle,
  XCircle,
  RotateCcw,
  Info,
} from "lucide-react";

interface OnboardingModalProps {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function OnboardingModal({
  trigger,
  open,
  onOpenChange,
}: OnboardingModalProps) {
  const {
    isNewUser,
    shouldShowOnboarding,
    completedTours,
    skippedTours,
    resetAllTours,
    isTourCompleted,
    isTourSkipped,
  } = useOnboardingContext();

  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open !== undefined ? open : internalOpen;
  const setIsOpen = onOpenChange || setInternalOpen;

  const tours = [
    {
      id: "welcome",
      title: "Welcome Tour",
      description: "Get started with Patchwave basics",
      icon: <Play className="w-5 h-5" />,
      variant: "welcome" as const,
      estimatedTime: "2 min",
    },
    {
      id: "editor",
      title: "Editor Tour",
      description: "Learn the node-based flow editor",
      icon: <BookOpen className="w-5 h-5" />,
      variant: "editor" as const,
      estimatedTime: "5 min",
    },
    {
      id: "shortcuts",
      title: "Keyboard Shortcuts",
      description: "Master productivity shortcuts",
      icon: <Keyboard className="w-5 h-5" />,
      variant: "shortcuts" as const,
      estimatedTime: "1 min",
    },
  ];

  const getTourStatus = (tourId: string) => {
    if (isTourCompleted(tourId)) {
      return {
        status: "completed",
        icon: <CheckCircle className="w-4 h-4 text-green-500" />,
        label: "Completed",
      };
    }
    if (isTourSkipped(tourId)) {
      return {
        status: "skipped",
        icon: <XCircle className="w-4 h-4 text-gray-400" />,
        label: "Skipped",
      };
    }
    return {
      status: "pending",
      icon: <Info className="w-4 h-4 text-blue-500" />,
      label: "Available",
    };
  };

  const handleResetAll = () => {
    if (
      confirm(
        "Are you sure you want to reset all onboarding tours? This will allow you to see them again."
      )
    ) {
      resetAllTours();
    }
  };

  const defaultTrigger = (
    <Button variant="outline" className="gap-2">
      <Info className="w-4 h-4" />
      Onboarding
    </Button>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger || defaultTrigger}</DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Info className="w-5 h-5" />
            User Onboarding
          </DialogTitle>
          <DialogDescription>
            Learn how to use Patchwave with interactive tours and tutorials.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Your Progress</CardTitle>
              <CardDescription>
                Track your onboarding progress and revisit tutorials
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {completedTours.length}
                  </div>
                  <div className="text-sm text-gray-600">Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-400">
                    {skippedTours.length}
                  </div>
                  <div className="text-sm text-gray-600">Skipped</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {tours.length - completedTours.length - skippedTours.length}
                  </div>
                  <div className="text-sm text-gray-600">Available</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tours List */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Available Tours</h3>
            <div className="grid gap-4">
              {tours.map(tour => {
                const status = getTourStatus(tour.id);
                return (
                  <Card key={tour.id} className="relative">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          {tour.icon}
                          <div>
                            <CardTitle className="text-base flex items-center gap-2">
                              {tour.title}
                              <Badge
                                variant={
                                  status.status === "completed"
                                    ? "default"
                                    : status.status === "skipped"
                                      ? "secondary"
                                      : "outline"
                                }
                              >
                                {status.label}
                              </Badge>
                            </CardTitle>
                            <CardDescription className="text-sm">
                              {tour.description}
                            </CardDescription>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">
                            {tour.estimatedTime}
                          </span>
                          {status.icon}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between">
                        <OnboardingButton
                          tourId={tour.id}
                          variant={tour.variant}
                          size="sm"
                        />
                        {status.status !== "pending" && (
                          <Button
                            onClick={() => resetAllTours()}
                            variant="ghost"
                            size="sm"
                            className="text-xs"
                          >
                            <RotateCcw className="w-3 h-3 mr-1" />
                            Reset
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="text-sm text-gray-600">
              {isNewUser
                ? "Welcome to Patchwave! Start with the Welcome Tour."
                : "You can revisit any tour at any time."}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleResetAll}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset All
              </Button>
              <Button onClick={() => setIsOpen(false)}>Close</Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
