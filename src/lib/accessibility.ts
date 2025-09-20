export interface AccessibilitySettings {
  highContrast: boolean;
  reduceMotion: boolean;
  screenReader: boolean;
  keyboardNavigation: boolean;
  fontSize: "small" | "medium" | "large";
  focusIndicator: boolean;
  colorBlindSupport: boolean;
  audioDescriptions: boolean;
}

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  highContrast: false,
  reduceMotion: false,
  screenReader: false,
  keyboardNavigation: true,
  fontSize: "medium",
  focusIndicator: true,
  colorBlindSupport: false,
  audioDescriptions: false,
};

export class AccessibilityManager {
  private settings: AccessibilitySettings;
  private observers: Set<(settings: AccessibilitySettings) => void> = new Set();
  private mediaQueryListeners: Map<string, () => void> = new Map();

  constructor() {
    this.settings = this.loadSettings();
    this.initializeAccessibility();
    this.setupMediaQueryListeners();
  }

  private loadSettings(): AccessibilitySettings {
    if (typeof window === "undefined") {
      return DEFAULT_ACCESSIBILITY_SETTINGS;
    }

    try {
      const stored = localStorage.getItem("accessibility-settings");
      if (stored) {
        const parsed = JSON.parse(stored);
        return { ...DEFAULT_ACCESSIBILITY_SETTINGS, ...parsed };
      }
    } catch (error) {
      console.error("Error loading accessibility settings:", error);
    }

    return DEFAULT_ACCESSIBILITY_SETTINGS;
  }

  private saveSettings(): void {
    if (typeof window === "undefined") return;

    try {
      localStorage.setItem(
        "accessibility-settings",
        JSON.stringify(this.settings)
      );
    } catch (error) {
      console.error("Error saving accessibility settings:", error);
    }
  }

  private initializeAccessibility(): void {
    if (typeof window === "undefined") return;

    // Apply initial settings
    this.applySettings();

    // Listen for system preference changes
    this.detectSystemPreferences();
  }

  private setupMediaQueryListeners(): void {
    if (typeof window === "undefined") return;

    // Listen for system preference changes
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const prefersHighContrast = window.matchMedia("(prefers-contrast: high)");
    const prefersColorScheme = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    const handleReducedMotionChange = () => {
      if (!this.settings.reduceMotion) {
        this.updateSetting("reduceMotion", prefersReducedMotion.matches);
      }
    };

    const handleHighContrastChange = () => {
      if (!this.settings.highContrast) {
        this.updateSetting("highContrast", prefersHighContrast.matches);
      }
    };

    prefersReducedMotion.addEventListener("change", handleReducedMotionChange);
    prefersHighContrast.addEventListener("change", handleHighContrastChange);

    this.mediaQueryListeners.set("reduced-motion", () => {
      prefersReducedMotion.removeEventListener(
        "change",
        handleReducedMotionChange
      );
    });
    this.mediaQueryListeners.set("high-contrast", () => {
      prefersHighContrast.removeEventListener(
        "change",
        handleHighContrastChange
      );
    });
  }

  private detectSystemPreferences(): void {
    if (typeof window === "undefined") return;

    const mediaQueries = {
      reduceMotion: window.matchMedia("(prefers-reduced-motion: reduce)"),
      highContrast: window.matchMedia("(prefers-contrast: high)"),
    };

    // Update settings based on system preferences if not explicitly set
    if (mediaQueries.reduceMotion.matches && !this.settings.reduceMotion) {
      this.updateSetting("reduceMotion", true);
    }

    if (mediaQueries.highContrast.matches && !this.settings.highContrast) {
      this.updateSetting("highContrast", true);
    }
  }

  private applySettings(): void {
    if (typeof window === "undefined") return;

    const root = document.documentElement;

    // Apply high contrast
    if (this.settings.highContrast) {
      root.classList.add("high-contrast");
    } else {
      root.classList.remove("high-contrast");
    }

    // Apply reduced motion
    if (this.settings.reduceMotion) {
      root.classList.add("reduce-motion");
    } else {
      root.classList.remove("reduce-motion");
    }

    // Apply font size
    root.style.fontSize = this.getFontSizeValue(this.settings.fontSize);

    // Apply focus indicator
    if (this.settings.focusIndicator) {
      root.classList.add("focus-visible");
    } else {
      root.classList.remove("focus-visible");
    }

    // Apply color blind support
    if (this.settings.colorBlindSupport) {
      root.classList.add("color-blind-support");
    } else {
      root.classList.remove("color-blind-support");
    }

    // Set ARIA attributes
    root.setAttribute(
      "aria-reduced-motion",
      this.settings.reduceMotion ? "true" : "false"
    );
    root.setAttribute(
      "aria-high-contrast",
      this.settings.highContrast ? "true" : "false"
    );
  }

  private getFontSizeValue(size: "small" | "medium" | "large"): string {
    switch (size) {
      case "small":
        return "14px";
      case "large":
        return "18px";
      default:
        return "16px";
    }
  }

  public getSettings(): AccessibilitySettings {
    return { ...this.settings };
  }

  public updateSettings(updates: Partial<AccessibilitySettings>): void {
    const oldSettings = { ...this.settings };
    this.settings = { ...this.settings, ...updates };

    this.applySettings();
    this.saveSettings();
    this.notifyObservers();
  }

  public updateSetting<K extends keyof AccessibilitySettings>(
    key: K,
    value: AccessibilitySettings[K]
  ): void {
    this.updateSettings({ [key]: value } as Partial<AccessibilitySettings>);
  }

  public resetSettings(): void {
    this.settings = { ...DEFAULT_ACCESSIBILITY_SETTINGS };
    this.applySettings();
    this.saveSettings();
    this.notifyObservers();
  }

  public subscribe(
    observer: (settings: AccessibilitySettings) => void
  ): () => void {
    this.observers.add(observer);

    return () => {
      this.observers.delete(observer);
    };
  }

  private notifyObservers(): void {
    this.observers.forEach(observer => {
      try {
        observer(this.settings);
      } catch (error) {
        console.error("Error in accessibility observer:", error);
      }
    });
  }

  // Accessibility utilities
  public announceToScreenReader(
    message: string,
    priority: "polite" | "assertive" = "polite"
  ): void {
    if (typeof window === "undefined") return;

    const announcement = document.createElement("div");
    announcement.setAttribute("aria-live", priority);
    announcement.setAttribute("aria-atomic", "true");
    announcement.className = "sr-only";
    announcement.textContent = message;

    document.body.appendChild(announcement);

    // Remove after announcement
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }

  public setFocus(element: HTMLElement): void {
    if (element && typeof element.focus === "function") {
      element.focus();
    }
  }

  public trapFocus(container: HTMLElement): () => void {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Tab") {
        if (event.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement.focus();
            event.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement.focus();
            event.preventDefault();
          }
        }
      }
    };

    container.addEventListener("keydown", handleKeyDown);
    firstElement?.focus();

    return () => {
      container.removeEventListener("keydown", handleKeyDown);
    };
  }

  public cleanup(): void {
    this.mediaQueryListeners.forEach(cleanup => cleanup());
    this.mediaQueryListeners.clear();
    this.observers.clear();
  }
}

// Global instance
export const accessibilityManager = new AccessibilityManager();

// Utility functions
export const getAccessibilitySettings = (): AccessibilitySettings => {
  return accessibilityManager.getSettings();
};

export const updateAccessibilitySettings = (
  updates: Partial<AccessibilitySettings>
): void => {
  accessibilityManager.updateSettings(updates);
};

export const subscribeToAccessibility = (
  observer: (settings: AccessibilitySettings) => void
): (() => void) => {
  return accessibilityManager.subscribe(observer);
};

export const announceToScreenReader = (
  message: string,
  priority: "polite" | "assertive" = "polite"
): void => {
  accessibilityManager.announceToScreenReader(message, priority);
};

export const setFocus = (element: HTMLElement): void => {
  accessibilityManager.setFocus(element);
};

export const trapFocus = (container: HTMLElement): (() => void) => {
  return accessibilityManager.trapFocus(container);
};

// ARIA utilities
export const createAriaLabel = (
  element: string,
  action: string,
  context?: string
): string => {
  return context
    ? `${action} ${element} in ${context}`
    : `${action} ${element}`;
};

export const generateId = (prefix: string = "id"): string => {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
};

// Keyboard navigation utilities
export const isKeyboardEvent = (event: KeyboardEvent): boolean => {
  return (
    event.key === "Tab" ||
    event.key === "Enter" ||
    event.key === " " ||
    event.key === "Escape"
  );
};

export const getNextFocusableElement = (
  currentElement: HTMLElement
): HTMLElement | null => {
  const focusableElements = document.querySelectorAll(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  ) as NodeListOf<HTMLElement>;

  const elements = Array.from(focusableElements);
  const currentIndex = elements.indexOf(currentElement);

  return currentIndex >= 0 && currentIndex < elements.length - 1
    ? elements[currentIndex + 1]
    : null;
};

export const getPreviousFocusableElement = (
  currentElement: HTMLElement
): HTMLElement | null => {
  const focusableElements = document.querySelectorAll(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  ) as NodeListOf<HTMLElement>;

  const elements = Array.from(focusableElements);
  const currentIndex = elements.indexOf(currentElement);

  return currentIndex > 0 ? elements[currentIndex - 1] : null;
};
