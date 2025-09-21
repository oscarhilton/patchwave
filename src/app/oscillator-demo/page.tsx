"use client";

import React, { useState, useCallback } from "react";
import {
  ReactFlow,
  Node,
  Edge,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  EdgeChange,
  NodeChange,
} from "reactflow";
import {
  OscillatorNode,
  OscillatorNodeData,
} from "../../components/nodes/OscillatorNode";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Plus, Play, Pause, Square, Volume2 } from "lucide-react";
import "reactflow/dist/style.css";

// Custom node types
const nodeTypes = {
  oscillator: OscillatorNode,
};

// Initial nodes
const initialNodes: Node<OscillatorNodeData>[] = [
  {
    id: "osc1",
    type: "oscillator",
    position: { x: 100, y: 100 },
    data: {
      id: "osc1",
      label: "Oscillator 1",
      type: "oscillator",
      parameters: {
        frequency: 440,
        waveform: "sine",
        detune: 0,
        amplitude: 0.5,
        enabled: true,
      },
    },
  },
  {
    id: "osc2",
    type: "oscillator",
    position: { x: 100, y: 300 },
    data: {
      id: "osc2",
      label: "Oscillator 2",
      type: "oscillator",
      parameters: {
        frequency: 880,
        waveform: "square",
        detune: 100,
        amplitude: 0.3,
        enabled: true,
      },
    },
  },
];

const initialEdges: Edge[] = [];

export default function OscillatorDemo() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [isPlaying, setIsPlaying] = useState(false);

  const onConnect = useCallback(
    (params: Connection) => setEdges(eds => addEdge(params, eds)),
    [setEdges]
  );

  const addOscillator = useCallback(() => {
    const newId = `osc${nodes.length + 1}`;
    const newNode: Node<OscillatorNodeData> = {
      id: newId,
      type: "oscillator",
      position: {
        x: Math.random() * 400 + 100,
        y: Math.random() * 300 + 100,
      },
      data: {
        id: newId,
        label: `Oscillator ${nodes.length + 1}`,
        type: "oscillator",
        parameters: {
          frequency: Math.floor(Math.random() * 1000) + 100,
          waveform: ["sine", "square", "sawtooth", "triangle"][
            Math.floor(Math.random() * 4)
          ] as any,
          detune: Math.floor(Math.random() * 200) - 100,
          amplitude: Math.random() * 0.8 + 0.1,
          enabled: true,
        },
      },
    };
    setNodes(nds => [...nds, newNode]);
  }, [nodes.length, setNodes]);

  const togglePlayAll = useCallback(() => {
    setIsPlaying(!isPlaying);
    // Here you would control all oscillators
  }, [isPlaying]);

  const stopAll = useCallback(() => {
    setIsPlaying(false);
    // Here you would stop all oscillators
  }, []);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Oscillator Demo
            </h1>
            <p className="text-gray-600">
              Interactive oscillator nodes with real-time audio controls
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <Badge variant="secondary">{nodes.length} Oscillators</Badge>

            <Button onClick={addOscillator} variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Add Oscillator
            </Button>

            <Button
              onClick={togglePlayAll}
              variant={isPlaying ? "default" : "outline"}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 mr-2" />
              ) : (
                <Play className="h-4 w-4 mr-2" />
              )}
              {isPlaying ? "Pause All" : "Play All"}
            </Button>

            <Button onClick={stopAll} variant="outline">
              <Square className="h-4 w-4 mr-2" />
              Stop All
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Canvas */}
        <div className="flex-1">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            fitView
            className="bg-gray-50"
          >
            <div className="absolute top-4 left-4 z-10">
              <Card className="w-64">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Controls</CardTitle>
                  <CardDescription className="text-xs">
                    Click and drag oscillators to move them around
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button
                    onClick={addOscillator}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <Plus className="h-3 w-3 mr-2" />
                    Add Oscillator
                  </Button>

                  <div className="text-xs text-gray-600 space-y-1">
                    <div className="font-medium">Features:</div>
                    <div>• Real-time parameter control</div>
                    <div>• Waveform selection</div>
                    <div>• Frequency/detune sliders</div>
                    <div>• Amplitude control</div>
                    <div>• Play/pause/mute buttons</div>
                    <div>• Expandable interface</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </ReactFlow>
        </div>

        {/* Sidebar */}
        <div className="w-80 bg-white border-l border-gray-200 p-4 overflow-y-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Oscillator Features</CardTitle>
              <CardDescription>
                Interactive audio oscillator with professional controls
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <h4 className="font-medium text-sm mb-2">
                    🎵 Waveform Types
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 bg-blue-50 rounded">
                      <div className="font-medium">Sine</div>
                      <div className="text-gray-600">Pure tone</div>
                    </div>
                    <div className="p-2 bg-red-50 rounded">
                      <div className="font-medium">Square</div>
                      <div className="text-gray-600">Hollow sound</div>
                    </div>
                    <div className="p-2 bg-yellow-50 rounded">
                      <div className="font-medium">Sawtooth</div>
                      <div className="text-gray-600">Bright, buzzy</div>
                    </div>
                    <div className="p-2 bg-green-50 rounded">
                      <div className="font-medium">Triangle</div>
                      <div className="text-gray-600">Mellow tone</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-sm mb-2">🎛️ Controls</h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span>Frequency:</span>
                      <span>20Hz - 20kHz</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Detune:</span>
                      <span>±1200¢</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Amplitude:</span>
                      <span>0% - 100%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-sm mb-2">🎮 Interactions</h4>
                  <div className="space-y-1 text-xs text-gray-600">
                    <div>• Click ▶️ to play/pause</div>
                    <div>• Click 🔇 to mute/unmute</div>
                    <div>• Click ⬜ to expand/collapse</div>
                    <div>• Drag to move node</div>
                    <div>• Connect outputs to inputs</div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-sm mb-2">🔊 Audio Engine</h4>
                  <div className="space-y-1 text-xs text-gray-600">
                    <div>• WebAudio API integration</div>
                    <div>• AudioWorklet processors</div>
                    <div>• Real-time parameter updates</div>
                    <div>• Low latency processing</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
