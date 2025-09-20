"use client";

import React from "react";
import { Button } from "../ui/button";
import { useOnboardingContext } from "./OnboardingProvider";
import { Play, BookOpen, Keyboard, RotateCcw } from "lucide-react";

interface OnboardingButtonProps {
  tourId?: string;
  variant?: "welcome" | "editor" | "shortcuts" | "custom";
  size?: "sm" | "md" | "lg";
  className?: string;
  children?: React.ReactNode;
}

export function OnboardingButton({
  tourId,
  variant = "welcome",
  size = "md",
  className,
  children,
}: OnboardingButtonProps) {
  const {
    startWelcome,
    startEditor,
    startShortcuts,
    isTourCompleted,
    isTourSkipped,
    resetTour,
  } = useOnboardingContext();

  const handleClick = () => {
    switch (variant) {
      case "welcome":
        startWelcome();
        break;
      case "editor":
        startEditor();
        break;
      case "shortcuts":
        startShortcuts();
        break;
      case "custom":
        // Custom tour handling would go here
        break;
      default:
        startWelcome();
    }
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (tourId) {
      resetTour(tourId);
    }
  };

  const getIcon = () => {
    switch (variant) {
      case "welcome":
        return <Play className="w-4 h-4" />;
      case "editor":
        return <BookOpen className="w-4 h-4" />;
      case "shortcuts":
        return <Keyboard className="w-4 h-4" />;
      default:
        return <Play className="w-4 h-4" />;
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case "sm":
        return "h-8 px-3 text-sm";
      case "lg":
        return "h-12 px-6 text-lg";
      default:
        return "h-10 px-4";
    }
  };

  const isCompleted = tourId ? isTourCompleted(tourId) : false;
  const isSkipped = tourId ? isTourSkipped(tourId) : false;

  return (
    <div className="relative">
      <Button
        onClick={handleClick}
        variant={isCompleted ? "secondary" : "default"}
        size={size}
        className={`${getSizeClasses()} ${className || ""}`}
      >
        {getIcon()}
        {children ||
          (variant === "welcome"
            ? "Start Tour"
            : variant === "editor"
              ? "Editor Tour"
              : "Shortcuts")}
      </Button>

      {(isCompleted || isSkipped) && tourId && (
        <Button
          onClick={handleReset}
          variant="ghost"
          size="sm"
          className="absolute -top-1 -right-1 h-6 w-6 p-0 rounded-full"
          title="Reset tour"
        >
          <RotateCcw className="w-3 h-3" />
        </Button>
      )}
    </div>
  );
}
