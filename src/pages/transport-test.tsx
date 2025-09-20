"use client";

import React, { useState, useEffect } from "react";
import { TransportControls } from "../components/TransportControls";
import { useTransport } from "../hooks/useTransport";

export default function TransportTestPage() {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const {
    state,
    isInitialized,
    error,
    play,
    pause,
    stop,
    record,
    setBPM,
    getBPM,
    setTimeSignature,
    getTimeSignature,
    setLoopPoints,
    toggleLoop,
    toggleMetronome,
    getCurrentTimeFormatted,
    getCurrentBeat,
    getCurrentBar,
  } = useTransport({
    autoInitialize: true,
    onTransportChange: state => {
      console.log("Transport state changed:", state);
    },
  });

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Space" && !event.repeat) {
        event.preventDefault();
        if (state.isPlaying) {
          pause();
        } else {
          play();
        }
      } else if (event.code === "KeyS" && event.ctrlKey) {
        event.preventDefault();
        stop();
      } else if (event.code === "KeyR" && event.ctrlKey) {
        event.preventDefault();
        if (state.isRecording) {
          record(); // This will stop recording
        } else {
          record(); // This will start recording
        }
      } else if (event.code === "KeyL" && event.ctrlKey) {
        event.preventDefault();
        toggleLoop();
      } else if (event.code === "KeyM" && event.ctrlKey) {
        event.preventDefault();
        toggleMetronome();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    state.isPlaying,
    state.isRecording,
    play,
    pause,
    stop,
    record,
    toggleLoop,
    toggleMetronome,
  ]);

  const handleBPMChange = (newBPM: number) => {
    setBPM(newBPM);
  };

  const handleTimeSignatureChange = (
    numerator: number,
    denominator: number
  ) => {
    setTimeSignature(numerator, denominator);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Transport Controls Test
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
              <span className="font-medium">Playing:</span>
              <span
                className={`ml-2 ${state.isPlaying ? "text-green-600" : "text-gray-600"}`}
              >
                {state.isPlaying ? "Yes" : "No"}
              </span>
            </div>
            <div>
              <span className="font-medium">Recording:</span>
              <span
                className={`ml-2 ${state.isRecording ? "text-red-600" : "text-gray-600"}`}
              >
                {state.isRecording ? "Yes" : "No"}
              </span>
            </div>
            <div>
              <span className="font-medium">BPM:</span>
              <span className="ml-2 text-blue-600">{state.bpm}</span>
            </div>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
              <p className="text-red-800 text-sm">
                <strong>Error:</strong> {error}
              </p>
            </div>
          )}
        </div>

        {/* Transport Controls */}
        <div className="mb-6">
          <TransportControls
            className="mb-4"
            showAdvanced={showAdvanced}
            onTransportChange={state => {
              console.log("Transport changed:", state);
            }}
          />

          {/* Advanced Controls Toggle */}
          <div className="text-center">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
            >
              {showAdvanced ? "Hide" : "Show"} Advanced Controls
            </button>
          </div>
        </div>

        {/* Manual Controls for Testing */}
        <div className="mb-6 p-4 bg-white rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Manual Controls</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={play}
              disabled={!isInitialized}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              Play
            </button>
            <button
              onClick={pause}
              disabled={!isInitialized}
              className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 disabled:opacity-50 transition-colors"
            >
              Pause
            </button>
            <button
              onClick={stop}
              disabled={!isInitialized}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 transition-colors"
            >
              Stop
            </button>
            <button
              onClick={record}
              disabled={!isInitialized}
              className={`px-4 py-2 rounded-md disabled:opacity-50 transition-colors ${
                state.isRecording
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-gray-600 text-white hover:bg-gray-700"
              }`}
            >
              {state.isRecording ? "Stop Recording" : "Record"}
            </button>
          </div>
        </div>

        {/* BPM and Time Signature Controls */}
        <div className="mb-6 p-4 bg-white rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Tempo & Time Signature</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                BPM: {state.bpm}
              </label>
              <input
                type="range"
                min="60"
                max="200"
                value={state.bpm}
                onChange={e => handleBPMChange(parseInt(e.target.value))}
                disabled={!isInitialized}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>60</span>
                <span>200</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Time Signature: {state.timeSignature[0]}/
                {state.timeSignature[1]}
              </label>
              <div className="flex items-center space-x-2">
                <select
                  value={state.timeSignature[0]}
                  onChange={e =>
                    handleTimeSignatureChange(
                      parseInt(e.target.value),
                      state.timeSignature[1]
                    )
                  }
                  disabled={!isInitialized}
                  className="px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                  <option value={4}>4</option>
                  <option value={5}>5</option>
                  <option value={6}>6</option>
                  <option value={7}>7</option>
                  <option value={8}>8</option>
                </select>
                <span className="text-gray-500">/</span>
                <select
                  value={state.timeSignature[1]}
                  onChange={e =>
                    handleTimeSignatureChange(
                      state.timeSignature[0],
                      parseInt(e.target.value)
                    )
                  }
                  disabled={!isInitialized}
                  className="px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value={2}>2</option>
                  <option value={4}>4</option>
                  <option value={8}>8</option>
                  <option value={16}>16</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Loop Controls */}
        <div className="mb-6 p-4 bg-white rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Loop Controls</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <button
                onClick={toggleLoop}
                disabled={!isInitialized}
                className={`px-4 py-2 rounded-md disabled:opacity-50 transition-colors ${
                  state.isLooping
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-gray-300 text-gray-700 hover:bg-gray-400"
                }`}
              >
                {state.isLooping ? "Disable Loop" : "Enable Loop"}
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loop Points: {state.loopStart.toFixed(1)}s -{" "}
                {state.loopEnd.toFixed(1)}s
              </label>
              <div className="space-y-2">
                <div>
                  <label className="block text-xs text-gray-600">
                    Start (s)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={state.loopStart}
                    onChange={e =>
                      setLoopPoints(parseFloat(e.target.value), state.loopEnd)
                    }
                    disabled={!isInitialized}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600">End (s)</label>
                  <input
                    type="number"
                    min={state.loopStart + 0.1}
                    step="0.1"
                    value={state.loopEnd}
                    onChange={e =>
                      setLoopPoints(state.loopStart, parseFloat(e.target.value))
                    }
                    disabled={!isInitialized}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Metronome Controls */}
        <div className="mb-6 p-4 bg-white rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Metronome Controls</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <button
                onClick={toggleMetronome}
                disabled={!isInitialized}
                className={`px-4 py-2 rounded-md disabled:opacity-50 transition-colors ${
                  state.metronomeEnabled
                    ? "bg-purple-600 text-white hover:bg-purple-700"
                    : "bg-gray-300 text-gray-700 hover:bg-gray-400"
                }`}
              >
                {state.metronomeEnabled
                  ? "Disable Metronome"
                  : "Enable Metronome"}
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Metronome Volume: {Math.round(state.metronomeVolume * 100)}%
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={state.metronomeVolume}
                onChange={e => {
                  // This would need to be implemented in the transport manager
                  console.log("Metronome volume:", e.target.value);
                }}
                disabled={!isInitialized}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Time Display */}
        <div className="mb-6 p-4 bg-white rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Time Display</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-mono font-bold text-gray-800">
                {getCurrentTimeFormatted()}
              </div>
              <div className="text-sm text-gray-600">Current Time</div>
            </div>
            <div>
              <div className="text-2xl font-mono font-bold text-blue-600">
                {Math.floor(getCurrentBeat()) + 1}
              </div>
              <div className="text-sm text-gray-600">Current Beat</div>
            </div>
            <div>
              <div className="text-2xl font-mono font-bold text-green-600">
                {getCurrentBar() + 1}
              </div>
              <div className="text-sm text-gray-600">Current Bar</div>
            </div>
          </div>
        </div>

        {/* Keyboard Shortcuts */}
        <div className="p-4 bg-blue-50 rounded-lg">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            Keyboard Shortcuts
          </h3>
          <ul className="text-blue-800 text-sm space-y-1">
            <li>
              • <kbd className="px-2 py-1 bg-blue-200 rounded">Space</kbd> -
              Play/Pause
            </li>
            <li>
              • <kbd className="px-2 py-1 bg-blue-200 rounded">Ctrl+S</kbd> -
              Stop
            </li>
            <li>
              • <kbd className="px-2 py-1 bg-blue-200 rounded">Ctrl+R</kbd> -
              Record
            </li>
            <li>
              • <kbd className="px-2 py-1 bg-blue-200 rounded">Ctrl+L</kbd> -
              Toggle Loop
            </li>
            <li>
              • <kbd className="px-2 py-1 bg-blue-200 rounded">Ctrl+M</kbd> -
              Toggle Metronome
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
