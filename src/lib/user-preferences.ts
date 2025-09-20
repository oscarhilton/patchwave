export interface UserPreferences {
  theme: "light" | "dark" | "system";
  language: string;
  defaultBPM: number;
  autoSave: boolean;
  snapToGrid: boolean;
  gridSize: number;
  audioLatency: "low" | "medium" | "high";
  visualQuality: "low" | "medium" | "high";
  notifications: {
    email: boolean;
    push: boolean;
    collaboration: boolean;
    exports: boolean;
  };
  onboarding: {
    completedTours: string[];
    skippedTours: string[];
    showTooltips: boolean;
    enableAnimations: boolean;
  };
  editor: {
    showGrid: boolean;
    snapToGrid: boolean;
    gridSize: number;
    showMinimap: boolean;
    autoLayout: boolean;
    nodeLibraryPosition: "left" | "right";
    propertiesPanelPosition: "left" | "right";
  };
  audio: {
    defaultSampleRate: number;
    defaultBufferSize: number;
    enableAudioVisualization: boolean;
    showAudioMeters: boolean;
    enableAutoGain: boolean;
  };
  shortcuts: {
    customShortcuts: { [key: string]: string[] };
    disabledShortcuts: string[];
  };
  accessibility: {
    highContrast: boolean;
    reduceMotion: boolean;
    screenReader: boolean;
    keyboardNavigation: boolean;
    fontSize: "small" | "medium" | "large";
  };
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "system",
  language: "en",
  defaultBPM: 120,
  autoSave: true,
  snapToGrid: true,
  gridSize: 20,
  audioLatency: "low",
  visualQuality: "high",
  notifications: {
    email: true,
    push: true,
    collaboration: true,
    exports: true,
  },
  onboarding: {
    completedTours: [],
    skippedTours: [],
    showTooltips: true,
    enableAnimations: true,
  },
  editor: {
    showGrid: true,
    snapToGrid: true,
    gridSize: 20,
    showMinimap: true,
    autoLayout: false,
    nodeLibraryPosition: "left",
    propertiesPanelPosition: "right",
  },
  audio: {
    defaultSampleRate: 44100,
    defaultBufferSize: 512,
    enableAudioVisualization: true,
    showAudioMeters: true,
    enableAutoGain: false,
  },
  shortcuts: {
    customShortcuts: {},
    disabledShortcuts: [],
  },
  accessibility: {
    highContrast: false,
    reduceMotion: false,
    screenReader: false,
    keyboardNavigation: true,
    fontSize: "medium",
  },
};

export class UserPreferencesManager {
  private preferences: UserPreferences;
  private listeners: Set<(preferences: UserPreferences) => void> = new Set();

  constructor() {
    this.preferences = this.loadPreferences();
    this.applyPreferences();
  }

  private loadPreferences(): UserPreferences {
    if (typeof window === "undefined") {
      return DEFAULT_PREFERENCES;
    }

    try {
      const stored = localStorage.getItem("user-preferences");
      if (stored) {
        const parsed = JSON.parse(stored);
        return this.mergePreferences(DEFAULT_PREFERENCES, parsed);
      }
    } catch (error) {
      console.error("Error loading user preferences:", error);
    }

    return DEFAULT_PREFERENCES;
  }

  private savePreferences(): void {
    if (typeof window === "undefined") return;

    try {
      localStorage.setItem(
        "user-preferences",
        JSON.stringify(this.preferences)
      );
    } catch (error) {
      console.error("Error saving user preferences:", error);
    }
  }

  private mergePreferences(
    defaultPrefs: UserPreferences,
    userPrefs: Partial<UserPreferences>
  ): UserPreferences {
    return {
      ...defaultPrefs,
      ...userPrefs,
      notifications: {
        ...defaultPrefs.notifications,
        ...userPrefs.notifications,
      },
      onboarding: {
        ...defaultPrefs.onboarding,
        ...userPrefs.onboarding,
      },
      editor: {
        ...defaultPrefs.editor,
        ...userPrefs.editor,
      },
      audio: {
        ...defaultPrefs.audio,
        ...userPrefs.audio,
      },
      shortcuts: {
        ...defaultPrefs.shortcuts,
        ...userPrefs.shortcuts,
      },
      accessibility: {
        ...defaultPrefs.accessibility,
        ...userPrefs.accessibility,
      },
    };
  }

  private applyPreferences(): void {
    if (typeof window === "undefined") return;

    // Apply theme
    this.applyTheme();

    // Apply accessibility preferences
    this.applyAccessibilityPreferences();
  }

  private applyTheme(): void {
    const { theme } = this.preferences;

    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else if (theme === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      // System theme
      const systemPrefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      if (systemPrefersDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }

  private applyAccessibilityPreferences(): void {
    const { accessibility } = this.preferences;

    // Apply high contrast
    if (accessibility.highContrast) {
      document.documentElement.classList.add("high-contrast");
    } else {
      document.documentElement.classList.remove("high-contrast");
    }

    // Apply reduced motion
    if (accessibility.reduceMotion) {
      document.documentElement.classList.add("reduce-motion");
    } else {
      document.documentElement.classList.remove("reduce-motion");
    }

    // Apply font size
    document.documentElement.style.fontSize = this.getFontSize(
      accessibility.fontSize
    );
  }

  private getFontSize(size: "small" | "medium" | "large"): string {
    switch (size) {
      case "small":
        return "14px";
      case "large":
        return "18px";
      default:
        return "16px";
    }
  }

  public getPreferences(): UserPreferences {
    return { ...this.preferences };
  }

  public updatePreferences(updates: Partial<UserPreferences>): void {
    const oldPreferences = { ...this.preferences };
    this.preferences = this.mergePreferences(this.preferences, updates);

    // Apply changes
    this.applyPreferences();
    this.savePreferences();

    // Notify listeners
    this.notifyListeners();
  }

  public updatePreference<K extends keyof UserPreferences>(
    key: K,
    value: UserPreferences[K]
  ): void {
    this.updatePreferences({ [key]: value } as Partial<UserPreferences>);
  }

  public resetPreferences(): void {
    this.preferences = { ...DEFAULT_PREFERENCES };
    this.applyPreferences();
    this.savePreferences();
    this.notifyListeners();
  }

  public subscribe(
    listener: (preferences: UserPreferences) => void
  ): () => void {
    this.listeners.add(listener);

    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener(this.preferences);
      } catch (error) {
        console.error("Error in preferences listener:", error);
      }
    });
  }

  // Convenience methods
  public getTheme(): UserPreferences["theme"] {
    return this.preferences.theme;
  }

  public setTheme(theme: UserPreferences["theme"]): void {
    this.updatePreference("theme", theme);
  }

  public getLanguage(): string {
    return this.preferences.language;
  }

  public setLanguage(language: string): void {
    this.updatePreference("language", language);
  }

  public getAutoSave(): boolean {
    return this.preferences.autoSave;
  }

  public setAutoSave(autoSave: boolean): void {
    this.updatePreference("autoSave", autoSave);
  }

  public getDefaultBPM(): number {
    return this.preferences.defaultBPM;
  }

  public setDefaultBPM(bpm: number): void {
    this.updatePreference("defaultBPM", bpm);
  }

  public getEditorPreferences(): UserPreferences["editor"] {
    return this.preferences.editor;
  }

  public updateEditorPreferences(
    updates: Partial<UserPreferences["editor"]>
  ): void {
    this.updatePreference("editor", {
      ...this.preferences.editor,
      ...updates,
    });
  }

  public getAudioPreferences(): UserPreferences["audio"] {
    return this.preferences.audio;
  }

  public updateAudioPreferences(
    updates: Partial<UserPreferences["audio"]>
  ): void {
    this.updatePreference("audio", {
      ...this.preferences.audio,
      ...updates,
    });
  }

  public getAccessibilityPreferences(): UserPreferences["accessibility"] {
    return this.preferences.accessibility;
  }

  public updateAccessibilityPreferences(
    updates: Partial<UserPreferences["accessibility"]>
  ): void {
    this.updatePreference("accessibility", {
      ...this.preferences.accessibility,
      ...updates,
    });
  }

  public getNotificationPreferences(): UserPreferences["notifications"] {
    return this.preferences.notifications;
  }

  public updateNotificationPreferences(
    updates: Partial<UserPreferences["notifications"]>
  ): void {
    this.updatePreference("notifications", {
      ...this.preferences.notifications,
      ...updates,
    });
  }

  public getOnboardingPreferences(): UserPreferences["onboarding"] {
    return this.preferences.onboarding;
  }

  public updateOnboardingPreferences(
    updates: Partial<UserPreferences["onboarding"]>
  ): void {
    this.updatePreference("onboarding", {
      ...this.preferences.onboarding,
      ...updates,
    });
  }

  public getShortcutPreferences(): UserPreferences["shortcuts"] {
    return this.preferences.shortcuts;
  }

  public updateShortcutPreferences(
    updates: Partial<UserPreferences["shortcuts"]>
  ): void {
    this.updatePreference("shortcuts", {
      ...this.preferences.shortcuts,
      ...updates,
    });
  }
}

// Global instance
export const userPreferencesManager = new UserPreferencesManager();

// Utility functions
export const getUserPreferences = (): UserPreferences => {
  return userPreferencesManager.getPreferences();
};

export const updateUserPreferences = (
  updates: Partial<UserPreferences>
): void => {
  userPreferencesManager.updatePreferences(updates);
};

export const subscribeToPreferences = (
  listener: (preferences: UserPreferences) => void
): (() => void) => {
  return userPreferencesManager.subscribe(listener);
};
