import { useEffect, useState, useCallback } from "react";
import {
  userPreferencesManager,
  UserPreferences,
  getUserPreferences,
  subscribeToPreferences,
} from "../lib/user-preferences";

export interface UseUserPreferencesOptions {
  autoSubscribe?: boolean;
  onPreferencesChange?: (preferences: UserPreferences) => void;
}

export function useUserPreferences(options: UseUserPreferencesOptions = {}) {
  const { autoSubscribe = true, onPreferencesChange } = options;
  const [preferences, setPreferences] =
    useState<UserPreferences>(getUserPreferences());

  // Subscribe to preference changes
  useEffect(() => {
    if (!autoSubscribe) return;

    const unsubscribe = subscribeToPreferences(newPreferences => {
      setPreferences(newPreferences);
      onPreferencesChange?.(newPreferences);
    });

    return unsubscribe;
  }, [autoSubscribe, onPreferencesChange]);

  // Preference update functions
  const updatePreferences = useCallback((updates: Partial<UserPreferences>) => {
    userPreferencesManager.updatePreferences(updates);
  }, []);

  const updatePreference = useCallback(
    <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
      userPreferencesManager.updatePreference(key, value);
    },
    []
  );

  const resetPreferences = useCallback(() => {
    userPreferencesManager.resetPreferences();
  }, []);

  // Convenience methods
  const setTheme = useCallback((theme: UserPreferences["theme"]) => {
    userPreferencesManager.setTheme(theme);
  }, []);

  const setLanguage = useCallback((language: string) => {
    userPreferencesManager.setLanguage(language);
  }, []);

  const setAutoSave = useCallback((autoSave: boolean) => {
    userPreferencesManager.setAutoSave(autoSave);
  }, []);

  const setDefaultBPM = useCallback((bpm: number) => {
    userPreferencesManager.setDefaultBPM(bpm);
  }, []);

  const updateEditorPreferences = useCallback(
    (updates: Partial<UserPreferences["editor"]>) => {
      userPreferencesManager.updateEditorPreferences(updates);
    },
    []
  );

  const updateAudioPreferences = useCallback(
    (updates: Partial<UserPreferences["audio"]>) => {
      userPreferencesManager.updateAudioPreferences(updates);
    },
    []
  );

  const updateAccessibilityPreferences = useCallback(
    (updates: Partial<UserPreferences["accessibility"]>) => {
      userPreferencesManager.updateAccessibilityPreferences(updates);
    },
    []
  );

  const updateNotificationPreferences = useCallback(
    (updates: Partial<UserPreferences["notifications"]>) => {
      userPreferencesManager.updateNotificationPreferences(updates);
    },
    []
  );

  const updateOnboardingPreferences = useCallback(
    (updates: Partial<UserPreferences["onboarding"]>) => {
      userPreferencesManager.updateOnboardingPreferences(updates);
    },
    []
  );

  const updateShortcutPreferences = useCallback(
    (updates: Partial<UserPreferences["shortcuts"]>) => {
      userPreferencesManager.updateShortcutPreferences(updates);
    },
    []
  );

  return {
    preferences,
    updatePreferences,
    updatePreference,
    resetPreferences,
    // Convenience methods
    setTheme,
    setLanguage,
    setAutoSave,
    setDefaultBPM,
    updateEditorPreferences,
    updateAudioPreferences,
    updateAccessibilityPreferences,
    updateNotificationPreferences,
    updateOnboardingPreferences,
    updateShortcutPreferences,
    // Manager instance
    manager: userPreferencesManager,
  };
}
