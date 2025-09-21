"use client";

import React, { useState } from "react";
import { Node } from "reactflow";
import { cn } from "../lib/utils";
import { useFlowStore } from "../lib/stores/flow-store";
import { visualNodeTypes } from "./nodes/VisualNode";

interface NodeTemplate {
  id: string;
  label: string;
  type: string;
  category: string;
  icon: string;
  description: string;
  defaultData: any;
}

const nodeTemplates: NodeTemplate[] = [
  {
    id: "oscillator",
    label: "Oscillator",
    type: "oscillator",
    category: "Audio Sources",
    icon: "🎵",
    description: "Generate audio waveforms",
    defaultData: {
      frequency: 440,
      waveform: "sine",
      detune: 0,
      amplitude: 0.5,
      enabled: true,
    },
  },
  {
    id: "lfo",
    label: "LFO",
    type: "lfo",
    category: "Modulation",
    icon: "🌊",
    description: "Low frequency oscillator for modulation",
    defaultData: {
      frequency: 2,
      waveform: "sine",
      amplitude: 0.3,
      offset: 0.5,
      enabled: true,
    },
  },
  {
    id: "gain",
    label: "Gain",
    type: "gain",
    category: "Audio Effects",
    icon: "🔊",
    description: "Control audio volume",
    defaultData: {
      gain: 1.0,
    },
  },
  {
    id: "filter",
    label: "Filter",
    type: "filter",
    category: "Audio Effects",
    icon: "🎛️",
    description: "Filter audio frequencies",
    defaultData: {
      frequency: 1000,
      type: "lowpass",
      q: 1.0,
    },
  },
  {
    id: "output",
    label: "Output",
    type: "output",
    category: "Output",
    icon: "🔈",
    description: "Audio output destination",
    defaultData: {
      volume: 0.8,
      pan: 0.0,
    },
  },
  // Visual Nodes
  {
    id: "visual-particles",
    label: "Particle System",
    type: "visual",
    category: "Visual Effects",
    icon: "✨",
    description: "Animated particle effects",
    defaultData: {
      type: "visual",
      label: "Particle System",
      effectType: "particles",
      parameters: visualNodeTypes.particles.defaultParameters,
      enabled: true,
      intensity: 1.0,
    },
  },
  {
    id: "visual-waves",
    label: "Audio Waves",
    type: "visual",
    category: "Visual Effects",
    icon: "🌊",
    description: "Waveform visualization",
    defaultData: {
      type: "visual",
      label: "Audio Waves",
      effectType: "waves",
      parameters: visualNodeTypes.waves.defaultParameters,
      enabled: true,
      intensity: 1.0,
    },
  },
  {
    id: "visual-kaleidoscope",
    label: "Kaleidoscope",
    type: "visual",
    category: "Visual Effects",
    icon: "🔮",
    description: "Symmetrical pattern effects",
    defaultData: {
      type: "visual",
      label: "Kaleidoscope",
      effectType: "kaleidoscope",
      parameters: visualNodeTypes.kaleidoscope.defaultParameters,
      enabled: true,
      intensity: 1.0,
    },
  },
  {
    id: "visual-fractal",
    label: "Fractal",
    type: "visual",
    category: "Visual Effects",
    icon: "🌀",
    description: "Mathematical fractal patterns",
    defaultData: {
      type: "visual",
      label: "Fractal",
      effectType: "fractal",
      parameters: visualNodeTypes.fractal.defaultParameters,
      enabled: true,
      intensity: 1.0,
    },
  },
  {
    id: "visual-glitch",
    label: "Digital Glitch",
    type: "visual",
    category: "Visual Effects",
    icon: "📺",
    description: "Digital distortion effects",
    defaultData: {
      type: "visual",
      label: "Digital Glitch",
      effectType: "glitch",
      parameters: visualNodeTypes.glitch.defaultParameters,
      enabled: true,
      intensity: 1.0,
    },
  },
];

export function NodeLibrary() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { addNode } = useFlowStore();

  const categories = Array.from(
    new Set(nodeTemplates.map(template => template.category))
  );

  const filteredTemplates = nodeTemplates.filter(template => {
    const matchesSearch = template.label
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === null || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const onDragStart = (event: React.DragEvent, template: NodeTemplate) => {
    console.log("🚀 Drag started for template:", template);

    const templateData = JSON.stringify(template);
    console.log("📦 Template data to transfer:", templateData);

    event.dataTransfer.setData("application/reactflow", templateData);
    event.dataTransfer.effectAllowed = "move";

    console.log("✅ Drag data set, effectAllowed set to 'move'");
    console.log("🔍 DataTransfer types:", event.dataTransfer.types);
    console.log(
      "🔍 DataTransfer effectAllowed:",
      event.dataTransfer.effectAllowed
    );
  };

  const onDoubleClick = (template: NodeTemplate) => {
    console.log("🖱️ Double-click on template:", template);

    const newNode: Node = {
      id: `${template.type}_${Date.now()}`,
      type: template.type,
      position: { x: 100, y: 100 },
      data: {
        label: template.label,
        type: template.type,
        parameters: template.defaultData,
      },
    };

    console.log("🆕 New node from double-click:", newNode);
    addNode(newNode);
    console.log("✅ Node added via double-click");
  };

  return (
    <div className="w-64 h-full bg-gray-50 border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800">Node Library</h2>
        <p className="text-sm text-gray-600">Drag nodes to canvas</p>
      </div>

      {/* Search */}
      <div className="p-4 border-b border-gray-200">
        <input
          type="text"
          placeholder="Search nodes..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Categories */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory(null)}
            className={cn(
              "px-3 py-1 text-xs rounded-full border",
              selectedCategory === null
                ? "bg-blue-500 text-white border-blue-500"
                : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
            )}
          >
            All
          </button>
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "px-3 py-1 text-xs rounded-full border",
                selectedCategory === category
                  ? "bg-blue-500 text-white border-blue-500"
                  : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
              )}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Node Templates */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-2">
          {filteredTemplates.map(template => (
            <div
              key={template.id}
              draggable
              onDragStart={e => onDragStart(e, template)}
              onDoubleClick={() => onDoubleClick(template)}
              className="p-3 bg-white border border-gray-200 rounded-lg cursor-move hover:border-blue-300 hover:shadow-sm transition-colors"
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{template.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900">
                    {template.label}
                  </div>
                  <div className="text-xs text-gray-500">
                    {template.description}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
