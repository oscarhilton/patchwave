"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "../lib/utils";

export interface AudioVisualizationProps {
  className?: string;
  type?: "waveform" | "spectrum" | "both";
  width?: number;
  height?: number;
  updateRate?: number;
  onDataUpdate?: (data: {
    frequencyData: Uint8Array | null;
    timeData: Uint8Array | null;
    peakFrequency: number;
    rms: number;
    peak: number;
  }) => void;
}

export function AudioVisualization({
  className,
  type = "both",
  width = 400,
  height = 200,
  updateRate = 60,
  onDataUpdate,
}: AudioVisualizationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [peakFrequency, setPeakFrequency] = useState(0);
  const [rms, setRms] = useState(0);
  const [peak, setPeak] = useState(0);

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
        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Draw based on type
        if (type === "waveform" || type === "both") {
          drawWaveform(ctx, width, height);
        }

        if (type === "spectrum" || type === "both") {
          drawSpectrum(ctx, width, height);
        }

        // Update data for parent component
        if (onDataUpdate) {
          onDataUpdate({
            frequencyData: null, // This would come from the audio engine
            timeData: null, // This would come from the audio engine
            peakFrequency,
            rms,
            peak,
          });
        }

        lastUpdate = currentTime;
      }

      if (isActive) {
        animationId = requestAnimationFrame(animate);
      }
    };

    const drawWaveform = (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number
    ) => {
      // Create a simple sine wave for demonstration
      const time = Date.now() * 0.001;
      const frequency = 440; // A4 note
      const amplitude = 0.5;

      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 2;
      ctx.beginPath();

      for (let x = 0; x < width; x++) {
        const t = (x / width) * 2 * Math.PI;
        const y =
          height / 2 +
          (Math.sin((t * frequency) / 440 + time) * amplitude * height) / 2;

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      ctx.stroke();
    };

    const drawSpectrum = (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number
    ) => {
      // Create a simple spectrum visualization for demonstration
      const barCount = 64;
      const barWidth = width / barCount;

      // Create gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, "#ef4444");
      gradient.addColorStop(0.5, "#f59e0b");
      gradient.addColorStop(1, "#10b981");

      ctx.fillStyle = gradient;

      for (let i = 0; i < barCount; i++) {
        // Generate some fake frequency data
        const frequency = (i / barCount) * 20000;
        const amplitude =
          Math.sin(frequency * 0.001 + Date.now() * 0.005) * 0.5 + 0.5;
        const barHeight = amplitude * height;

        ctx.fillRect(i * barWidth, height - barHeight, barWidth - 1, barHeight);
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
    type,
    updateRate,
    isActive,
    onDataUpdate,
    peakFrequency,
    rms,
    peak,
  ]);

  const toggleVisualization = () => {
    setIsActive(!isActive);
  };

  return (
    <div className={cn("flex flex-col space-y-2", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">
          Audio Visualization
        </h3>
        <button
          onClick={toggleVisualization}
          className={cn(
            "px-3 py-1 text-xs font-medium rounded-md transition-colors",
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
          className="border border-gray-200 rounded-md bg-gray-50"
          style={{ width, height }}
        />

        {/* Overlay with audio info */}
        <div className="absolute top-2 left-2 text-xs text-gray-600 bg-white/80 px-2 py-1 rounded">
          <div>Peak: {peak.toFixed(3)}</div>
          <div>RMS: {rms.toFixed(3)}</div>
          <div>Peak Freq: {peakFrequency.toFixed(1)} Hz</div>
        </div>
      </div>

      {/* Type selector */}
      <div className="flex space-x-2">
        <button
          onClick={() => {
            /* Change type to waveform */
          }}
          className={cn(
            "px-2 py-1 text-xs rounded",
            type === "waveform"
              ? "bg-blue-100 text-blue-700"
              : "bg-gray-100 text-gray-600"
          )}
        >
          Waveform
        </button>
        <button
          onClick={() => {
            /* Change type to spectrum */
          }}
          className={cn(
            "px-2 py-1 text-xs rounded",
            type === "spectrum"
              ? "bg-blue-100 text-blue-700"
              : "bg-gray-100 text-gray-600"
          )}
        >
          Spectrum
        </button>
        <button
          onClick={() => {
            /* Change type to both */
          }}
          className={cn(
            "px-2 py-1 text-xs rounded",
            type === "both"
              ? "bg-blue-100 text-blue-700"
              : "bg-gray-100 text-gray-600"
          )}
        >
          Both
        </button>
      </div>
    </div>
  );
}
