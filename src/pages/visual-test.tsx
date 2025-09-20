"use client";

import React, { useRef, useEffect, useState } from "react";
import { VisualEngineComponent } from "../components/VisualEngine";
import { useVisualEngine } from "../hooks/useVisualEngine";

export default function VisualTestPage() {
  const [audioData, setAudioData] = useState<Float32Array | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const {
    isInitialized,
    isRendering,
    error,
    performanceStats,
    addVisualNode,
    removeVisualNode,
    updateAudioData,
  } = useVisualEngine({
    width: 800,
    height: 600,
    enableWebGL2: true,
    enableAntialiasing: true,
    enableShadows: true,
    targetFPS: 60,
    autoInitialize: true,
  });

  // Generate mock audio data for testing
  useEffect(() => {
    if (!isPlaying) return;

    const generateAudioData = () => {
      const data = new Float32Array(64);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 255;
      }
      setAudioData(data);
      updateAudioData(data);

      if (isPlaying) {
        requestAnimationFrame(generateAudioData);
      }
    };

    const interval = setInterval(generateAudioData, 1000 / 60); // 60fps
    return () => clearInterval(interval);
  }, [isPlaying, updateAudioData]);

  const addTestNode = (effectType: string) => {
    const nodeConfig = {
      id: `${effectType}-${Date.now()}`,
      type: "visual" as const,
      parameters: new Map([
        [
          "frequency",
          {
            name: "frequency",
            value: 1.0,
            min: 0.1,
            max: 5.0,
            defaultValue: 1.0,
          },
        ],
        [
          "amplitude",
          {
            name: "amplitude",
            value: 1.0,
            min: 0.1,
            max: 3.0,
            defaultValue: 1.0,
          },
        ],
        [
          "speed",
          { name: "speed", value: 1.0, min: 0.1, max: 3.0, defaultValue: 1.0 },
        ],
      ]),
      position: { x: Math.random() * 10 - 5, y: Math.random() * 10 - 5 },
    };

    addVisualNode(nodeConfig);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Three.js Visual Engine Test
        </h1>

        {/* Status */}
        <div className="mb-6 p-4 bg-white rounded-lg shadow">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="font-medium">Status:</span>
              <span
                className={`ml-2 ${isInitialized ? "text-green-600" : "text-red-600"}`}
              >
                {isInitialized ? "Initialized" : "Not initialized"}
              </span>
            </div>
            <div>
              <span className="font-medium">Rendering:</span>
              <span
                className={`ml-2 ${isRendering ? "text-green-600" : "text-red-600"}`}
              >
                {isRendering ? "Active" : "Inactive"}
              </span>
            </div>
            <div>
              <span className="font-medium">FPS:</span>
              <span className="ml-2 text-blue-600">
                {performanceStats.fps.toFixed(1)}
              </span>
            </div>
            <div>
              <span className="font-medium">Triangles:</span>
              <span className="ml-2 text-blue-600">
                {performanceStats.triangles.toLocaleString()}
              </span>
            </div>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
              <p className="text-red-800 text-sm">
                <strong>Error:</strong> {error.message}
              </p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="mb-6 p-4 bg-white rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Controls</h2>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                isPlaying
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-green-600 text-white hover:bg-green-700"
              }`}
            >
              {isPlaying ? "Stop Audio" : "Start Audio"}
            </button>

            <button
              onClick={() => addTestNode("particles")}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Add Particles
            </button>

            <button
              onClick={() => addTestNode("waves")}
              className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
            >
              Add Waves
            </button>

            <button
              onClick={() => addTestNode("kaleidoscope")}
              className="px-4 py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 transition-colors"
            >
              Add Kaleidoscope
            </button>
          </div>
        </div>

        {/* Visual Engine */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <VisualEngineComponent
            width={800}
            height={600}
            enableWebGL2={true}
            enableAntialiasing={true}
            enableShadows={true}
            targetFPS={60}
            audioData={audioData || undefined}
            onPerformanceUpdate={stats => {
              console.log("Performance update:", stats);
            }}
            onError={error => {
              console.error("Visual engine error:", error);
            }}
          />
        </div>

        {/* Performance Stats */}
        <div className="mt-6 p-4 bg-white rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Performance Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="font-medium">Frame Time:</span>
              <span className="ml-2">
                {performanceStats.frameTime.toFixed(2)}ms
              </span>
            </div>
            <div>
              <span className="font-medium">Render Calls:</span>
              <span className="ml-2">{performanceStats.renderCalls}</span>
            </div>
            <div>
              <span className="font-medium">Geometries:</span>
              <span className="ml-2">{performanceStats.geometries}</span>
            </div>
            <div>
              <span className="font-medium">Textures:</span>
              <span className="ml-2">{performanceStats.textures}</span>
            </div>
            <div>
              <span className="font-medium">Audio Data:</span>
              <span className="ml-2">
                {audioData ? `${audioData.length} samples` : "None"}
              </span>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            Instructions
          </h3>
          <ul className="text-blue-800 text-sm space-y-1">
            <li>• Click "Start Audio" to generate mock audio data</li>
            <li>• Click the effect buttons to add visual nodes to the scene</li>
            <li>• The visual engine runs at 60fps with WebGL2 acceleration</li>
            <li>• Performance stats are displayed in real-time</li>
            <li>• Visual effects react to the generated audio data</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
