export interface KeyboardShortcut {
  id: string;
  keys: string[];
  description: string;
  category: string;
  action: () => void;
  context?: string;
  global?: boolean;
  preventDefault?: boolean;
}

export interface ShortcutCategory {
  id: string;
  name: string;
  description: string;
  shortcuts: KeyboardShortcut[];
}

export class KeyboardShortcutManager {
  private shortcuts: Map<string, KeyboardShortcut> = new Map();
  private categories: Map<string, ShortcutCategory> = new Map();
  private isListening = false;
  private currentContext: string | null = null;
  private eventListeners: Set<(event: KeyboardEvent) => void> = new Set();

  constructor() {
    this.initializeDefaultShortcuts();
  }

  private initializeDefaultShortcuts() {
    // Global shortcuts
    this.addShortcut({
      id: "help",
      keys: ["Ctrl", "?"],
      description: "Show keyboard shortcuts help",
      category: "global",
      action: () => this.showHelp(),
      global: true,
      preventDefault: true,
    });

    this.addShortcut({
      id: "escape",
      keys: ["Escape"],
      description: "Clear selection / Close modal",
      category: "global",
      action: () => this.handleEscape(),
      global: true,
      preventDefault: true,
    });

    // Audio/Transport shortcuts
    this.addShortcut({
      id: "play-pause",
      keys: [" "],
      description: "Play/Pause audio",
      category: "transport",
      action: () => this.handlePlayPause(),
      global: true,
      preventDefault: true,
    });

    this.addShortcut({
      id: "stop",
      keys: ["Ctrl", "s"],
      description: "Stop audio",
      category: "transport",
      action: () => this.handleStop(),
      global: true,
      preventDefault: true,
    });

    this.addShortcut({
      id: "record",
      keys: ["Ctrl", "r"],
      description: "Start/Stop recording",
      category: "transport",
      action: () => this.handleRecord(),
      global: true,
      preventDefault: true,
    });

    this.addShortcut({
      id: "loop",
      keys: ["Ctrl", "l"],
      description: "Toggle loop",
      category: "transport",
      action: () => this.handleLoop(),
      global: true,
      preventDefault: true,
    });

    this.addShortcut({
      id: "metronome",
      keys: ["Ctrl", "m"],
      description: "Toggle metronome",
      category: "transport",
      action: () => this.handleMetronome(),
      global: true,
      preventDefault: true,
    });

    // Editor shortcuts
    this.addShortcut({
      id: "select-all",
      keys: ["Ctrl", "a"],
      description: "Select all nodes",
      category: "editor",
      action: () => this.handleSelectAll(),
      context: "editor",
      preventDefault: true,
    });

    this.addShortcut({
      id: "copy",
      keys: ["Ctrl", "c"],
      description: "Copy selected nodes",
      category: "editor",
      action: () => this.handleCopy(),
      context: "editor",
      preventDefault: true,
    });

    this.addShortcut({
      id: "paste",
      keys: ["Ctrl", "v"],
      description: "Paste nodes",
      category: "editor",
      action: () => this.handlePaste(),
      context: "editor",
      preventDefault: true,
    });

    this.addShortcut({
      id: "cut",
      keys: ["Ctrl", "x"],
      description: "Cut selected nodes",
      category: "editor",
      action: () => this.handleCut(),
      context: "editor",
      preventDefault: true,
    });

    this.addShortcut({
      id: "duplicate",
      keys: ["Ctrl", "d"],
      description: "Duplicate selected nodes",
      category: "editor",
      action: () => this.handleDuplicate(),
      context: "editor",
      preventDefault: true,
    });

    this.addShortcut({
      id: "delete",
      keys: ["Delete"],
      description: "Delete selected nodes",
      category: "editor",
      action: () => this.handleDelete(),
      context: "editor",
      preventDefault: true,
    });

    this.addShortcut({
      id: "delete-alt",
      keys: ["Backspace"],
      description: "Delete selected nodes (alternative)",
      category: "editor",
      action: () => this.handleDelete(),
      context: "editor",
      preventDefault: true,
    });

    // Undo/Redo shortcuts
    this.addShortcut({
      id: "undo",
      keys: ["Ctrl", "z"],
      description: "Undo last action",
      category: "edit",
      action: () => this.handleUndo(),
      global: true,
      preventDefault: true,
    });

    this.addShortcut({
      id: "redo",
      keys: ["Ctrl", "y"],
      description: "Redo last action",
      category: "edit",
      action: () => this.handleRedo(),
      global: true,
      preventDefault: true,
    });

    this.addShortcut({
      id: "redo-alt",
      keys: ["Ctrl", "Shift", "z"],
      description: "Redo last action (alternative)",
      category: "edit",
      action: () => this.handleRedo(),
      global: true,
      preventDefault: true,
    });

    // Save shortcuts
    this.addShortcut({
      id: "save",
      keys: ["Ctrl", "s"],
      description: "Save project",
      category: "file",
      action: () => this.handleSave(),
      global: true,
      preventDefault: true,
    });

    this.addShortcut({
      id: "save-as",
      keys: ["Ctrl", "Shift", "s"],
      description: "Save project as...",
      category: "file",
      action: () => this.handleSaveAs(),
      global: true,
      preventDefault: true,
    });

    this.addShortcut({
      id: "new",
      keys: ["Ctrl", "n"],
      description: "New project",
      category: "file",
      action: () => this.handleNew(),
      global: true,
      preventDefault: true,
    });

    this.addShortcut({
      id: "open",
      keys: ["Ctrl", "o"],
      description: "Open project",
      category: "file",
      action: () => this.handleOpen(),
      global: true,
      preventDefault: true,
    });

    // Initialize categories
    this.initializeCategories();
  }

  private initializeCategories() {
    const shortcuts = Array.from(this.shortcuts.values());

    const categories = {
      global: {
        id: "global",
        name: "Global",
        description: "Application-wide shortcuts",
        shortcuts: shortcuts.filter(s => s.category === "global"),
      },
      transport: {
        id: "transport",
        name: "Transport",
        description: "Audio playback and recording controls",
        shortcuts: shortcuts.filter(s => s.category === "transport"),
      },
      editor: {
        id: "editor",
        name: "Editor",
        description: "Flow editor and node manipulation",
        shortcuts: shortcuts.filter(s => s.category === "editor"),
      },
      edit: {
        id: "edit",
        name: "Edit",
        description: "Undo, redo, and edit operations",
        shortcuts: shortcuts.filter(s => s.category === "edit"),
      },
      file: {
        id: "file",
        name: "File",
        description: "File operations and project management",
        shortcuts: shortcuts.filter(s => s.category === "file"),
      },
    };

    Object.values(categories).forEach(category => {
      this.categories.set(category.id, category);
    });
  }

  public addShortcut(shortcut: KeyboardShortcut): void {
    this.shortcuts.set(shortcut.id, shortcut);

    // Update category
    const category = this.categories.get(shortcut.category);
    if (category) {
      category.shortcuts.push(shortcut);
    }
  }

  public removeShortcut(id: string): void {
    const shortcut = this.shortcuts.get(id);
    if (shortcut) {
      this.shortcuts.delete(id);

      // Update category
      const category = this.categories.get(shortcut.category);
      if (category) {
        category.shortcuts = category.shortcuts.filter(s => s.id !== id);
      }
    }
  }

  public startListening(): void {
    if (this.isListening) return;

    this.isListening = true;
    document.addEventListener("keydown", this.handleKeyDown);
  }

  public stopListening(): void {
    if (!this.isListening) return;

    this.isListening = false;
    document.removeEventListener("keydown", this.handleKeyDown);
  }

  public setContext(context: string | null): void {
    this.currentContext = context;
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    // Don't trigger shortcuts when typing in inputs
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      (event.target as HTMLElement)?.contentEditable === "true"
    ) {
      return;
    }

    const keys = this.getPressedKeys(event);
    const shortcut = this.findMatchingShortcut(keys);

    if (shortcut) {
      if (shortcut.preventDefault) {
        event.preventDefault();
      }

      // Check context
      if (shortcut.context && shortcut.context !== this.currentContext) {
        return;
      }

      // Check if global or in correct context
      if (!shortcut.global && !shortcut.context) {
        return;
      }

      try {
        shortcut.action();
      } catch (error) {
        console.error("Error executing shortcut:", error);
      }
    }
  };

  private getPressedKeys(event: KeyboardEvent): string[] {
    const keys: string[] = [];

    if (event.ctrlKey || event.metaKey) keys.push("Ctrl");
    if (event.shiftKey) keys.push("Shift");
    if (event.altKey) keys.push("Alt");

    // Map special keys
    const keyMap: { [key: string]: string } = {
      " ": "Space",
      ArrowUp: "↑",
      ArrowDown: "↓",
      ArrowLeft: "←",
      ArrowRight: "→",
    };

    keys.push(keyMap[event.key] || event.key);
    return keys;
  }

  private findMatchingShortcut(keys: string[]): KeyboardShortcut | null {
    for (const shortcut of this.shortcuts.values()) {
      if (this.keysMatch(shortcut.keys, keys)) {
        return shortcut;
      }
    }
    return null;
  }

  private keysMatch(shortcutKeys: string[], pressedKeys: string[]): boolean {
    if (shortcutKeys.length !== pressedKeys.length) return false;

    return shortcutKeys.every(key => pressedKeys.includes(key));
  }

  // Action handlers - these should be overridden by the application
  private showHelp(): void {
    // Emit custom event to show help modal
    window.dispatchEvent(new CustomEvent("show-shortcuts-help"));
  }

  private handleEscape(): void {
    // Emit custom event for escape handling
    window.dispatchEvent(new CustomEvent("keyboard-escape"));
  }

  private handlePlayPause(): void {
    window.dispatchEvent(new CustomEvent("transport-play-pause"));
  }

  private handleStop(): void {
    window.dispatchEvent(new CustomEvent("transport-stop"));
  }

  private handleRecord(): void {
    window.dispatchEvent(new CustomEvent("transport-record"));
  }

  private handleLoop(): void {
    window.dispatchEvent(new CustomEvent("transport-loop"));
  }

  private handleMetronome(): void {
    window.dispatchEvent(new CustomEvent("transport-metronome"));
  }

  private handleSelectAll(): void {
    window.dispatchEvent(new CustomEvent("editor-select-all"));
  }

  private handleCopy(): void {
    window.dispatchEvent(new CustomEvent("editor-copy"));
  }

  private handlePaste(): void {
    window.dispatchEvent(new CustomEvent("editor-paste"));
  }

  private handleCut(): void {
    window.dispatchEvent(new CustomEvent("editor-cut"));
  }

  private handleDuplicate(): void {
    window.dispatchEvent(new CustomEvent("editor-duplicate"));
  }

  private handleDelete(): void {
    window.dispatchEvent(new CustomEvent("editor-delete"));
  }

  private handleUndo(): void {
    window.dispatchEvent(new CustomEvent("edit-undo"));
  }

  private handleRedo(): void {
    window.dispatchEvent(new CustomEvent("edit-redo"));
  }

  private handleSave(): void {
    window.dispatchEvent(new CustomEvent("file-save"));
  }

  private handleSaveAs(): void {
    window.dispatchEvent(new CustomEvent("file-save-as"));
  }

  private handleNew(): void {
    window.dispatchEvent(new CustomEvent("file-new"));
  }

  private handleOpen(): void {
    window.dispatchEvent(new CustomEvent("file-open"));
  }

  // Public API
  public getShortcuts(): KeyboardShortcut[] {
    return Array.from(this.shortcuts.values());
  }

  public getCategories(): ShortcutCategory[] {
    return Array.from(this.categories.values());
  }

  public getShortcutsByCategory(categoryId: string): KeyboardShortcut[] {
    const category = this.categories.get(categoryId);
    return category ? category.shortcuts : [];
  }

  public formatKeys(keys: string[]): string {
    return keys.join(" + ");
  }

  public getShortcutDescription(id: string): string | null {
    const shortcut = this.shortcuts.get(id);
    return shortcut ? shortcut.description : null;
  }
}

// Global instance
export const keyboardShortcutManager = new KeyboardShortcutManager();

// Utility functions
export const formatKeyboardShortcut = (keys: string[]): string => {
  return keyboardShortcutManager.formatKeys(keys);
};

export const getKeyboardShortcuts = (): KeyboardShortcut[] => {
  return keyboardShortcutManager.getShortcuts();
};

export const getKeyboardShortcutsByCategory = (
  categoryId: string
): KeyboardShortcut[] => {
  return keyboardShortcutManager.getShortcutsByCategory(categoryId);
};
