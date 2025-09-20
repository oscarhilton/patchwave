"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { cn } from "../../lib/utils";

export interface AudioVisualizerProps {
  className?: string;
  type?: "waveform" | "spectrum" | "both";
  width?: number;
  height?: number;
  updateRate?: number;
  audioData?: {
    frequencyData: Uint8Array | null;
    timeData: Uint8Array | null;
    peakFrequency: number;
    rms: number;
    peak: number;
  };
  onDataUpdate?: (data: {
    frequencyData: Uint8Array | null;
    timeData: Uint8Array | null;
    peakFrequency: number;
    rms: number;
    peak: number;
  }) => void;
}

export function AudioVisualizer({
  className,
  type = "both",
  width = 400,
  height = 200,
  updateRate = 60,
  audioData,
  onDataUpdate,
}: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [visualizationType, setVisualizationType] = useState(type);
  const [displayData, setDisplayData] = useState({
    frequencyData: null as Uint8Array | null,
    timeData: null as Uint8Array | null,
    peakFrequency: 0,
    rms: 0,
    peak: 0,
  });

  // Update display data when audio data changes
  useEffect(() => {
    if (audioData) {
      setDisplayData(audioData);
    }
  }, [audioData]);

  const drawWaveform = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      if (!displayData.timeData) {
        // Draw placeholder sine wave
        const time = Date.now() * 0.001;
        const frequency = 440;
        const amplitude = 0.3;

        ctx.strokeStyle = "#3b82f6";
        ctx.lineWidth = 2;
        ctx.beginPath();

        for (let x = 0; x < width; x++) {
          const t = (x / width) * 4 * Math.PI;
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
        return;
      }

      // Draw actual time domain data
      const data = displayData.timeData;
      const sliceWidth = width / data.length;

      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 2;
      ctx.beginPath();

      for (let i = 0; i < data.length; i++) {
        const x = i * sliceWidth;
        const y = (((data[i] ?? 0) - 128) / 128) * (height / 2) + height / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    },
    [displayData.timeData]
  );

  const drawSpectrum = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const barCount = Math.min(64, width / 4);
      const barWidth = width / barCount;

      // Create gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, "#ef4444");
      gradient.addColorStop(0.3, "#f59e0b");
      gradient.addColorStop(0.6, "#eab308");
      gradient.addColorStop(1, "#10b981");

      ctx.fillStyle = gradient;

      if (!displayData.frequencyData) {
        // Draw placeholder spectrum
        for (let i = 0; i < barCount; i++) {
          const frequency = (i / barCount) * 20000;
          const amplitude =
            Math.sin(frequency * 0.001 + Date.now() * 0.005) * 0.3 + 0.3;
          const barHeight = amplitude * height;
          ctx.fillRect(
            i * barWidth,
            height - barHeight,
            barWidth - 1,
            barHeight
          );
        }
        return;
      }

      // Draw actual frequency data
      const data = displayData.frequencyData;
      const dataSlice = data.slice(0, barCount);

      for (let i = 0; i < dataSlice.length; i++) {
        const barHeight = (dataSlice[i] / 255) * height;
        ctx.fillRect(i * barWidth, height - barHeight, barWidth - 1, barHeight);
      }
    },
    [displayData.frequencyData]
  );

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

        // Draw based on visualization type
        if (visualizationType === "waveform" || visualizationType === "both") {
          drawWaveform(ctx, width, height);
        }

        if (visualizationType === "spectrum" || visualizationType === "both") {
          if (visualizationType === "both") {
            // Split canvas for both visualizations
            const splitHeight = height / 2;
            ctx.save();
            ctx.rect(0, 0, width, splitHeight);
            ctx.clip();
            drawWaveform(ctx, width, splitHeight);
            ctx.restore();

            ctx.save();
            ctx.rect(0, splitHeight, width, splitHeight);
            ctx.clip();
            drawSpectrum(ctx, width, splitHeight);
            ctx.restore();
          } else {
            drawSpectrum(ctx, width, height);
          }
        }

        // Update data for parent component
        if (onDataUpdate) {
          onDataUpdate(displayData);
        }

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
    visualizationType,
    updateRate,
    isActive,
    onDataUpdate,
    drawWaveform,
    drawSpectrum,
    displayData,
  ]);

  const toggleVisualization = () => {
    setIsActive(!isActive);
  };

  return (
    <div className={cn("flex flex-col space-y-3", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">Audio Visualizer</h3>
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
          <div>Peak: {displayData.peak.toFixed(3)}</div>
          <div>RMS: {displayData.rms.toFixed(3)}</div>
          <div>Peak Freq: {displayData.peakFrequency.toFixed(1)} Hz</div>
        </div>
      </div>

      {/* Type selector */}
      <div className="flex space-x-2">
        {["waveform", "spectrum", "both"].map(type => (
          <button
            key={type}
            onClick={() => setVisualizationType(type as any)}
            className={cn(
              "px-3 py-1 text-xs font-medium rounded transition-colors capitalize",
              visualizationType === type
                ? "bg-blue-100 text-blue-700"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            )}
          >
            {type}
          </button>
        ))}
      </div>
    </div>
  );
}
