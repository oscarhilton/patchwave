"use client";

import React, { useState, useCallback, useEffect } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Slider } from "../ui/slider";
import { WaveformSelector, WaveformType } from "../audio/waveform-selector";
import { Play, Pause, Square, Volume2, VolumeX, Zap } from "lucide-react";
import { useAudioEngine } from "../../hooks/useAudioEngine";

export interface LFONodeData {
  label: string;
  type: "lfo";
  parameters: {
    frequency: number; // LFO frequency (0.01 to 50 Hz)
    waveform: WaveformType;
    amplitude: number; // Modulation depth (0 to 1)
    offset: number; // DC offset (0 to 1)
    enabled: boolean;
  };
}

export const LFONode = React.memo(function LFONode({
  id,
  data,
  selected,
}: NodeProps<LFONodeData>) {
  const [isActive, setIsActive] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [parameters, setParameters] = useState(data.parameters);

  const { isInitialized, createAudioNode, updateNodeParameter } =
    useAudioEngine({ autoInitialize: true });

  // Initialize audio node when component mounts
  useEffect(() => {
    if (isInitialized && id) {
      createAudioNode({
        id: id,
        type: "lfo",
        position: { x: 0, y: 0 },
        data: {
          label: data.label,
          type: "lfo",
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

  const toggleActive = useCallback(() => {
    setIsActive(!isActive);
    updateParameter("enabled", !isActive ? 1 : 0);
  }, [isActive, updateParameter]);

  const toggleExpanded = useCallback(() => {
    setExpanded(!expanded);
  }, [expanded]);

  // Format frequency display
  const formatFrequency = (freq: number) => {
    if (freq < 1) {
      return `${(freq * 1000).toFixed(0)}mHz`;
    } else {
      return `${freq.toFixed(1)}Hz`;
    }
  };

  return (
    <div
      className={cn(
        "shadow-md rounded-lg border-2 bg-gradient-to-br from-purple-50 to-purple-100 min-w-[200px] transition-all duration-200",
        selected ? "border-purple-500 shadow-lg" : "border-purple-300",
        expanded ? "min-w-[300px]" : "",
        isActive ? "ring-2 ring-purple-400" : ""
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-purple-200">
        <div className="flex items-center space-x-2">
          <div className="rounded-full w-3 h-3 bg-purple-500 flex-shrink-0" />
          <div>
            <div className="text-sm font-bold text-purple-800">
              {data.label}
            </div>
            <div className="text-purple-600 text-xs">LFO</div>
          </div>
        </div>

        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleActive}
            className="h-6 w-6 p-0"
          >
            {isActive ? (
              <Zap className="h-3 w-3 text-purple-600" />
            ) : (
              <Zap className="h-3 w-3 text-gray-400" />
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
            <span>{formatFrequency(parameters.frequency)}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-600">
            <span className="font-medium">Wave:</span>
            <span className="capitalize">{parameters.waveform}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-600">
            <span className="font-medium">Depth:</span>
            <span>{Math.round(parameters.amplitude * 100)}%</span>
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
            <Slider
              value={[parameters.frequency]}
              onValueChange={([value]) =>
                updateParameter("frequency", value || 0)
              }
              min={0.01}
              max={50}
              step={0.01}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>0.01 Hz</span>
              <span className="font-medium">
                {formatFrequency(parameters.frequency)}
              </span>
              <span>50 Hz</span>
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

          {/* Amplitude Control */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-gray-700">
              Modulation Depth
            </label>
            <Slider
              value={[parameters.amplitude]}
              onValueChange={([value]) =>
                updateParameter("amplitude", value || 0)
              }
              min={0}
              max={1}
              step={0.01}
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

          {/* Offset Control */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-gray-700">
              DC Offset
            </label>
            <Slider
              value={[parameters.offset]}
              onValueChange={([value]) => updateParameter("offset", value || 0)}
              min={0}
              max={1}
              step={0.01}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>0%</span>
              <span className="font-medium">
                {Math.round(parameters.offset * 100)}%
              </span>
              <span>100%</span>
            </div>
          </div>

          {/* Status Indicators */}
          <div className="flex items-center justify-between pt-2 border-t border-purple-200">
            <div className="flex items-center space-x-2">
              <div
                className={cn(
                  "w-2 h-2 rounded-full",
                  isActive ? "bg-green-500 animate-pulse" : "bg-gray-400"
                )}
              />
              <span className="text-xs text-gray-600">
                {isActive ? "Active" : "Inactive"}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-purple-500" />
              <span className="text-xs text-gray-600">LFO</span>
            </div>
          </div>

          {/* Modulation Info */}
          <div className="text-xs text-gray-600 bg-purple-50 p-2 rounded">
            <div className="font-medium mb-1">Modulation Output:</div>
            <div>• Connect to any parameter input</div>
            <div>
              • Range: {Math.round(parameters.offset * 100)}% ±{" "}
              {Math.round(parameters.amplitude * 100)}%
            </div>
            <div>• Rate: {formatFrequency(parameters.frequency)}</div>
          </div>
        </div>
      )}

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-purple-500 border-2 border-white"
        style={{ top: "50%" }}
        id="modulation-output"
      />
    </div>
  );
});
