"use client";

import React, { useState, useCallback } from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

export type WaveformType =
  | "sine"
  | "square"
  | "sawtooth"
  | "triangle"
  | "custom";

export interface WaveformSelectorProps {
  className?: string;
  value?: WaveformType;
  defaultValue?: WaveformType;
  showLabel?: boolean;
  showPreview?: boolean;
  disabled?: boolean;
  onChange?: (waveform: WaveformType) => void;
}

export function WaveformSelector({
  className,
  value = "sine",
  defaultValue = "sine",
  showLabel = true,
  showPreview = true,
  disabled = false,
  onChange,
}: WaveformSelectorProps) {
  const [currentValue, setCurrentValue] = useState<WaveformType>(value);

  const handleChange = useCallback(
    (newValue: WaveformType) => {
      setCurrentValue(newValue);
      onChange?.(newValue);
    },
    [onChange]
  );

  // Waveform configurations
  const waveforms = [
    {
      type: "sine" as const,
      label: "Sine",
      description: "Smooth, pure tone",
      color: "#3b82f6",
    },
    {
      type: "square" as const,
      label: "Square",
      description: "Hollow, clarinet-like",
      color: "#ef4444",
    },
    {
      type: "sawtooth" as const,
      label: "Sawtooth",
      description: "Bright, buzzy",
      color: "#f59e0b",
    },
    {
      type: "triangle" as const,
      label: "Triangle",
      description: "Mellow, flute-like",
      color: "#10b981",
    },
  ];

  // Generate waveform preview data
  const generateWaveformPreview = useCallback(
    (
      type: WaveformType,
      width: number = 100,
      height: number = 40
    ): number[] => {
      const samples = width;
      const result: number[] = [];

      for (let i = 0; i < samples; i++) {
        const t = (i / samples) * 2 * Math.PI;
        let value = 0;

        switch (type) {
          case "sine":
            value = Math.sin(t);
            break;
          case "square":
            value = Math.sin(t) > 0 ? 1 : -1;
            break;
          case "sawtooth":
            value = 2 * (t / (2 * Math.PI)) - 1;
            break;
          case "triangle":
            value = (2 / Math.PI) * Math.asin(Math.sin(t));
            break;
          case "custom":
            // Custom waveform - combination of harmonics
            value = Math.sin(t) + 0.3 * Math.sin(3 * t) + 0.1 * Math.sin(5 * t);
            break;
        }

        result.push(value);
      }

      return result;
    },
    []
  );

  // Render waveform preview
  const renderWaveformPreview = useCallback(
    (type: WaveformType, color: string) => {
      const width = 100;
      const height = 40;
      const data = generateWaveformPreview(type, width, height);

      return (
        <svg
          width={width}
          height={height}
          className="border rounded bg-gray-50"
        >
          <path
            d={data
              .map((value, index) => {
                const x = (index / (data.length - 1)) * width;
                const y = height / 2 - (value * height) / 2;
                return `${index === 0 ? "M" : "L"} ${x} ${y}`;
              })
              .join(" ")}
            stroke={color}
            strokeWidth="2"
            fill="none"
          />
        </svg>
      );
    },
    [generateWaveformPreview]
  );

  const currentWaveform = waveforms.find(w => w.type === currentValue);

  return (
    <div className={cn("flex flex-col space-y-3", className)}>
      {showLabel && (
        <label className="text-sm font-medium text-gray-700">
          Waveform Type
        </label>
      )}

      {/* Dropdown selector */}
      <Select
        value={currentValue}
        onValueChange={handleChange}
        disabled={disabled}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select waveform" />
        </SelectTrigger>
        <SelectContent>
          {waveforms.map(waveform => (
            <SelectItem key={waveform.type} value={waveform.type}>
              <div className="flex items-center space-x-2">
                {showPreview &&
                  renderWaveformPreview(waveform.type, waveform.color)}
                <div>
                  <div className="font-medium">{waveform.label}</div>
                  <div className="text-xs text-gray-500">
                    {waveform.description}
                  </div>
                </div>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Button grid selector */}
      <div className="grid grid-cols-2 gap-2">
        {waveforms.map(waveform => (
          <Button
            key={waveform.type}
            variant={currentValue === waveform.type ? "default" : "outline"}
            size="sm"
            onClick={() => handleChange(waveform.type)}
            disabled={disabled}
            className="h-auto p-3 flex flex-col items-center space-y-2"
          >
            {showPreview &&
              renderWaveformPreview(waveform.type, waveform.color)}
            <div className="text-center">
              <div className="font-medium text-xs">{waveform.label}</div>
              <div className="text-xs opacity-70">{waveform.description}</div>
            </div>
          </Button>
        ))}
      </div>

      {/* Current selection info */}
      {currentWaveform && (
        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-md">
          {showPreview &&
            renderWaveformPreview(currentWaveform.type, currentWaveform.color)}
          <div className="flex-1">
            <div className="font-medium text-sm">{currentWaveform.label}</div>
            <div className="text-xs text-gray-600">
              {currentWaveform.description}
            </div>
          </div>
          <div className="text-xs text-gray-500">
            Type: {currentWaveform.type}
          </div>
        </div>
      )}

      {/* Waveform characteristics */}
      <div className="text-xs text-gray-500 space-y-1">
        <div className="font-medium">Waveform Characteristics:</div>
        <div>
          {currentValue === "sine" &&
            "• Pure tone with no harmonics • Smooth, musical sound"}
          {currentValue === "square" &&
            "• Rich in odd harmonics • Hollow, woody character"}
          {currentValue === "sawtooth" &&
            "• Contains all harmonics • Bright, buzzy sound"}
          {currentValue === "triangle" &&
            "• Only odd harmonics, decreasing amplitude • Mellow, flute-like"}
          {currentValue === "custom" &&
            "• Combination of harmonics • Unique character"}
        </div>
      </div>
    </div>
  );
}
