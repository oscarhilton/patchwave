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
} from "reactflow";
import {
  OscillatorNode,
  OscillatorNodeData,
} from "../../components/nodes/OscillatorNode";
import { LFONode, LFONodeData } from "../../components/nodes/LFONode";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Plus, Play, Pause, Square, Zap, Volume2 } from "lucide-react";
import "reactflow/dist/style.css";

// Custom node types
const nodeTypes = {
  oscillator: OscillatorNode,
  lfo: LFONode,
};

// Initial nodes
const initialNodes: Node[] = [
  {
    id: "osc1",
    type: "oscillator",
    position: { x: 100, y: 100 },
    data: {
      id: "osc1",
      label: "Main Oscillator",
      type: "oscillator",
      parameters: {
        frequency: 440,
        waveform: "sine",
        detune: 0,
        amplitude: 0.5,
        enabled: true,
      },
    } as OscillatorNodeData,
  },
  {
    id: "lfo1",
    type: "lfo",
    position: { x: 100, y: 300 },
    data: {
      id: "lfo1",
      label: "Frequency LFO",
      type: "lfo",
      parameters: {
        frequency: 2,
        waveform: "sine",
        amplitude: 0.3,
        offset: 0.5,
        enabled: true,
      },
    } as LFONodeData,
  },
  {
    id: "lfo2",
    type: "lfo",
    position: { x: 100, y: 500 },
    data: {
      id: "lfo2",
      label: "Amplitude LFO",
      type: "lfo",
      parameters: {
        frequency: 0.5,
        waveform: "triangle",
        amplitude: 0.2,
        offset: 0.8,
        enabled: true,
      },
    } as LFONodeData,
  },
];

const initialEdges: Edge[] = [];

export default function ModulationDemo() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [isPlaying, setIsPlaying] = useState(false);

  const onConnect = useCallback(
    (params: Connection) => setEdges(eds => addEdge(params, eds)),
    [setEdges]
  );

  const addOscillator = useCallback(() => {
    const newId = `osc${nodes.filter(n => n.type === "oscillator").length + 1}`;
    const newNode: Node<OscillatorNodeData> = {
      id: newId,
      type: "oscillator",
      position: {
        x: Math.random() * 400 + 300,
        y: Math.random() * 200 + 100,
      },
      data: {
        id: newId,
        label: `Oscillator ${nodes.filter(n => n.type === "oscillator").length + 1}`,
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
  }, [nodes, setNodes]);

  const addLFO = useCallback(() => {
    const newId = `lfo${nodes.filter(n => n.type === "lfo").length + 1}`;
    const newNode: Node<LFONodeData> = {
      id: newId,
      type: "lfo",
      position: {
        x: Math.random() * 400 + 300,
        y: Math.random() * 200 + 300,
      },
      data: {
        id: newId,
        label: `LFO ${nodes.filter(n => n.type === "lfo").length + 1}`,
        type: "lfo",
        parameters: {
          frequency: Math.random() * 10 + 0.1,
          waveform: ["sine", "square", "sawtooth", "triangle"][
            Math.floor(Math.random() * 4)
          ] as any,
          amplitude: Math.random() * 0.5 + 0.1,
          offset: Math.random() * 0.5 + 0.25,
          enabled: true,
        },
      },
    };
    setNodes(nds => [...nds, newNode]);
  }, [nodes, setNodes]);

  const togglePlayAll = useCallback(() => {
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const stopAll = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const oscillatorCount = nodes.filter(n => n.type === "oscillator").length;
  const lfoCount = nodes.filter(n => n.type === "lfo").length;

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Modulation Demo
            </h1>
            <p className="text-gray-600">
              LFOs modulating oscillator parameters in real-time
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <Badge variant="secondary">{oscillatorCount} Oscillators</Badge>
            <Badge variant="outline">{lfoCount} LFOs</Badge>

            <Button onClick={addOscillator} variant="outline">
              <Volume2 className="h-4 w-4 mr-2" />
              Add Oscillator
            </Button>

            <Button onClick={addLFO} variant="outline">
              <Zap className="h-4 w-4 mr-2" />
              Add LFO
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
              <Card className="w-72">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Modulation Controls</CardTitle>
                  <CardDescription className="text-xs">
                    Connect LFO outputs to oscillator parameter inputs
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      onClick={addOscillator}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      <Volume2 className="h-3 w-3 mr-2" />
                      Add Osc
                    </Button>
                    <Button
                      onClick={addLFO}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      <Zap className="h-3 w-3 mr-2" />
                      Add LFO
                    </Button>
                  </div>

                  <div className="text-xs text-gray-600 space-y-2">
                    <div className="font-medium">Modulation Tips:</div>
                    <div>• Connect LFO to oscillator frequency for vibrato</div>
                    <div>• Connect LFO to oscillator amplitude for tremolo</div>
                    <div>
                      • Use slow LFO rates (0.1-2 Hz) for musical effects
                    </div>
                    <div>
                      • Adjust LFO amplitude to control modulation depth
                    </div>
                    <div>• Use DC offset to center modulation range</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </ReactFlow>
        </div>

        {/* Sidebar */}
        <div className="w-80 bg-white border-l border-gray-200 p-4 overflow-y-auto">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">LFO Features</CardTitle>
                <CardDescription>
                  Low Frequency Oscillator for parameter modulation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-sm mb-2">
                      🌊 LFO Waveforms
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 bg-blue-50 rounded">
                        <div className="font-medium">Sine</div>
                        <div className="text-gray-600">Smooth modulation</div>
                      </div>
                      <div className="p-2 bg-red-50 rounded">
                        <div className="font-medium">Square</div>
                        <div className="text-gray-600">On/off switching</div>
                      </div>
                      <div className="p-2 bg-yellow-50 rounded">
                        <div className="font-medium">Sawtooth</div>
                        <div className="text-gray-600">Linear ramp</div>
                      </div>
                      <div className="p-2 bg-green-50 rounded">
                        <div className="font-medium">Triangle</div>
                        <div className="text-gray-600">Linear up/down</div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm mb-2">
                      🎛️ LFO Controls
                    </h4>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span>Frequency:</span>
                        <span>0.01Hz - 50Hz</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Amplitude:</span>
                        <span>0% - 100%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>DC Offset:</span>
                        <span>0% - 100%</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm mb-2">
                      🎵 Musical Uses
                    </h4>
                    <div className="space-y-1 text-xs text-gray-600">
                      <div>• Vibrato: LFO → Frequency</div>
                      <div>• Tremolo: LFO → Amplitude</div>
                      <div>• Filter sweeps: LFO → Filter frequency</div>
                      <div>• Panning: LFO → Stereo position</div>
                      <div>• PWM: LFO → Pulse width</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Modulation Examples</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2 text-xs">
                  <div className="p-2 bg-blue-50 rounded">
                    <div className="font-medium">Vibrato Effect</div>
                    <div className="text-gray-600">
                      LFO (2-6 Hz sine) → Oscillator frequency
                    </div>
                  </div>

                  <div className="p-2 bg-green-50 rounded">
                    <div className="font-medium">Tremolo Effect</div>
                    <div className="text-gray-600">
                      LFO (4-8 Hz sine) → Oscillator amplitude
                    </div>
                  </div>

                  <div className="p-2 bg-yellow-50 rounded">
                    <div className="font-medium">Filter Sweep</div>
                    <div className="text-gray-600">
                      LFO (0.1-1 Hz ramp) → Filter frequency
                    </div>
                  </div>

                  <div className="p-2 bg-purple-50 rounded">
                    <div className="font-medium">PWM</div>
                    <div className="text-gray-600">
                      LFO (0.5-5 Hz triangle) → Square wave width
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
