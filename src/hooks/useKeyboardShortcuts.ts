import { useEffect } from "react";
import { useFlowStore } from "../lib/stores/flow-store";

export function useKeyboardShortcuts() {
  const {
    selectedNodes,
    selectedEdges,
    deleteSelected,
    duplicateNodes,
    clearSelection,
  } = useFlowStore();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        (event.target as HTMLElement)?.contentEditable === "true"
      ) {
        return;
      }

      // Delete selected items
      if (event.key === "Delete" || event.key === "Backspace") {
        if (selectedNodes.length > 0 || selectedEdges.length > 0) {
          event.preventDefault();
          deleteSelected();
        }
      }

      // Duplicate selected nodes
      if (event.key === "d" && (event.ctrlKey || event.metaKey)) {
        if (selectedNodes.length > 0) {
          event.preventDefault();
          duplicateNodes(selectedNodes);
        }
      }

      // Select all
      if (event.key === "a" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        // This would need to be implemented in the store
        // selectAll();
      }

      // Clear selection
      if (event.key === "Escape") {
        clearSelection();
      }

      // Copy (Ctrl+C)
      if (event.key === "c" && (event.ctrlKey || event.metaKey)) {
        if (selectedNodes.length > 0) {
          event.preventDefault();
          // This would need to be implemented
          // copySelected();
        }
      }

      // Paste (Ctrl+V)
      if (event.key === "v" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        // This would need to be implemented
        // pasteFromClipboard();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    selectedNodes,
    selectedEdges,
    deleteSelected,
    duplicateNodes,
    clearSelection,
  ]);
}
