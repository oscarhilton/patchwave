import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import {
  onboardingManager,
  OnboardingTour,
  startWelcomeTour,
  startEditorTour,
  startShortcutsTour,
  isNewUser,
  shouldShowOnboarding,
} from "../lib/onboarding";

export interface UseOnboardingOptions {
  autoStartWelcome?: boolean;
  checkUserStatus?: boolean;
  onTourComplete?: (tourId: string) => void;
  onTourExit?: (tourId: string, completed: boolean) => void;
}

export interface OnboardingState {
  isNewUser: boolean;
  shouldShowOnboarding: boolean;
  completedTours: string[];
  skippedTours: string[];
  currentTour: OnboardingTour | null;
}

export function useOnboarding(options: UseOnboardingOptions = {}) {
  const { data: session, status } = useSession();
  const [state, setState] = useState<OnboardingState>({
    isNewUser: false,
    shouldShowOnboarding: false,
    completedTours: [],
    skippedTours: [],
    currentTour: null,
  });

  const {
    autoStartWelcome = true,
    checkUserStatus = true,
    onTourComplete,
    onTourExit,
  } = options;

  // Update state when session changes
  useEffect(() => {
    if (status === "authenticated" && checkUserStatus) {
      const newUser = isNewUser();
      const shouldShow = shouldShowOnboarding();

      setState(prev => ({
        ...prev,
        isNewUser: newUser,
        shouldShowOnboarding: shouldShow,
        completedTours: onboardingManager.getCompletedTours(),
        skippedTours: onboardingManager.getSkippedTours(),
      }));

      // Auto-start welcome tour for new users
      if (autoStartWelcome && newUser && shouldShow) {
        setTimeout(() => {
          startWelcomeTour();
        }, 1000); // Small delay to ensure UI is ready
      }
    }
  }, [status, checkUserStatus, autoStartWelcome]);

  // Listen for tour events
  useEffect(() => {
    const handleTourComplete = (event: CustomEvent) => {
      const { tourId } = event.detail;
      setState(prev => ({
        ...prev,
        completedTours: [...prev.completedTours, tourId],
        shouldShowOnboarding: false,
      }));
      onTourComplete?.(tourId);
    };

    const handleTourExit = (event: CustomEvent) => {
      const { tourId, completed } = event.detail;
      if (!completed) {
        setState(prev => ({
          ...prev,
          skippedTours: [...prev.skippedTours, tourId],
        }));
      }
      onTourExit?.(tourId, completed);
    };

    window.addEventListener(
      "onboarding-complete",
      handleTourComplete as EventListener
    );
    window.addEventListener("onboarding-exit", handleTourExit as EventListener);

    return () => {
      window.removeEventListener(
        "onboarding-complete",
        handleTourComplete as EventListener
      );
      window.removeEventListener(
        "onboarding-exit",
        handleTourExit as EventListener
      );
    };
  }, [onTourComplete, onTourExit]);

  // Tour control functions
  const startTour = useCallback((tour: OnboardingTour) => {
    onboardingManager.startTour(tour);
    setState(prev => ({ ...prev, currentTour: tour }));
  }, []);

  const skipTour = useCallback((tourId: string) => {
    onboardingManager.skipTour(tourId);
    setState(prev => ({
      ...prev,
      skippedTours: [...prev.skippedTours, tourId],
    }));
  }, []);

  const completeTour = useCallback((tourId: string) => {
    onboardingManager.completeTour(tourId);
    setState(prev => ({
      ...prev,
      completedTours: [...prev.completedTours, tourId],
    }));
  }, []);

  const resetTour = useCallback((tourId: string) => {
    onboardingManager.resetTour(tourId);
    setState(prev => ({
      ...prev,
      completedTours: prev.completedTours.filter(id => id !== tourId),
      skippedTours: prev.skippedTours.filter(id => id !== tourId),
    }));
  }, []);

  const resetAllTours = useCallback(() => {
    onboardingManager.resetAllTours();
    setState(prev => ({
      ...prev,
      completedTours: [],
      skippedTours: [],
      isNewUser: true,
      shouldShowOnboarding: true,
    }));
  }, []);

  // Quick access functions for common tours
  const startWelcome = useCallback(() => {
    startWelcomeTour();
  }, []);

  const startEditor = useCallback(() => {
    startEditorTour();
  }, []);

  const startShortcuts = useCallback(() => {
    startShortcutsTour();
  }, []);

  // Check if specific tour is completed
  const isTourCompleted = useCallback((tourId: string): boolean => {
    return onboardingManager.isTourCompleted(tourId);
  }, []);

  // Check if specific tour is skipped
  const isTourSkipped = useCallback((tourId: string): boolean => {
    return onboardingManager.isTourSkipped(tourId);
  }, []);

  return {
    ...state,
    // Tour controls
    startTour,
    skipTour,
    completeTour,
    resetTour,
    resetAllTours,
    // Quick access
    startWelcome,
    startEditor,
    startShortcuts,
    // Utilities
    isTourCompleted,
    isTourSkipped,
    // Manager instance
    manager: onboardingManager,
  };
}
