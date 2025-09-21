"use client";

import React, { useState, useCallback, useEffect } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Slider } from "../ui/slider";
import { WaveformSelector, WaveformType } from "../audio/waveform-selector";
import { VolumeSlider } from "../audio/volume-slider";
import { FrequencySlider } from "../audio/frequency-slider";
import { Play, Pause, Square, Volume2, VolumeX } from "lucide-react";
import { useAudioEngine } from "../../hooks/useAudioEngine";

export interface OscillatorNodeData {
  label: string;
  type: "oscillator";
  parameters: {
    frequency: number;
    waveform: WaveformType;
    detune: number;
    amplitude: number;
    enabled: boolean;
  };
}

export const OscillatorNode = React.memo(function OscillatorNode({
  id,
  data,
  selected,
}: NodeProps<OscillatorNodeData>) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [parameters, setParameters] = useState(data.parameters);

  const { isInitialized, createAudioNode, updateNodeParameter } =
    useAudioEngine({ autoInitialize: true });

  // Initialize audio node when component mounts
  useEffect(() => {
    if (isInitialized && id) {
      createAudioNode({
        id: id,
        type: "oscillator",
        position: { x: 0, y: 0 },
        data: {
          label: data.label,
          type: "oscillator",
          parameters: parameters,
        },
      });
    }
  }, [isInitialized, id, createAudioNode, data.label, parameters]);

  // Update audio parameters when local state changes
  const updateParameter = useCallback(
    (param: string, value: number | string) => {
      setParameters(prev => ({ ...prev, [param]: value }));

      if (isInitialized && typeof value === "number") {
        updateNodeParameter(id, param, value);
      }
    },
    [isInitialized, updateNodeParameter, id]
  );

  const togglePlay = useCallback(() => {
    // For now, just toggle the visual state
    // In a real implementation, this would control the audio engine
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const toggleMute = useCallback(() => {
    setIsMuted(!isMuted);
    updateParameter("amplitude", isMuted ? parameters.amplitude : 0);
  }, [isMuted, parameters.amplitude, updateParameter]);

  const toggleExpanded = useCallback(() => {
    setExpanded(!expanded);
  }, [expanded]);

  return (
    <div
      className={cn(
        "shadow-md rounded-lg border-2 bg-gradient-to-br from-orange-50 to-orange-100 min-w-[200px] transition-all duration-200",
        selected ? "border-orange-500 shadow-lg" : "border-orange-300",
        expanded ? "min-w-[300px]" : ""
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-orange-200">
        <div className="flex items-center space-x-2">
          <div className="rounded-full w-3 h-3 bg-orange-500 flex-shrink-0" />
          <div>
            <div className="text-sm font-bold text-orange-800">
              {data.label}
            </div>
            <div className="text-orange-600 text-xs">Oscillator</div>
          </div>
        </div>

        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={togglePlay}
            className="h-6 w-6 p-0"
          >
            {isPlaying ? (
              <Pause className="h-3 w-3" />
            ) : (
              <Play className="h-3 w-3" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={toggleMute}
            className="h-6 w-6 p-0"
          >
            {isMuted ? (
              <VolumeX className="h-3 w-3" />
            ) : (
              <Volume2 className="h-3 w-3" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={toggleExpanded}
            className="h-6 w-6 p-0"
          >
            <Square className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* Compact View */}
      {!expanded && (
        <div className="p-3 space-y-2">
          <div className="flex justify-between text-xs text-gray-600">
            <span className="font-medium">Freq:</span>
            <span>{parameters.frequency} Hz</span>
          </div>
          <div className="flex justify-between text-xs text-gray-600">
            <span className="font-medium">Wave:</span>
            <span className="capitalize">{parameters.waveform}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-600">
            <span className="font-medium">Amp:</span>
            <span>{Math.round(parameters.amplitude * 100)}%</span>
          </div>

          {/* Input indicators */}
          <div className="pt-2 border-t border-orange-200">
            <div className="text-xs text-gray-500 font-medium mb-1">
              Modulation Inputs:
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                <span>Freq</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span>Amp</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                <span>Detune</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expanded View */}
      {expanded && (
        <div className="p-4 space-y-4">
          {/* Frequency Control */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-gray-700">
              Frequency
            </label>
            <FrequencySlider
              value={parameters.frequency}
              onChange={value => updateParameter("frequency", value)}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>20 Hz</span>
              <span className="font-medium">{parameters.frequency} Hz</span>
              <span>20 kHz</span>
            </div>
          </div>

          {/* Waveform Selector */}
          <div className="space-y-2">
            <WaveformSelector
              value={parameters.waveform}
              onChange={waveform => updateParameter("waveform", waveform)}
              showLabel={true}
              showPreview={true}
              className="w-full"
            />
          </div>

          {/* Detune Control */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-gray-700">Detune</label>
            <Slider
              value={[parameters.detune]}
              onValueChange={([value]) => updateParameter("detune", value || 0)}
              min={-1200}
              max={1200}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>-1200¢</span>
              <span className="font-medium">{parameters.detune}¢</span>
              <span>1200¢</span>
            </div>
          </div>

          {/* Amplitude Control */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-gray-700">
              Amplitude
            </label>
            <VolumeSlider
              value={parameters.amplitude}
              onChange={value => updateParameter("amplitude", value)}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>0%</span>
              <span className="font-medium">
                {Math.round(parameters.amplitude * 100)}%
              </span>
              <span>100%</span>
            </div>
          </div>

          {/* Status Indicators */}
          <div className="flex items-center justify-between pt-2 border-t border-orange-200">
            <div className="flex items-center space-x-2">
              <div
                className={cn(
                  "w-2 h-2 rounded-full",
                  isPlaying ? "bg-green-500 animate-pulse" : "bg-gray-400"
                )}
              />
              <span className="text-xs text-gray-600">
                {isPlaying ? "Playing" : "Stopped"}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <div
                className={cn(
                  "w-2 h-2 rounded-full",
                  isMuted ? "bg-red-500" : "bg-gray-400"
                )}
              />
              <span className="text-xs text-gray-600">
                {isMuted ? "Muted" : "Active"}
              </span>
            </div>
          </div>

          {/* Modulation Inputs Info */}
          <div className="text-xs text-gray-600 bg-orange-50 p-2 rounded">
            <div className="font-medium mb-1">Modulation Inputs:</div>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                <span>Frequency (Blue) - Connect LFO for vibrato</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span>Amplitude (Green) - Connect LFO for tremolo</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                <span>Detune (Purple) - Connect LFO for pitch modulation</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Input handles */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-blue-500 border-2 border-white"
        style={{ top: "25%" }}
        id="frequency-input"
      />
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-green-500 border-2 border-white"
        style={{ top: "40%" }}
        id="amplitude-input"
      />
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-purple-500 border-2 border-white"
        style={{ top: "55%" }}
        id="detune-input"
      />

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-orange-500 border-2 border-white"
        style={{ top: "50%" }}
        id="audio-output"
      />
    </div>
  );
});
