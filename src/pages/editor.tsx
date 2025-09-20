"use client";

import React, { useCallback, useEffect } from "react";
import { ReactFlowProvider } from "reactflow";
import { FlowEditor } from "../components/FlowEditor";
import { NodeLibrary } from "../components/NodeLibrary";
import { FlowToolbar } from "../components/FlowToolbar";
import { useFlowStore } from "../lib/stores/flow-store";

export default function EditorPage() {
  const { addNode } = useFlowStore();

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const data = event.dataTransfer.getData("application/reactflow");
      if (!data) return;

      const template = JSON.parse(data);
      const rect = event.currentTarget.getBoundingClientRect();
      const position = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };

      const newNode = {
        id: `${template.type}_${Date.now()}`,
        type: template.type,
        position,
        data: {
          label: template.label,
          type: template.type,
          parameters: template.defaultData,
        },
      };

      addNode(newNode);
    },
    [addNode]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  return (
    <div className="h-screen flex bg-gray-100">
      {/* Node Library Sidebar */}
      <NodeLibrary />

      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <FlowToolbar />

        {/* Flow Editor */}
        <div className="flex-1">
          <ReactFlowProvider>
            <div
              className="h-full w-full"
              onDrop={onDrop}
              onDragOver={onDragOver}
            >
              <FlowEditor />
            </div>
          </ReactFlowProvider>
        </div>
      </div>
    </div>
  );
}
