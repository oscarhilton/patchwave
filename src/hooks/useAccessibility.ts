import { useEffect, useState, useCallback } from "react";
import {
  accessibilityManager,
  AccessibilitySettings,
  getAccessibilitySettings,
  subscribeToAccessibility,
  announceToScreenReader,
  setFocus,
  trapFocus,
} from "../lib/accessibility";

export interface UseAccessibilityOptions {
  autoSubscribe?: boolean;
  onSettingsChange?: (settings: AccessibilitySettings) => void;
}

export function useAccessibility(options: UseAccessibilityOptions = {}) {
  const { autoSubscribe = true, onSettingsChange } = options;
  const [settings, setSettings] = useState<AccessibilitySettings>(
    getAccessibilitySettings()
  );

  // Subscribe to accessibility settings changes
  useEffect(() => {
    if (!autoSubscribe) return;

    const unsubscribe = subscribeToAccessibility(newSettings => {
      setSettings(newSettings);
      onSettingsChange?.(newSettings);
    });

    return unsubscribe;
  }, [autoSubscribe, onSettingsChange]);

  // Settings update functions
  const updateSettings = useCallback(
    (updates: Partial<AccessibilitySettings>) => {
      accessibilityManager.updateSettings(updates);
    },
    []
  );

  const updateSetting = useCallback(
    <K extends keyof AccessibilitySettings>(
      key: K,
      value: AccessibilitySettings[K]
    ) => {
      accessibilityManager.updateSetting(key, value);
    },
    []
  );

  const resetSettings = useCallback(() => {
    accessibilityManager.resetSettings();
  }, []);

  // Convenience methods
  const setHighContrast = useCallback(
    (enabled: boolean) => {
      updateSetting("highContrast", enabled);
    },
    [updateSetting]
  );

  const setReduceMotion = useCallback(
    (enabled: boolean) => {
      updateSetting("reduceMotion", enabled);
    },
    [updateSetting]
  );

  const setScreenReader = useCallback(
    (enabled: boolean) => {
      updateSetting("screenReader", enabled);
    },
    [updateSetting]
  );

  const setKeyboardNavigation = useCallback(
    (enabled: boolean) => {
      updateSetting("keyboardNavigation", enabled);
    },
    [updateSetting]
  );

  const setFontSize = useCallback(
    (size: "small" | "medium" | "large") => {
      updateSetting("fontSize", size);
    },
    [updateSetting]
  );

  const setFocusIndicator = useCallback(
    (enabled: boolean) => {
      updateSetting("focusIndicator", enabled);
    },
    [updateSetting]
  );

  const setColorBlindSupport = useCallback(
    (enabled: boolean) => {
      updateSetting("colorBlindSupport", enabled);
    },
    [updateSetting]
  );

  const setAudioDescriptions = useCallback(
    (enabled: boolean) => {
      updateSetting("audioDescriptions", enabled);
    },
    [updateSetting]
  );

  // Utility functions
  const announce = useCallback(
    (message: string, priority: "polite" | "assertive" = "polite") => {
      announceToScreenReader(message, priority);
    },
    []
  );

  const focusElement = useCallback((element: HTMLElement) => {
    setFocus(element);
  }, []);

  const createFocusTrap = useCallback((container: HTMLElement) => {
    return trapFocus(container);
  }, []);

  return {
    settings,
    updateSettings,
    updateSetting,
    resetSettings,
    // Convenience methods
    setHighContrast,
    setReduceMotion,
    setScreenReader,
    setKeyboardNavigation,
    setFontSize,
    setFocusIndicator,
    setColorBlindSupport,
    setAudioDescriptions,
    // Utility functions
    announce,
    focusElement,
    createFocusTrap,
    // Manager instance
    manager: accessibilityManager,
  };
}
