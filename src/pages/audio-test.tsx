"use client";

import React, { useState, useEffect } from "react";
import { AudioEngine } from "../lib/audio/AudioEngine";
import { AudioVisualizer } from "../lib/audio/AudioVisualizer";
import { AudioParameter } from "../lib/audio/BaseAudioProcessor";

export default function AudioTestPage() {
  const [audioEngine, setAudioEngine] = useState<AudioEngine | null>(null);
  const [visualizer, setVisualizer] = useState<AudioVisualizer | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isContextSuspended, setIsContextSuspended] = useState(false);
  const [latency, setLatency] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [nodes, setNodes] = useState<Map<string, any>>(new Map());
  const [connections, setConnections] = useState<Map<string, any>>(new Map());

  // Initialize audio engine
  useEffect(() => {
    const initializeAudio = async () => {
      try {
        const engine = AudioEngine.getInstance();
        await engine.initialize();
        setAudioEngine(engine);
        setIsInitialized(true);
        setError(null);

        // Update latency
        setLatency(engine.getLatency());

        // Check if context is suspended
        setIsContextSuspended(engine.isContextSuspended());

        console.log("Audio engine initialized successfully");
      } catch (err) {
        console.error("Failed to initialize audio engine:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      }
    };

    initializeAudio();
  }, []);

  // Initialize visualizer
  useEffect(() => {
    if (!isInitialized) return;

    const initializeVisualizer = async () => {
      try {
        const canvas = document.getElementById(
          "visualizer-canvas"
        ) as HTMLCanvasElement;
        if (!canvas) return;

        const viz = AudioVisualizer.getInstance();
        await viz.initialize({
          canvas,
          width: 400,
          height: 200,
          type: "both",
          updateRate: 60,
        });

        setVisualizer(viz);
        console.log("Audio visualizer initialized successfully");
      } catch (err) {
        console.error("Failed to initialize audio visualizer:", err);
      }
    };

    initializeVisualizer();
  }, [isInitialized]);

  // Create oscillator node
  const createOscillator = async () => {
    if (!audioEngine) return;

    try {
      const nodeId = `oscillator_${Date.now()}`;
      const parameters = new Map<string, AudioParameter>();

      parameters.set("frequency", {
        value: 440,
        min: 20,
        max: 20000,
        step: 1,
        unit: "Hz",
      });
      parameters.set("waveform", {
        value: 0,
        min: 0,
        max: 3,
        step: 1,
        unit: "",
      }); // 0=sine, 1=square, 2=sawtooth, 3=triangle
      parameters.set("detune", {
        value: 0,
        min: -1200,
        max: 1200,
        step: 1,
        unit: "¢",
      });
      parameters.set("amplitude", {
        value: 0.5,
        min: 0,
        max: 1,
        step: 0.01,
        unit: "",
      });

      await audioEngine.createAudioNode({
        id: nodeId,
        type: "oscillator",
        parameters,
        position: { x: 0, y: 0 },
      });

      setNodes(
        prev => new Map(prev.set(nodeId, { type: "oscillator", parameters }))
      );
      console.log(`Created oscillator: ${nodeId}`);
    } catch (err) {
      console.error("Failed to create oscillator:", err);
    }
  };

  // Create gain node
  const createGain = async () => {
    if (!audioEngine) return;

    try {
      const nodeId = `gain_${Date.now()}`;
      const parameters = new Map<string, AudioParameter>();

      parameters.set("gain", {
        value: 1.0,
        min: 0,
        max: 2,
        step: 0.01,
        unit: "",
      });
      parameters.set("mute", { value: 0, min: 0, max: 1, step: 1, unit: "" });

      await audioEngine.createAudioNode({
        id: nodeId,
        type: "gain",
        parameters,
        position: { x: 0, y: 0 },
      });

      setNodes(prev => new Map(prev.set(nodeId, { type: "gain", parameters })));
      console.log(`Created gain: ${nodeId}`);
    } catch (err) {
      console.error("Failed to create gain:", err);
    }
  };

  // Create filter node
  const createFilter = async () => {
    if (!audioEngine) return;

    try {
      const nodeId = `filter_${Date.now()}`;
      const parameters = new Map<string, AudioParameter>();

      parameters.set("frequency", {
        value: 1000,
        min: 20,
        max: 20000,
        step: 1,
        unit: "Hz",
      });
      parameters.set("q", {
        value: 1.0,
        min: 0.1,
        max: 30,
        step: 0.01,
        unit: "",
      });
      parameters.set("type", { value: 0, min: 0, max: 3, step: 1, unit: "" }); // 0=lowpass, 1=highpass, 2=bandpass, 3=notch

      await audioEngine.createAudioNode({
        id: nodeId,
        type: "filter",
        parameters,
        position: { x: 0, y: 0 },
      });

      setNodes(
        prev => new Map(prev.set(nodeId, { type: "filter", parameters }))
      );
      console.log(`Created filter: ${nodeId}`);
    } catch (err) {
      console.error("Failed to create filter:", err);
    }
  };

  // Create output node
  const createOutput = async () => {
    if (!audioEngine) return;

    try {
      const nodeId = `output_${Date.now()}`;
      const parameters = new Map<string, AudioParameter>();

      await audioEngine.createAudioNode({
        id: nodeId,
        type: "output",
        parameters,
        position: { x: 0, y: 0 },
      });

      setNodes(
        prev => new Map(prev.set(nodeId, { type: "output", parameters }))
      );
      console.log(`Created output: ${nodeId}`);
    } catch (err) {
      console.error("Failed to create output:", err);
    }
  };

  // Connect nodes
  const connectNodes = async (sourceId: string, targetId: string) => {
    if (!audioEngine) return;

    try {
      const connectionId = await audioEngine.connectAudioNodes(
        sourceId,
        targetId
      );
      setConnections(
        prev => new Map(prev.set(connectionId, { sourceId, targetId }))
      );
      console.log(`Connected: ${sourceId} -> ${targetId}`);
    } catch (err) {
      console.error("Failed to connect nodes:", err);
    }
  };

  // Update node parameter
  const updateParameter = (
    nodeId: string,
    parameter: string,
    value: number
  ) => {
    if (!audioEngine) return;

    try {
      audioEngine.setNodeParameter(nodeId, parameter, value);

      // Update local state
      setNodes(prev => {
        const newNodes = new Map(prev);
        const node = newNodes.get(nodeId);
        if (node) {
          const param = node.parameters.get(parameter);
          if (param) {
            param.value = value;
          }
        }
        return newNodes;
      });
    } catch (err) {
      console.error("Failed to update parameter:", err);
    }
  };

  // Resume audio context
  const resumeContext = async () => {
    if (!audioEngine) return;

    try {
      await audioEngine.resumeContext();
      setIsContextSuspended(false);
      console.log("Audio context resumed");
    } catch (err) {
      console.error("Failed to resume audio context:", err);
    }
  };

  // Start visualization
  const startVisualization = () => {
    if (visualizer) {
      visualizer.startVisualization();
    }
  };

  // Stop visualization
  const stopVisualization = () => {
    if (visualizer) {
      visualizer.stopVisualization();
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Audio Engine Test
        </h1>

        {/* Status */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Status</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-gray-600">
                Initialized: {isInitialized ? "Yes" : "No"}
              </div>
              <div className="text-sm text-gray-600">
                Context Suspended: {isContextSuspended ? "Yes" : "No"}
              </div>
              <div className="text-sm text-gray-600">
                Latency: {latency.toFixed(2)}ms
              </div>
            </div>
            <div>
              {error && (
                <div className="text-sm text-red-600">Error: {error}</div>
              )}
              {isContextSuspended && (
                <button
                  onClick={resumeContext}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Resume Context
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Controls</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-lg font-medium mb-2">Create Nodes</h3>
              <div className="space-y-2">
                <button
                  onClick={createOscillator}
                  className="w-full px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
                >
                  Create Oscillator
                </button>
                <button
                  onClick={createGain}
                  className="w-full px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                >
                  Create Gain
                </button>
                <button
                  onClick={createFilter}
                  className="w-full px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
                >
                  Create Filter
                </button>
                <button
                  onClick={createOutput}
                  className="w-full px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                >
                  Create Output
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-2">Visualization</h3>
              <div className="space-y-2">
                <button
                  onClick={startVisualization}
                  className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Start Visualization
                </button>
                <button
                  onClick={stopVisualization}
                  className="w-full px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  Stop Visualization
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Visualization */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Audio Visualization</h2>
          <canvas
            id="visualizer-canvas"
            className="border border-gray-300 rounded"
            width={400}
            height={200}
          />
        </div>

        {/* Nodes */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Nodes ({nodes.size})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from(nodes.entries()).map(([nodeId, node]) => (
              <div key={nodeId} className="border border-gray-300 rounded p-4">
                <h3 className="font-medium text-lg mb-2">
                  {node.type} ({nodeId})
                </h3>
                <div className="space-y-2">
                  {Array.from(node.parameters.entries()).map(
                    ([paramName, param]) => (
                      <div key={paramName}>
                        <label className="block text-sm font-medium text-gray-700">
                          {paramName}: {param.value}
                          {param.unit}
                        </label>
                        <input
                          type="range"
                          min={param.min}
                          max={param.max}
                          step={param.step}
                          value={param.value}
                          onChange={e =>
                            updateParameter(
                              nodeId,
                              paramName,
                              parseFloat(e.target.value)
                            )
                          }
                          className="w-full"
                        />
                      </div>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Connections */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">
            Connections ({connections.size})
          </h2>
          <div className="space-y-2">
            {Array.from(connections.entries()).map(
              ([connectionId, connection]) => (
                <div key={connectionId} className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">
                    {connection.sourceId} → {connection.targetId}
                  </span>
                  <button
                    onClick={() => {
                      if (audioEngine) {
                        audioEngine.disconnectAudioNodes(connectionId);
                        setConnections(prev => {
                          const newConnections = new Map(prev);
                          newConnections.delete(connectionId);
                          return newConnections;
                        });
                      }
                    }}
                    className="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
                  >
                    Disconnect
                  </button>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
