"use client";

import React, { createContext, useContext, ReactNode } from "react";
import { useOnboarding, UseOnboardingOptions } from "../../hooks/useOnboarding";

interface OnboardingContextType {
  isNewUser: boolean;
  shouldShowOnboarding: boolean;
  completedTours: string[];
  skippedTours: string[];
  currentTour: any;
  startTour: (tour: any) => void;
  skipTour: (tourId: string) => void;
  completeTour: (tourId: string) => void;
  resetTour: (tourId: string) => void;
  resetAllTours: () => void;
  startWelcome: () => void;
  startEditor: () => void;
  startShortcuts: () => void;
  isTourCompleted: (tourId: string) => boolean;
  isTourSkipped: (tourId: string) => boolean;
  manager: any;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(
  undefined
);

interface OnboardingProviderProps {
  children: ReactNode;
  options?: UseOnboardingOptions;
}

export function OnboardingProvider({
  children,
  options,
}: OnboardingProviderProps) {
  const onboarding = useOnboarding(options);

  return (
    <OnboardingContext.Provider value={onboarding}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboardingContext(): OnboardingContextType {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error(
      "useOnboardingContext must be used within an OnboardingProvider"
    );
  }
  return context;
}
