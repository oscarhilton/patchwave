"use client";

import React from "react";
import { cn } from "../lib/utils";
import { useFlowStore } from "../lib/stores/flow-store";

export function FlowToolbar() {
  const {
    isGridVisible,
    snapToGrid,
    gridSize,
    setGridVisible,
    setSnapToGrid,
    setGridSize,
    clearSelection,
    selectedNodes,
    selectedEdges,
    deleteSelected,
    duplicateNodes,
  } = useFlowStore();

  const hasSelection = selectedNodes.length > 0 || selectedEdges.length > 0;

  return (
    <div className="h-12 bg-white border-b border-gray-200 flex items-center px-4 space-x-4">
      <h1 className="text-lg font-semibold text-gray-800">Patchwave Editor</h1>

      <div className="flex-1" />

      {/* Grid Controls */}
      <div className="flex items-center space-x-2">
        <label className="text-sm text-gray-600">Grid:</label>
        <button
          onClick={() => setGridVisible(!isGridVisible)}
          className={cn(
            "px-3 py-1 text-sm rounded border",
            isGridVisible
              ? "bg-blue-500 text-white border-blue-500"
              : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
          )}
        >
          {isGridVisible ? "Hide" : "Show"}
        </button>
        <button
          onClick={() => setSnapToGrid(!snapToGrid)}
          className={cn(
            "px-3 py-1 text-sm rounded border",
            snapToGrid
              ? "bg-green-500 text-white border-green-500"
              : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
          )}
        >
          Snap
        </button>
        <select
          value={gridSize}
          onChange={e => setGridSize(Number(e.target.value))}
          className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value={10}>10px</option>
          <option value={20}>20px</option>
          <option value={25}>25px</option>
          <option value={50}>50px</option>
        </select>
      </div>

      {/* Selection Actions */}
      {hasSelection && (
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">
            {selectedNodes.length} nodes, {selectedEdges.length} edges selected
          </span>
          <button
            onClick={duplicateNodes.bind(null, selectedNodes)}
            className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Duplicate
          </button>
          <button
            onClick={deleteSelected}
            className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
          >
            Delete
          </button>
          <button
            onClick={clearSelection}
            className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            Clear
          </button>
        </div>
      )}

      {/* File Actions */}
      <div className="flex items-center space-x-2">
        <button className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600">
          Save
        </button>
        <button className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600">
          Load
        </button>
        <button className="px-3 py-1 text-sm bg-purple-500 text-white rounded hover:bg-purple-600">
          Export
        </button>
      </div>
    </div>
  );
}
