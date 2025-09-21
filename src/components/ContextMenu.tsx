"use client";

import React, { useState, useEffect, useRef } from "react";
import { cn } from "../lib/utils";
import { useFlowStore } from "../lib/stores/flow-store";
import { Node } from "reactflow";

interface ContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  nodeId?: string;
  edgeId?: string;
  onAddNode?: (position: { x: number; y: number }, nodeType: string) => void;
}

export function ContextMenu({
  x,
  y,
  onClose,
  nodeId,
  edgeId,
  onAddNode,
}: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const {
    selectedNodes,
    selectedEdges,
    deleteNode,
    deleteEdge,
    duplicateNodes,
    deleteSelected,
    clearSelection,
  } = useFlowStore();

  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    // Show menu after a brief delay to prevent immediate closing
    const timer = setTimeout(() => setIsVisible(true), 10);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
      clearTimeout(timer);
    };
  }, [onClose]);

  const handleDelete = () => {
    if (nodeId) {
      deleteNode(nodeId);
    } else if (edgeId) {
      deleteEdge(edgeId);
    } else if (selectedNodes.length > 0 || selectedEdges.length > 0) {
      deleteSelected();
    }
    onClose();
  };

  const handleDuplicate = () => {
    if (selectedNodes.length > 0) {
      duplicateNodes(selectedNodes);
    }
    onClose();
  };

  const handleClearSelection = () => {
    clearSelection();
    onClose();
  };

  const handleAddNode = (nodeType: string) => {
    if (onAddNode) {
      onAddNode({ x, y }, nodeType);
    }
    onClose();
  };

  // Node templates for quick adding
  const nodeTemplates = [
    { type: "oscillator", label: "Oscillator", icon: "🎵" },
    { type: "lfo", label: "LFO", icon: "🌊" },
    { type: "gain", label: "Gain", icon: "🔊" },
    { type: "filter", label: "Filter", icon: "🎛️" },
    { type: "output", label: "Output", icon: "🔌" },
    { type: "visual", label: "Visual", icon: "🎨" },
  ];

  const menuItems = [];

  if (nodeId) {
    menuItems.push(
      {
        label: "Delete Node",
        onClick: handleDelete,
        className: "text-red-600",
      },
      { label: "Duplicate Node", onClick: handleDuplicate }
    );
  } else if (edgeId) {
    menuItems.push({
      label: "Delete Edge",
      onClick: handleDelete,
      className: "text-red-600",
    });
  } else {
    // Canvas context menu
    if (selectedNodes.length > 0 || selectedEdges.length > 0) {
      menuItems.push(
        {
          label: "Delete Selected",
          onClick: handleDelete,
          className: "text-red-600",
        },
        { label: "Duplicate Selected", onClick: handleDuplicate },
        { label: "Clear Selection", onClick: handleClearSelection }
      );
    } else {
      // Canvas context menu - add node options
      menuItems.push({
        label: "Add Node",
        disabled: true,
        className: "font-semibold text-gray-700",
      });

      nodeTemplates.forEach(template => {
        menuItems.push({
          label: `${template.icon} ${template.label}`,
          onClick: () => handleAddNode(template.type),
        });
      });

      menuItems.push(
        { label: "─", disabled: true, className: "text-gray-300" },
        { label: "Paste", onClick: () => {}, disabled: true },
        { label: "Select All", onClick: () => {} }
      );
    }
  }

  return (
    <div
      ref={menuRef}
      className={cn(
        "fixed z-50 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[160px] transition-opacity duration-100",
        isVisible ? "opacity-100" : "opacity-0"
      )}
      style={{
        left: x,
        top: y,
      }}
    >
      {menuItems.map((item, index) => (
        <button
          key={index}
          onClick={item.onClick}
          disabled={item.disabled}
          className={cn(
            "w-full px-4 py-2 text-left text-sm hover:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed",
            item.className
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
