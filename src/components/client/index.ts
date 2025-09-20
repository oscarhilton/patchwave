// Client Components - require "use client" directive
// These components use browser APIs, canvas, audio context, or React hooks

export { AudioVisualizationWrapper } from "./AudioVisualizationWrapper";
export { VisualEngineWrapper } from "./VisualEngineWrapper";
export { FlowEditorWrapper } from "./FlowEditorWrapper";
export { TransportControlsWrapper } from "./TransportControlsWrapper";

// Audio components that require client-side rendering
export {
  Oscilloscope,
  SpectrumAnalyzer,
  AudioVisualizer,
  AudioPlayer,
} from "./AudioComponentsWrapper";

// Re-export client-only components directly
export { CollaborationToolbar } from "../CollaborationToolbar";
export { UserPresence } from "../UserPresence";
export { ContextMenu } from "../ContextMenu";
export { NodeLibrary } from "../NodeLibrary";
export { FlowToolbar } from "../FlowToolbar";

// Node components (interactive, require client)
export { BaseNode } from "../nodes/BaseNode";
export { OscillatorNode } from "../nodes/OscillatorNode";
export { GainNode } from "../nodes/GainNode";
export { FilterNode } from "../nodes/FilterNode";
export { OutputNode } from "../nodes/OutputNode";
export { VisualNode } from "../nodes/VisualNode";

// Onboarding components (interactive)
export {
  OnboardingProvider,
  OnboardingModal,
  KeyboardShortcutsHelp,
  UserPreferencesModal,
  HelpSystem,
  ErrorBoundary,
  withErrorBoundary,
  useErrorHandler,
} from "../onboarding";

// Interactive Components (Client-only due to event handlers)
export { GoBackButton } from "./GoBackButton";

// Providers that need client-side state
export { TRPCProvider } from "../providers/trpc-provider";
export { ThemeProvider } from "../providers/theme-provider";
