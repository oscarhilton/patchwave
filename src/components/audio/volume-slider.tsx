"use client";

import React, { useState, useCallback } from "react";
import { cn } from "../../lib/utils";
import { Slider } from "../ui/slider";

export interface VolumeSliderProps {
  className?: string;
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  orientation?: "horizontal" | "vertical";
  showLabel?: boolean;
  showValue?: boolean;
  showDecibel?: boolean;
  disabled?: boolean;
  onChange?: (value: number) => void;
  onValueChange?: (value: number[]) => void;
}

export function VolumeSlider({
  className,
  value = 0.5,
  min = 0,
  max = 1,
  step = 0.01,
  defaultValue = 0.5,
  orientation = "horizontal",
  showLabel = true,
  showValue = true,
  showDecibel = true,
  disabled = false,
  onChange,
  onValueChange,
}: VolumeSliderProps) {
  const [currentValue, setCurrentValue] = useState(value);

  const handleValueChange = useCallback(
    (newValue: number[]) => {
      const val = newValue[0];
      setCurrentValue(val);
      onChange?.(val);
      onValueChange?.(newValue);
    },
    [onChange, onValueChange]
  );

  // Convert linear value to decibels
  const linearToDecibel = useCallback((linear: number): number => {
    if (linear <= 0) return -Infinity;
    return 20 * Math.log10(linear);
  }, []);

  // Convert decibels to linear value
  const decibelToLinear = useCallback((db: number): number => {
    if (db === -Infinity) return 0;
    return Math.pow(10, db / 20);
  }, []);

  // Format decibel value for display
  const formatDecibel = useCallback((db: number): string => {
    if (db === -Infinity) return "-∞ dB";
    return `${db.toFixed(1)} dB`;
  }, []);

  // Format linear value for display
  const formatLinear = useCallback((val: number): string => {
    return `${(val * 100).toFixed(0)}%`;
  }, []);

  const decibelValue = linearToDecibel(currentValue);
  const displayValue = showDecibel ? decibelValue : currentValue;

  return (
    <div
      className={cn(
        "flex flex-col space-y-2",
        orientation === "vertical" && "flex-row space-y-0 space-x-2",
        className
      )}
    >
      {showLabel && (
        <label className="text-sm font-medium text-gray-700">
          Volume
        </label>
      )}

      <div
        className={cn(
          "flex items-center space-x-3",
          orientation === "vertical" && "flex-col space-x-0 space-y-3"
        )}
      >
        {orientation === "vertical" && (
          <div className="text-xs text-gray-500 transform -rotate-90 whitespace-nowrap">
            {showDecibel ? formatDecibel(decibelValue) : formatLinear(currentValue)}
          </div>
        )}

        <div
          className={cn(
            "flex-1",
            orientation === "vertical" && "h-32 w-4"
          )}
        >
          <Slider
            value={[currentValue]}
            onValueChange={handleValueChange}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            orientation={orientation}
            className={cn(
              "w-full",
              orientation === "vertical" && "h-full"
            )}
          />
        </div>

        {orientation === "horizontal" && showValue && (
          <div className="text-sm text-gray-600 min-w-[60px] text-right">
            {showDecibel ? formatDecibel(decibelValue) : formatLinear(currentValue)}
          </div>
        )}
      </div>

      {/* Volume meter visualization */}
      <div className="flex items-center space-x-2">
        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={cn(
              "h-full transition-all duration-100",
              currentValue > 0.8 && "bg-red-500",
              currentValue > 0.6 && currentValue <= 0.8 && "bg-yellow-500",
              currentValue > 0.3 && currentValue <= 0.6 && "bg-green-500",
              currentValue <= 0.3 && "bg-gray-400"
            )}
            style={{ width: `${currentValue * 100}%` }}
          />
        </div>
        <div className="text-xs text-gray-500">
          {currentValue === 0 ? "Muted" : "Active"}
        </div>
      </div>

      {/* Preset buttons */}
      <div className="flex space-x-1">
        {[
          { label: "Mute", value: 0 },
          { label: "-6dB", value: decibelToLinear(-6) },
          { label: "-3dB", value: decibelToLinear(-3) },
          { label: "0dB", value: 1 },
        ].map((preset) => (
          <button
            key={preset.label}
            onClick={() => handleValueChange([preset.value])}
            className={cn(
              "px-2 py-1 text-xs rounded transition-colors",
              Math.abs(currentValue - preset.value) < 0.01
                ? "bg-blue-100 text-blue-700"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            )}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}
