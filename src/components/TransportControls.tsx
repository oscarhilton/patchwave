"use client";

import React, { useState, useEffect, useCallback } from "react";
import { cn } from "../lib/utils";
import {
  TransportManager,
  TransportState,
  TransportEvent,
} from "../lib/audio/TransportManager";
import { AudioContextManager } from "../lib/audio/AudioContextManager";

export interface TransportControlsProps {
  className?: string;
  showAdvanced?: boolean;
  onTransportChange?: (state: TransportState) => void;
}

export function TransportControls({
  className,
  showAdvanced = false,
  onTransportChange,
}: TransportControlsProps) {
  const [transportManager] = useState(() => TransportManager.getInstance());
  const [state, setState] = useState<TransportState>({
    isPlaying: false,
    isRecording: false,
    isLooping: false,
    bpm: 120,
    timeSignature: [4, 4],
    currentTime: 0,
    loopStart: 0,
    loopEnd: 8,
    metronomeEnabled: false,
    metronomeVolume: 0.5,
    metronomeSound: "click",
  });
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize transport manager
  useEffect(() => {
    const init = async () => {
      try {
        // Wait for AudioContext to be available
        const contextManager = AudioContextManager.getInstance();
        await contextManager.initialize();

        // Now initialize transport manager
        await transportManager.initialize();
        // Get the actual state after initialization
        setState(transportManager.getState());
        setIsInitialized(true);
      } catch (err) {
        console.error("Failed to initialize transport:", err);
        setError(
          err instanceof Error ? err.message : "Failed to initialize transport"
        );
      }
    };

    init();

    return () => {
      transportManager.dispose();
    };
  }, [transportManager]);

  // Listen to transport events
  useEffect(() => {
    const handleTransportEvent = (event: TransportEvent) => {
      setState(transportManager.getState());
      onTransportChange?.(transportManager.getState());
    };

    transportManager.addEventListener("play", handleTransportEvent);
    transportManager.addEventListener("pause", handleTransportEvent);
    transportManager.addEventListener("stop", handleTransportEvent);
    transportManager.addEventListener("record", handleTransportEvent);
    transportManager.addEventListener("loop", handleTransportEvent);
    transportManager.addEventListener("bpm-change", handleTransportEvent);
    transportManager.addEventListener(
      "time-signature-change",
      handleTransportEvent
    );
    transportManager.addEventListener(
      "loop-points-change",
      handleTransportEvent
    );
    transportManager.addEventListener("metronome-toggle", handleTransportEvent);

    return () => {
      transportManager.removeEventListener("play", handleTransportEvent);
      transportManager.removeEventListener("pause", handleTransportEvent);
      transportManager.removeEventListener("stop", handleTransportEvent);
      transportManager.removeEventListener("record", handleTransportEvent);
      transportManager.removeEventListener("loop", handleTransportEvent);
      transportManager.removeEventListener("bpm-change", handleTransportEvent);
      transportManager.removeEventListener(
        "time-signature-change",
        handleTransportEvent
      );
      transportManager.removeEventListener(
        "loop-points-change",
        handleTransportEvent
      );
      transportManager.removeEventListener(
        "metronome-toggle",
        handleTransportEvent
      );
    };
  }, [transportManager, onTransportChange]);

  // Update state periodically for time display
  useEffect(() => {
    if (!isInitialized || !state.isPlaying) return;

    const interval = setInterval(() => {
      setState(transportManager.getState());
    }, 100); // Update every 100ms for smooth time display

    return () => clearInterval(interval);
  }, [isInitialized, state.isPlaying, transportManager]);

  const handlePlay = useCallback(() => {
    if (!isInitialized) return;
    transportManager.play();
  }, [isInitialized, transportManager]);

  const handlePause = useCallback(() => {
    if (!isInitialized) return;
    transportManager.pause();
  }, [isInitialized, transportManager]);

  const handleStop = useCallback(() => {
    if (!isInitialized) return;
    transportManager.stop();
  }, [isInitialized, transportManager]);

  const handleRecord = useCallback(() => {
    if (!isInitialized) return;
    if (state.isRecording) {
      transportManager.stopRecording();
    } else {
      transportManager.record();
    }
  }, [isInitialized, state.isRecording, transportManager]);

  const handleLoopToggle = useCallback(() => {
    if (!isInitialized) return;
    transportManager.toggleLoop();
  }, [isInitialized, transportManager]);

  const handleMetronomeToggle = useCallback(() => {
    if (!isInitialized) return;
    transportManager.toggleMetronome();
  }, [isInitialized, transportManager]);

  const handleBPMChange = useCallback(
    (newBPM: number) => {
      if (!isInitialized) return;
      transportManager.setBPM(newBPM);
    },
    [isInitialized, transportManager]
  );

  const handleTimeSignatureChange = useCallback(
    (numerator: number, denominator: number) => {
      if (!isInitialized) return;
      transportManager.setTimeSignature(numerator, denominator);
    },
    [isInitialized, transportManager]
  );

  const handleLoopStartChange = useCallback(
    (start: number) => {
      if (!isInitialized) return;
      transportManager.setLoopPoints(start, state.loopEnd);
    },
    [isInitialized, state.loopEnd, transportManager]
  );

  const handleLoopEndChange = useCallback(
    (end: number) => {
      if (!isInitialized) return;
      transportManager.setLoopPoints(state.loopStart, end);
    },
    [isInitialized, state.loopStart, transportManager]
  );

  if (error) {
    return (
      <div
        className={cn(
          "p-4 bg-red-50 border border-red-200 rounded-lg",
          className
        )}
      >
        <div className="text-red-800 text-sm">
          <strong>Transport Error:</strong> {error}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "bg-white border border-gray-200 rounded-lg p-4",
        className
      )}
    >
      {/* Main Transport Controls */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          {/* Play/Pause Button */}
          <button
            onClick={state.isPlaying ? handlePause : handlePlay}
            disabled={!isInitialized}
            className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center transition-colors",
              state.isPlaying
                ? "bg-yellow-500 hover:bg-yellow-600 text-white"
                : "bg-green-500 hover:bg-green-600 text-white",
              !isInitialized && "opacity-50 cursor-not-allowed"
            )}
          >
            {state.isPlaying ? (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6 ml-1"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </button>

          {/* Stop Button */}
          <button
            onClick={handleStop}
            disabled={!isInitialized}
            className={cn(
              "w-10 h-10 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition-colors",
              !isInitialized && "opacity-50 cursor-not-allowed"
            )}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          {/* Record Button */}
          <button
            onClick={handleRecord}
            disabled={!isInitialized}
            className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center transition-colors",
              state.isRecording
                ? "bg-red-500 hover:bg-red-600 text-white"
                : "bg-gray-300 hover:bg-gray-400 text-gray-700",
              !isInitialized && "opacity-50 cursor-not-allowed"
            )}
          >
            <div
              className={cn(
                "w-4 h-4 rounded-full",
                state.isRecording ? "bg-white" : "bg-red-500"
              )}
            />
          </button>
        </div>

        {/* Time Display */}
        <div className="text-right">
          <div className="text-2xl font-mono font-bold text-gray-800">
            {transportManager.getCurrentTimeFormatted()}
          </div>
          <div className="text-sm text-gray-500">
            Bar {transportManager.getCurrentBar() + 1}, Beat{" "}
            {Math.floor(transportManager.getCurrentBeat()) + 1}
          </div>
        </div>
      </div>

      {/* BPM and Time Signature */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            BPM
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="range"
              min="60"
              max="200"
              value={state.bpm}
              onChange={e => handleBPMChange(parseInt(e.target.value))}
              disabled={!isInitialized}
              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <input
              type="number"
              min="60"
              max="200"
              value={state.bpm}
              onChange={e => handleBPMChange(parseInt(e.target.value))}
              disabled={!isInitialized}
              className="w-16 px-2 py-1 text-sm border border-gray-300 rounded text-center"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Time Signature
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
              className="px-2 py-1 text-sm border border-gray-300 rounded"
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
              className="px-2 py-1 text-sm border border-gray-300 rounded"
            >
              <option value={2}>2</option>
              <option value={4}>4</option>
              <option value={8}>8</option>
              <option value={16}>16</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loop and Metronome Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {/* Loop Toggle */}
          <button
            onClick={handleLoopToggle}
            disabled={!isInitialized}
            className={cn(
              "flex items-center space-x-2 px-3 py-2 rounded-md transition-colors",
              state.isLooping
                ? "bg-blue-500 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300",
              !isInitialized && "opacity-50 cursor-not-allowed"
            )}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-sm font-medium">Loop</span>
          </button>

          {/* Metronome Toggle */}
          <button
            onClick={handleMetronomeToggle}
            disabled={!isInitialized}
            className={cn(
              "flex items-center space-x-2 px-3 py-2 rounded-md transition-colors",
              state.metronomeEnabled
                ? "bg-purple-500 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300",
              !isInitialized && "opacity-50 cursor-not-allowed"
            )}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.792L6.383 15H4a1 1 0 01-1-1V6a1 1 0 011-1h2.383l2-1.792a1 1 0 011-.132zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-sm font-medium">Metronome</span>
          </button>
        </div>

        {/* Status Indicators */}
        <div className="flex items-center space-x-2">
          {state.isRecording && (
            <div className="flex items-center space-x-1 text-red-600">
              <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
              <span className="text-xs font-medium">REC</span>
            </div>
          )}
          {state.isLooping && (
            <div className="flex items-center space-x-1 text-blue-600">
              <div className="w-2 h-2 bg-blue-600 rounded-full" />
              <span className="text-xs font-medium">LOOP</span>
            </div>
          )}
          {state.metronomeEnabled && (
            <div className="flex items-center space-x-1 text-purple-600">
              <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse" />
              <span className="text-xs font-medium">METRO</span>
            </div>
          )}
        </div>
      </div>

      {/* Advanced Controls */}
      {showAdvanced && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-3">
            Advanced Controls
          </h4>

          {/* Loop Points */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Loop Start (s)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={state.loopStart}
                onChange={e =>
                  handleLoopStartChange(parseFloat(e.target.value))
                }
                disabled={!isInitialized}
                className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Loop End (s)
              </label>
              <input
                type="number"
                min={state.loopStart + 0.1}
                step="0.1"
                value={state.loopEnd}
                onChange={e => handleLoopEndChange(parseFloat(e.target.value))}
                disabled={!isInitialized}
                className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TransportControls;
