"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { cn } from "../../lib/utils";

export interface OscilloscopeProps {
  className?: string;
  width?: number;
  height?: number;
  timeData?: Uint8Array | Float32Array | null;
  sampleRate?: number;
  updateRate?: number;
  timeScale?: number; // Time per division (seconds)
  voltageScale?: number; // Voltage per division
  triggerLevel?: number; // Trigger level (0-1)
  triggerMode?: "auto" | "normal" | "single";
  showGrid?: boolean;
  showLabels?: boolean;
  showTrigger?: boolean;
  colorScheme?: "green" | "blue" | "red" | "white";
  disabled?: boolean;
  onTrigger?: (timestamp: number) => void;
}

export function Oscilloscope({
  className,
  width = 400,
  height = 300,
  timeData = null,
  sampleRate = 44100,
  updateRate = 60,
  timeScale = 0.001, // 1ms per division
  voltageScale = 0.1, // 0.1V per division
  triggerLevel = 0.5,
  triggerMode = "auto",
  showGrid = true,
  showLabels = true,
  showTrigger = true,
  colorScheme = "green",
  disabled = false,
  onTrigger,
}: OscilloscopeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [triggered, setTriggered] = useState(false);
  const [displayData, setDisplayData] = useState<number[]>([]);
  const [triggerPoint, setTriggerPoint] = useState<number | null>(null);

  // Get color based on color scheme
  const getColor = useCallback((scheme: string): string => {
    switch (scheme) {
      case "blue":
        return "#3b82f6";
      case "red":
        return "#ef4444";
      case "white":
        return "#ffffff";
      default:
        return "#10b981"; // green
    }
  }, []);

  // Convert time to x position
  const timeToX = useCallback(
    (time: number, canvasWidth: number): number => {
      const divisions = 10; // 10 divisions across
      const pixelsPerDivision = canvasWidth / divisions;
      const timePerPixel = (timeScale * divisions) / canvasWidth;
      return time / timePerPixel;
    },
    [timeScale]
  );

  // Convert voltage to y position
  const voltageToY = useCallback(
    (voltage: number, canvasHeight: number): number => {
      const divisions = 8; // 8 divisions vertically
      const pixelsPerDivision = canvasHeight / divisions;
      const centerY = canvasHeight / 2;
      const voltagePerPixel = voltageScale / pixelsPerDivision;
      return centerY - voltage / voltagePerPixel;
    },
    [voltageScale]
  );

  // Detect trigger point
  const detectTrigger = useCallback(
    (data: number[]): number | null => {
      if (triggerMode === "auto" || !triggered) {
        // Find the first point that crosses the trigger level
        for (let i = 1; i < data.length; i++) {
          const current = data[i] / 255; // Normalize to 0-1
          const previous = data[i - 1] / 255;

          if (previous < triggerLevel && current >= triggerLevel) {
            if (triggerMode === "single" && triggered) {
              return null; // Already triggered in single mode
            }
            setTriggered(true);
            onTrigger?.(Date.now());
            return i;
          }
        }
      }
      return null;
    },
    [triggerLevel, triggerMode, triggered, onTrigger]
  );

  // Draw the oscilloscope
  const drawOscilloscope = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      canvasWidth: number,
      canvasHeight: number
    ) => {
      // Clear canvas
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      // Set background
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      const color = getColor(colorScheme);

      // Draw grid
      if (showGrid) {
        ctx.strokeStyle = "#333333";
        ctx.lineWidth = 1;

        // Vertical grid lines (time)
        const divisions = 10;
        for (let i = 0; i <= divisions; i++) {
          const x = (i / divisions) * canvasWidth;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvasHeight);
          ctx.stroke();
        }

        // Horizontal grid lines (voltage)
        const voltageDivisions = 8;
        for (let i = 0; i <= voltageDivisions; i++) {
          const y = (i / voltageDivisions) * canvasHeight;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvasWidth, y);
          ctx.stroke();
        }

        // Center lines (thicker)
        ctx.strokeStyle = "#555555";
        ctx.lineWidth = 2;

        // Vertical center line
        ctx.beginPath();
        ctx.moveTo(canvasWidth / 2, 0);
        ctx.lineTo(canvasWidth / 2, canvasHeight);
        ctx.stroke();

        // Horizontal center line
        ctx.beginPath();
        ctx.moveTo(0, canvasHeight / 2);
        ctx.lineTo(canvasWidth, canvasHeight / 2);
        ctx.stroke();
      }

      // Draw trigger level line
      if (showTrigger) {
        const triggerY = voltageToY(
          triggerLevel * voltageScale * 4,
          canvasHeight
        );
        ctx.strokeStyle = "#ff6b6b";
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(0, triggerY);
        ctx.lineTo(canvasWidth, triggerY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Trigger level label
        if (showLabels) {
          ctx.fillStyle = "#ff6b6b";
          ctx.font = "10px monospace";
          ctx.textAlign = "right";
          ctx.fillText(
            `T: ${(triggerLevel * voltageScale * 4).toFixed(2)}V`,
            canvasWidth - 5,
            triggerY - 5
          );
        }
      }

      // Draw waveform
      if (displayData.length > 0) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();

        const startIndex = triggerPoint || 0;
        const samplesToShow = Math.min(
          Math.floor((timeScale * 10 * sampleRate) / 1000), // Show 10 divisions worth
          displayData.length - startIndex
        );

        for (let i = 0; i < samplesToShow; i++) {
          const dataIndex = startIndex + i;
          if (dataIndex >= displayData.length) break;

          const time = (i / sampleRate) * 1000; // Convert to milliseconds
          const x = timeToX(time, canvasWidth);
          const voltage = (displayData[dataIndex] / 255) * voltageScale * 4; // Convert to voltage
          const y = voltageToY(voltage, canvasHeight);

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.stroke();

        // Draw trigger point marker
        if (triggerPoint !== null && showTrigger) {
          const time = 0; // Trigger point is at time 0
          const x = timeToX(time, canvasWidth);
          const voltage = (displayData[triggerPoint] / 255) * voltageScale * 4;
          const y = voltageToY(voltage, canvasHeight);

          ctx.fillStyle = "#ff6b6b";
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, 2 * Math.PI);
          ctx.fill();
        }
      }

      // Draw labels
      if (showLabels) {
        ctx.fillStyle = color;
        ctx.font = "10px monospace";
        ctx.textAlign = "left";

        // Time scale label
        ctx.fillText(`${timeScale * 1000}ms/div`, 5, canvasHeight - 5);

        // Voltage scale label
        ctx.fillText(`${voltageScale}V/div`, 5, 15);

        // Sample rate label
        ctx.textAlign = "right";
        ctx.fillText(`${sampleRate} Hz`, canvasWidth - 5, 15);

        // Trigger mode label
        ctx.textAlign = "right";
        ctx.fillText(
          `Trigger: ${triggerMode}`,
          canvasWidth - 5,
          canvasHeight - 5
        );
      }
    },
    [
      getColor,
      colorScheme,
      showGrid,
      showLabels,
      showTrigger,
      timeToX,
      voltageToY,
      displayData,
      triggerPoint,
      timeScale,
      voltageScale,
      triggerLevel,
      triggerMode,
      sampleRate,
    ]
  );

  // Main animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    canvas.width = width;
    canvas.height = height;

    // Animation variables
    let animationId: number;
    let lastUpdate = 0;
    const targetFPS = updateRate;
    const frameInterval = 1000 / targetFPS;

    const animate = (currentTime: number) => {
      if (currentTime - lastUpdate >= frameInterval) {
        // Process time data
        if (timeData) {
          const newData = Array.from(timeData);
          setDisplayData(newData);

          // Detect trigger point
          const trigger = detectTrigger(newData);
          setTriggerPoint(trigger);
        }

        // Draw oscilloscope
        drawOscilloscope(ctx, width, height);

        lastUpdate = currentTime;
      }

      if (isActive) {
        animationId = requestAnimationFrame(animate);
      }
    };

    if (isActive) {
      animationId = requestAnimationFrame(animate);
    }

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [
    width,
    height,
    timeData,
    updateRate,
    isActive,
    detectTrigger,
    drawOscilloscope,
  ]);

  const toggleOscilloscope = () => {
    setIsActive(!isActive);
  };

  const resetTrigger = () => {
    setTriggered(false);
    setTriggerPoint(null);
  };

  return (
    <div className={cn("flex flex-col space-y-3", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">Oscilloscope</h3>
        <button
          onClick={toggleOscilloscope}
          disabled={disabled}
          className={cn(
            "px-3 py-1 text-xs font-medium rounded-md transition-colors",
            disabled && "opacity-50 cursor-not-allowed",
            isActive
              ? "bg-red-100 text-red-700 hover:bg-red-200"
              : "bg-green-100 text-green-700 hover:bg-green-200"
          )}
        >
          {isActive ? "Stop" : "Start"}
        </button>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          className="border border-gray-200 rounded-md bg-black"
          style={{ width, height }}
        />

        {/* Overlay info */}
        <div className="absolute top-2 right-2 text-xs text-white bg-black/60 px-2 py-1 rounded">
          <div>Triggered: {triggered ? "Yes" : "No"}</div>
          <div>Mode: {triggerMode}</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={resetTrigger}
          className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors"
        >
          Reset Trigger
        </button>

        <button
          onClick={() => setIsActive(!isActive)}
          className={cn(
            "px-2 py-1 text-xs rounded transition-colors",
            isActive ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"
          )}
        >
          {isActive ? "Running" : "Stopped"}
        </button>
      </div>

      {/* Settings */}
      <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
        <div>
          <div className="font-medium">Time Scale:</div>
          <div>{timeScale * 1000} ms/div</div>
        </div>
        <div>
          <div className="font-medium">Voltage Scale:</div>
          <div>{voltageScale} V/div</div>
        </div>
        <div>
          <div className="font-medium">Trigger Level:</div>
          <div>{(triggerLevel * voltageScale * 4).toFixed(2)} V</div>
        </div>
        <div>
          <div className="font-medium">Trigger Mode:</div>
          <div>{triggerMode}</div>
        </div>
      </div>
    </div>
  );
}
