// Onboarding system exports
export { OnboardingProvider, useOnboardingContext } from "./OnboardingProvider";
export { OnboardingButton } from "./OnboardingButton";
export { OnboardingModal } from "./OnboardingModal";
export { KeyboardShortcutsHelp } from "./KeyboardShortcutsHelp";
export { UserPreferencesModal } from "./UserPreferencesModal";
export { HelpSystem } from "./HelpSystem";
export {
  InteractiveTutorial,
  FIRST_COMPOSITION_TUTORIAL,
} from "./InteractiveTutorial";
export {
  ErrorBoundary,
  withErrorBoundary,
  useErrorHandler,
} from "./ErrorBoundary";

// Onboarding library exports
export {
  onboardingManager,
  WELCOME_TOUR,
  EDITOR_TOUR,
  KEYBOARD_SHORTCUTS_TOUR,
  startWelcomeTour,
  startEditorTour,
  startShortcutsTour,
  isNewUser,
  shouldShowOnboarding,
} from "../../lib/onboarding";

// Keyboard shortcuts exports
export {
  keyboardShortcutManager,
  formatKeyboardShortcut,
  getKeyboardShortcuts,
  getKeyboardShortcutsByCategory,
} from "../../lib/keyboard-shortcuts";

// User preferences exports
export {
  userPreferencesManager,
  getUserPreferences,
  updateUserPreferences,
  subscribeToPreferences,
} from "../../lib/user-preferences";

// Accessibility exports
export {
  accessibilityManager,
  getAccessibilitySettings,
  updateAccessibilitySettings,
  subscribeToAccessibility,
  announceToScreenReader,
  setFocus,
  trapFocus,
} from "../../lib/accessibility";

// Hook exports
export { useOnboarding } from "../../hooks/useOnboarding";
export { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts";
export { useUserPreferences } from "../../hooks/useUserPreferences";
export { useAccessibility } from "../../hooks/useAccessibility";
