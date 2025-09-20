import { useEffect, useCallback, useRef } from "react";
import {
  keyboardShortcutManager,
  KeyboardShortcut,
  ShortcutCategory,
  getKeyboardShortcuts,
  getKeyboardShortcutsByCategory,
} from "../lib/keyboard-shortcuts";

export interface UseKeyboardShortcutsOptions {
  context?: string;
  autoStart?: boolean;
  onShortcutExecuted?: (shortcut: KeyboardShortcut) => void;
  onHelpRequested?: () => void;
}

export interface KeyboardShortcutsState {
  shortcuts: KeyboardShortcut[];
  categories: ShortcutCategory[];
  isListening: boolean;
  currentContext: string | null;
}

export function useKeyboardShortcuts(
  options: UseKeyboardShortcutsOptions = {}
) {
  const {
    context,
    autoStart = true,
    onShortcutExecuted,
    onHelpRequested,
  } = options;

  const stateRef = useRef<KeyboardShortcutsState>({
    shortcuts: [],
    categories: [],
    isListening: false,
    currentContext: null,
  });

  // Update state
  const updateState = useCallback(() => {
    stateRef.current = {
      shortcuts: getKeyboardShortcuts(),
      categories: keyboardShortcutManager.getCategories(),
      isListening: keyboardShortcutManager["isListening"],
      currentContext: keyboardShortcutManager["currentContext"],
    };
  }, []);

  // Event handlers
  const handleShortcutExecuted = useCallback(
    (shortcut: KeyboardShortcut) => {
      onShortcutExecuted?.(shortcut);
    },
    [onShortcutExecuted]
  );

  const handleHelpRequested = useCallback(() => {
    onHelpRequested?.();
  }, [onHelpRequested]);

  // Keyboard shortcut event listeners
  useEffect(() => {
    const handleShowHelp = () => {
      handleHelpRequested();
    };

    const handleTransportPlayPause = () => {
      // This would be connected to your transport system
      console.log("Transport: Play/Pause");
    };

    const handleTransportStop = () => {
      console.log("Transport: Stop");
    };

    const handleTransportRecord = () => {
      console.log("Transport: Record");
    };

    const handleTransportLoop = () => {
      console.log("Transport: Loop");
    };

    const handleTransportMetronome = () => {
      console.log("Transport: Metronome");
    };

    const handleEditorSelectAll = () => {
      console.log("Editor: Select All");
    };

    const handleEditorCopy = () => {
      console.log("Editor: Copy");
    };

    const handleEditorPaste = () => {
      console.log("Editor: Paste");
    };

    const handleEditorCut = () => {
      console.log("Editor: Cut");
    };

    const handleEditorDuplicate = () => {
      console.log("Editor: Duplicate");
    };

    const handleEditorDelete = () => {
      console.log("Editor: Delete");
    };

    const handleEditUndo = () => {
      console.log("Edit: Undo");
    };

    const handleEditRedo = () => {
      console.log("Edit: Redo");
    };

    const handleFileSave = () => {
      console.log("File: Save");
    };

    const handleFileSaveAs = () => {
      console.log("File: Save As");
    };

    const handleFileNew = () => {
      console.log("File: New");
    };

    const handleFileOpen = () => {
      console.log("File: Open");
    };

    const handleKeyboardEscape = () => {
      console.log("Keyboard: Escape");
    };

    // Add event listeners
    window.addEventListener("show-shortcuts-help", handleShowHelp);
    window.addEventListener("transport-play-pause", handleTransportPlayPause);
    window.addEventListener("transport-stop", handleTransportStop);
    window.addEventListener("transport-record", handleTransportRecord);
    window.addEventListener("transport-loop", handleTransportLoop);
    window.addEventListener("transport-metronome", handleTransportMetronome);
    window.addEventListener("editor-select-all", handleEditorSelectAll);
    window.addEventListener("editor-copy", handleEditorCopy);
    window.addEventListener("editor-paste", handleEditorPaste);
    window.addEventListener("editor-cut", handleEditorCut);
    window.addEventListener("editor-duplicate", handleEditorDuplicate);
    window.addEventListener("editor-delete", handleEditorDelete);
    window.addEventListener("edit-undo", handleEditUndo);
    window.addEventListener("edit-redo", handleEditRedo);
    window.addEventListener("file-save", handleFileSave);
    window.addEventListener("file-save-as", handleFileSaveAs);
    window.addEventListener("file-new", handleFileNew);
    window.addEventListener("file-open", handleFileOpen);
    window.addEventListener("keyboard-escape", handleKeyboardEscape);

    return () => {
      // Remove event listeners
      window.removeEventListener("show-shortcuts-help", handleShowHelp);
      window.removeEventListener(
        "transport-play-pause",
        handleTransportPlayPause
      );
      window.removeEventListener("transport-stop", handleTransportStop);
      window.removeEventListener("transport-record", handleTransportRecord);
      window.removeEventListener("transport-loop", handleTransportLoop);
      window.removeEventListener(
        "transport-metronome",
        handleTransportMetronome
      );
      window.removeEventListener("editor-select-all", handleEditorSelectAll);
      window.removeEventListener("editor-copy", handleEditorCopy);
      window.removeEventListener("editor-paste", handleEditorPaste);
      window.removeEventListener("editor-cut", handleEditorCut);
      window.removeEventListener("editor-duplicate", handleEditorDuplicate);
      window.removeEventListener("editor-delete", handleEditorDelete);
      window.removeEventListener("edit-undo", handleEditUndo);
      window.removeEventListener("edit-redo", handleEditRedo);
      window.removeEventListener("file-save", handleFileSave);
      window.removeEventListener("file-save-as", handleFileSaveAs);
      window.removeEventListener("file-new", handleFileNew);
      window.removeEventListener("file-open", handleFileOpen);
      window.removeEventListener("keyboard-escape", handleKeyboardEscape);
    };
  }, [handleHelpRequested]);

  // Initialize and cleanup
  useEffect(() => {
    if (autoStart) {
      keyboardShortcutManager.startListening();
    }

    if (context) {
      keyboardShortcutManager.setContext(context);
    }

    updateState();

    return () => {
      if (autoStart) {
        keyboardShortcutManager.stopListening();
      }
    };
  }, [autoStart, context, updateState]);

  // Update state when shortcuts change
  useEffect(() => {
    updateState();
  }, [updateState]);

  // Public API
  const startListening = useCallback(() => {
    keyboardShortcutManager.startListening();
    updateState();
  }, [updateState]);

  const stopListening = useCallback(() => {
    keyboardShortcutManager.stopListening();
    updateState();
  }, [updateState]);

  const setContext = useCallback(
    (newContext: string | null) => {
      keyboardShortcutManager.setContext(newContext);
      updateState();
    },
    [updateState]
  );

  const addShortcut = useCallback(
    (shortcut: KeyboardShortcut) => {
      keyboardShortcutManager.addShortcut(shortcut);
      updateState();
    },
    [updateState]
  );

  const removeShortcut = useCallback(
    (id: string) => {
      keyboardShortcutManager.removeShortcut(id);
      updateState();
    },
    [updateState]
  );

  const getShortcutsByCategory = useCallback((categoryId: string) => {
    return getKeyboardShortcutsByCategory(categoryId);
  }, []);

  const formatKeys = useCallback((keys: string[]) => {
    return keyboardShortcutManager.formatKeys(keys);
  }, []);

  return {
    ...stateRef.current,
    // Controls
    startListening,
    stopListening,
    setContext,
    addShortcut,
    removeShortcut,
    // Utilities
    getShortcutsByCategory,
    formatKeys,
    // Manager instance
    manager: keyboardShortcutManager,
  };
}
