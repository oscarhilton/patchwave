"use client";

import { useEffect, useState } from "react";
import { useAudioEngine } from "../hooks/useAudioEngine";

export default function AudioConnectionTestPage() {
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const {
    isInitialized,
    isContextSuspended,
    error,
    createAudioNode,
    connectAudioNodes,
    resumeContext,
  } = useAudioEngine({
    autoInitialize: true,
  });

  const addResult = (message: string) => {
    setTestResults(prev => [
      ...prev,
      `${new Date().toLocaleTimeString()}: ${message}`,
    ]);
  };

  const runAudioTest = async () => {
    if (isRunning) return;

    setIsRunning(true);
    setTestResults([]);

    try {
      addResult("Starting audio connection test...");

      if (!isInitialized) {
        addResult("❌ Audio engine not initialized");
        return;
      }

      if (isContextSuspended) {
        addResult("⚠️ Audio context suspended, attempting to resume...");
        await resumeContext();
      }

      addResult("✅ Audio engine initialized");

      // Create oscillator node
      addResult("Creating oscillator node...");
      const oscillatorNode = {
        id: "test-oscillator",
        type: "oscillator" as const,
        parameters: new Map([
          [
            "frequency",
            { value: 440, min: 20, max: 20000, step: 1, unit: "Hz" },
          ],
          ["amplitude", { value: 0.5, min: 0, max: 1, step: 0.01, unit: "" }],
        ]),
        position: { x: 0, y: 0 },
      };

      await createAudioNode(oscillatorNode);
      addResult("✅ Oscillator node created");

      // Create output node
      addResult("Creating output node...");
      const outputNode = {
        id: "test-output",
        type: "output" as const,
        parameters: new Map([
          ["volume", { value: 0.8, min: 0, max: 1, step: 0.01, unit: "" }],
        ]),
        position: { x: 0, y: 0 },
      };

      await createAudioNode(outputNode);
      addResult("✅ Output node created");

      // Connect oscillator to output
      addResult("Connecting oscillator to output...");
      await connectAudioNodes("test-oscillator", "test-output");
      addResult("✅ Connection created");

      addResult("🎵 Audio should now be playing! Check your speakers.");
      addResult("Test completed successfully!");
    } catch (error) {
      addResult(
        `❌ Test failed: ${error instanceof Error ? error.message : String(error)}`
      );
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Audio Connection Test</h1>

        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Status</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-800 p-4 rounded">
              <div className="text-sm text-gray-400">Audio Engine</div>
              <div
                className={`text-lg font-semibold ${isInitialized ? "text-green-400" : "text-red-400"}`}
              >
                {isInitialized ? "Initialized" : "Not Initialized"}
              </div>
            </div>
            <div className="bg-gray-800 p-4 rounded">
              <div className="text-sm text-gray-400">Context State</div>
              <div
                className={`text-lg font-semibold ${isContextSuspended ? "text-yellow-400" : "text-green-400"}`}
              >
                {isContextSuspended ? "Suspended" : "Running"}
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-8 bg-red-900 border border-red-700 rounded p-4">
            <h3 className="text-red-400 font-semibold mb-2">Error</h3>
            <p className="text-red-300">{error}</p>
          </div>
        )}

        <div className="mb-8">
          <button
            onClick={runAudioTest}
            disabled={isRunning || !isInitialized}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-6 py-3 rounded font-semibold"
          >
            {isRunning ? "Running Test..." : "Run Audio Test"}
          </button>
        </div>

        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Test Results</h2>
          <div className="bg-gray-800 rounded p-4 h-96 overflow-y-auto">
            {testResults.length === 0 ? (
              <p className="text-gray-400">
                No test results yet. Click "Run Audio Test" to start.
              </p>
            ) : (
              <div className="space-y-1">
                {testResults.map((result, index) => (
                  <div key={index} className="text-sm font-mono">
                    {result}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="text-sm text-gray-400">
          <p>This test will:</p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>Create an oscillator node (440Hz sine wave)</li>
            <li>Create an output node</li>
            <li>Connect the oscillator to the output</li>
            <li>Play audio through your speakers</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
