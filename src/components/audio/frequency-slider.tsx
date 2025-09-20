"use client";

import React, { useState, useCallback, useEffect } from "react";
import { cn } from "../../lib/utils";
import { Slider } from "../ui/slider";

export interface FrequencySliderProps {
  className?: string;
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  orientation?: "horizontal" | "vertical";
  showLabel?: boolean;
  showValue?: boolean;
  showNote?: boolean;
  disabled?: boolean;
  onChange?: (value: number) => void;
  onValueChange?: (value: number[]) => void;
}

// Musical note mapping for frequency display
const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];

export function FrequencySlider({
  className,
  value = 440,
  min = 20,
  max = 20000,
  step = 1,
  defaultValue = 440,
  orientation = "horizontal",
  showLabel = true,
  showValue = true,
  showNote = true,
  disabled = false,
  onChange,
  onValueChange,
}: FrequencySliderProps) {
  const [currentValue, setCurrentValue] = useState(value);

  useEffect(() => {
    setCurrentValue(value);
  }, [value]);

  const handleValueChange = useCallback(
    (newValue: number[]) => {
      const val = newValue[0];
      setCurrentValue(val);
      onChange?.(val);
      onValueChange?.(newValue);
    },
    [onChange, onValueChange]
  );

  // Convert frequency to musical note
  const frequencyToNote = useCallback(
    (freq: number): { note: string; octave: number; cents: number } => {
      if (freq <= 0) return { note: "C", octave: 0, cents: 0 };

      // A4 = 440 Hz is the reference note
      const A4_FREQ = 440;
      const A4_MIDI = 69; // MIDI note number for A4

      // Calculate semitones from A4
      const semitones = 12 * Math.log2(freq / A4_FREQ);
      const midiNote = A4_MIDI + semitones;

      // Calculate note and octave
      const octave = Math.floor((midiNote + 9) / 12);
      const noteIndex = Math.floor(((midiNote % 12) + 12) % 12);
      const note = NOTE_NAMES[noteIndex];

      // Calculate cents deviation from exact note
      const cents = (semitones % 1) * 100;

      return { note, octave, cents };
    },
    []
  );

  // Format frequency for display
  const formatFrequency = useCallback((freq: number): string => {
    if (freq < 1000) {
      return `${freq.toFixed(1)} Hz`;
    } else {
      return `${(freq / 1000).toFixed(2)} kHz`;
    }
  }, []);

  // Format note for display
  const formatNote = useCallback(
    (freq: number): string => {
      const { note, octave, cents } = frequencyToNote(freq);
      const centsStr =
        Math.abs(cents) > 5
          ? ` (${cents > 0 ? "+" : ""}${cents.toFixed(0)}¢)`
          : "";
      return `${note}${octave}${centsStr}`;
    },
    [frequencyToNote]
  );

  // Get color based on frequency range
  const getFrequencyColor = useCallback((freq: number): string => {
    if (freq < 200) return "bg-red-500";
    if (freq < 1000) return "bg-orange-500";
    if (freq < 5000) return "bg-yellow-500";
    if (freq < 10000) return "bg-green-500";
    return "bg-blue-500";
  }, []);

  // Preset frequencies for common notes
  const presetFrequencies = [
    { label: "C4", value: 261.63 },
    { label: "D4", value: 293.66 },
    { label: "E4", value: 329.63 },
    { label: "F4", value: 349.23 },
    { label: "G4", value: 392.0 },
    { label: "A4", value: 440.0 },
    { label: "B4", value: 493.88 },
    { label: "C5", value: 523.25 },
  ];

  return (
    <div
      className={cn(
        "flex flex-col space-y-2",
        orientation === "vertical" && "flex-row space-y-0 space-x-2",
        className
      )}
    >
      {showLabel && (
        <label className="text-sm font-medium text-gray-700">Frequency</label>
      )}

      <div
        className={cn(
          "flex items-center space-x-3",
          orientation === "vertical" && "flex-col space-x-0 space-y-3"
        )}
      >
        {orientation === "vertical" && (
          <div className="text-xs text-gray-500 transform -rotate-90 whitespace-nowrap">
            {formatFrequency(currentValue)}
          </div>
        )}

        <div className={cn("flex-1", orientation === "vertical" && "h-32 w-4")}>
          <Slider
            value={[currentValue]}
            onValueChange={handleValueChange}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            orientation={orientation}
            className={cn("w-full", orientation === "vertical" && "h-full")}
          />
        </div>

        {orientation === "horizontal" && showValue && (
          <div className="text-sm text-gray-600 min-w-[80px] text-right">
            {formatFrequency(currentValue)}
          </div>
        )}
      </div>

      {/* Note display */}
      {showNote && (
        <div className="flex items-center justify-between">
          <div className="text-sm font-mono text-gray-700">
            {formatNote(currentValue)}
          </div>
          <div className="flex items-center space-x-2">
            <div
              className={cn(
                "w-3 h-3 rounded-full",
                getFrequencyColor(currentValue)
              )}
            />
            <span className="text-xs text-gray-500">
              {currentValue < 200
                ? "Sub Bass"
                : currentValue < 1000
                  ? "Bass"
                  : currentValue < 5000
                    ? "Mid"
                    : currentValue < 10000
                      ? "Treble"
                      : "High Treble"}
            </span>
          </div>
        </div>
      )}

      {/* Frequency meter visualization */}
      <div className="flex items-center space-x-2">
        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={cn(
              "h-full transition-all duration-100",
              getFrequencyColor(currentValue)
            )}
            style={{
              width: `${((currentValue - min) / (max - min)) * 100}%`,
            }}
          />
        </div>
        <div className="text-xs text-gray-500">
          {currentValue.toFixed(0)} Hz
        </div>
      </div>

      {/* Preset note buttons */}
      <div className="grid grid-cols-4 gap-1">
        {presetFrequencies.map(preset => (
          <button
            key={preset.label}
            onClick={() => handleValueChange([preset.value])}
            className={cn(
              "px-2 py-1 text-xs rounded transition-colors",
              Math.abs(currentValue - preset.value) < 1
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
