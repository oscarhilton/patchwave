"use client";

import React from "react";
import { ReactFlowProvider } from "reactflow";
import { FlowEditor } from "../components/FlowEditor";
import { NodeLibrary } from "../components/NodeLibrary";
import { useFlowStore } from "../lib/stores/flow-store";

function TestFlowContent() {
  const { addNode } = useFlowStore();

  // Add some test nodes on mount
  React.useEffect(() => {
    const testNodes = [
      {
        id: "oscillator_1",
        type: "oscillator",
        position: { x: 100, y: 100 },
        data: {
          label: "Oscillator 1",
          type: "oscillator",
          parameters: {
            frequency: 440,
            waveform: "sine",
            detune: 0,
          },
        },
      },
      {
        id: "gain_1",
        type: "gain",
        position: { x: 300, y: 100 },
        data: {
          label: "Gain 1",
          type: "gain",
          parameters: {
            gain: 0.8,
          },
        },
      },
      {
        id: "output_1",
        type: "output",
        position: { x: 500, y: 100 },
        data: {
          label: "Output 1",
          type: "output",
          parameters: {
            volume: 0.8,
            pan: 0.0,
          },
        },
      },
    ];

    testNodes.forEach(node => addNode(node));
  }, [addNode]);

  const onDrop = (event: React.DragEvent) => {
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
  };

  const onDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  return (
    <div className="h-screen flex bg-gray-100">
      {/* Node Library Sidebar */}
      <NodeLibrary />

      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="h-12 bg-white border-b border-gray-200 flex items-center px-4 space-x-4">
          <h1 className="text-lg font-semibold text-gray-800">
            Patchwave Test Editor
          </h1>
          <div className="flex-1" />
          <button className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600">
            Test Button
          </button>
        </div>

        {/* Flow Editor */}
        <div className="flex-1">
          <div
            className="h-full w-full"
            onDrop={onDrop}
            onDragOver={onDragOver}
          >
            <FlowEditor />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TestFlowPage() {
  return (
    <ReactFlowProvider>
      <TestFlowContent />
    </ReactFlowProvider>
  );
}
