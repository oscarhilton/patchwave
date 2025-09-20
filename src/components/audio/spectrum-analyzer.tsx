"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { cn } from "../../lib/utils";

export interface SpectrumAnalyzerProps {
  className?: string;
  width?: number;
  height?: number;
  frequencyData?: Uint8Array | Float32Array | null;
  sampleRate?: number;
  fftSize?: number;
  updateRate?: number;
  showLabels?: boolean;
  showGrid?: boolean;
  showPeaks?: boolean;
  showFrequencies?: boolean;
  logScale?: boolean;
  smoothing?: number;
  colorScheme?: "classic" | "rainbow" | "fire" | "ocean";
  disabled?: boolean;
  onPeakDetected?: (frequency: number, amplitude: number) => void;
}

export function SpectrumAnalyzer({
  className,
  width = 400,
  height = 200,
  frequencyData = null,
  sampleRate = 44100,
  fftSize = 2048,
  updateRate = 60,
  showLabels = true,
  showGrid = true,
  showPeaks = true,
  showFrequencies = true,
  logScale = true,
  smoothing = 0.8,
  colorScheme = "classic",
  disabled = false,
  onPeakDetected,
}: SpectrumAnalyzerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [peaks, setPeaks] = useState<
    { frequency: number; amplitude: number }[]
  >([]);
  const [smoothedData, setSmoothedData] = useState<number[]>([]);
  const previousDataRef = useRef<number[]>([]);

  // Generate color based on amplitude and color scheme
  const getColor = useCallback(
    (amplitude: number, colorScheme: string): string => {
      const normalizedAmplitude = Math.min(amplitude / 255, 1);

      switch (colorScheme) {
        case "rainbow":
          const hue = normalizedAmplitude * 240; // 0 to 240 (blue to red)
          return `hsl(${hue}, 100%, 50%)`;

        case "fire":
          if (normalizedAmplitude < 0.33) return "#ff0000";
          if (normalizedAmplitude < 0.66) return "#ff8800";
          return "#ffff00";

        case "ocean":
          if (normalizedAmplitude < 0.33) return "#0066cc";
          if (normalizedAmplitude < 0.66) return "#00ccff";
          return "#ffffff";

        default: // classic
          if (normalizedAmplitude < 0.33) return "#10b981"; // green
          if (normalizedAmplitude < 0.66) return "#f59e0b"; // yellow
          return "#ef4444"; // red
      }
    },
    []
  );

  // Convert frequency bin to actual frequency
  const binToFrequency = useCallback(
    (bin: number): number => {
      return (bin * sampleRate) / fftSize;
    },
    [sampleRate, fftSize]
  );

  // Convert frequency to x position (log scale)
  const frequencyToX = useCallback(
    (frequency: number, canvasWidth: number): number => {
      if (!logScale) {
        return (frequency / (sampleRate / 2)) * canvasWidth;
      }

      const minFreq = 20; // 20 Hz
      const maxFreq = sampleRate / 2; // Nyquist frequency
      const logMin = Math.log10(minFreq);
      const logMax = Math.log10(maxFreq);
      const logFreq = Math.log10(frequency);

      return ((logFreq - logMin) / (logMax - logMin)) * canvasWidth;
    },
    [logScale, sampleRate]
  );

  // Detect peaks in frequency data
  const detectPeaks = useCallback(
    (data: number[]): { frequency: number; amplitude: number }[] => {
      const detectedPeaks: { frequency: number; amplitude: number }[] = [];
      const threshold = 0.7; // Minimum amplitude for peak detection
      const minDistance = 3; // Minimum distance between peaks

      for (let i = 1; i < data.length - 1; i++) {
        const current = data[i];
        const prev = data[i - 1];
        const next = data[i + 1];

        // Check if this is a local maximum above threshold
        if (current > prev && current > next && current > threshold * 255) {
          // Check distance from previous peaks
          const frequency = binToFrequency(i);
          const tooClose = detectedPeaks.some(
            peak => Math.abs(peak.frequency - frequency) < minDistance
          );

          if (!tooClose) {
            detectedPeaks.push({ frequency, amplitude: current });
          }
        }
      }

      return detectedPeaks
        .sort((a, b) => b.amplitude - a.amplitude)
        .slice(0, 5); // Top 5 peaks
    },
    [binToFrequency]
  );

  // Smooth frequency data
  const smoothData = useCallback(
    (newData: number[]): number[] => {
      if (previousDataRef.current.length === 0) {
        return newData;
      }

      return newData.map((value, index) => {
        const previous = previousDataRef.current[index] || 0;
        return value * (1 - smoothing) + previous * smoothing;
      });
    },
    [smoothing]
  );

  // Draw the spectrum analyzer
  const drawSpectrum = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      canvasWidth: number,
      canvasHeight: number
    ) => {
      // Clear canvas
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      // Draw background
      ctx.fillStyle = "#1a1a1a";
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      // Draw grid
      if (showGrid) {
        ctx.strokeStyle = "#333333";
        ctx.lineWidth = 1;

        // Horizontal grid lines (amplitude)
        for (let i = 0; i <= 10; i++) {
          const y = (i / 10) * canvasHeight;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvasWidth, y);
          ctx.stroke();
        }

        // Vertical grid lines (frequency)
        const frequencies = [
          20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000,
        ];
        frequencies.forEach(freq => {
          const x = frequencyToX(freq, canvasWidth);
          if (x >= 0 && x <= canvasWidth) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvasHeight);
            ctx.stroke();
          }
        });
      }

      // Draw frequency data
      if (smoothedData.length > 0) {
        ctx.beginPath();
        ctx.moveTo(0, canvasHeight);

        for (let i = 0; i < smoothedData.length; i++) {
          const amplitude = smoothedData[i];
          const frequency = binToFrequency(i);
          const x = frequencyToX(frequency, canvasWidth);
          const y = canvasHeight - (amplitude / 255) * canvasHeight;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.lineTo(canvasWidth, canvasHeight);
        ctx.closePath();

        // Create gradient fill
        const gradient = ctx.createLinearGradient(0, canvasHeight, 0, 0);
        gradient.addColorStop(0, "rgba(0, 0, 0, 0)");
        gradient.addColorStop(1, "rgba(59, 130, 246, 0.3)");

        ctx.fillStyle = gradient;
        ctx.fill();

        // Draw line
        ctx.strokeStyle = "#3b82f6";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Draw peaks
      if (showPeaks && peaks.length > 0) {
        peaks.forEach((peak, index) => {
          const x = frequencyToX(peak.frequency, canvasWidth);
          const y = canvasHeight - (peak.amplitude / 255) * canvasHeight;

          // Draw peak marker
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, 2 * Math.PI);
          ctx.fill();

          // Draw peak label
          if (showFrequencies) {
            ctx.fillStyle = "#ffffff";
            ctx.font = "10px monospace";
            ctx.textAlign = "center";
            ctx.fillText(`${peak.frequency.toFixed(0)} Hz`, x, y - 8);
          }
        });
      }

      // Draw frequency labels
      if (showFrequencies) {
        ctx.fillStyle = "#888888";
        ctx.font = "10px monospace";
        ctx.textAlign = "center";

        const frequencies = [
          20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000,
        ];
        frequencies.forEach(freq => {
          const x = frequencyToX(freq, canvasWidth);
          if (x >= 0 && x <= canvasWidth) {
            ctx.fillText(
              freq < 1000 ? `${freq} Hz` : `${freq / 1000} kHz`,
              x,
              canvasHeight - 5
            );
          }
        });
      }

      // Draw amplitude labels
      if (showLabels) {
        ctx.fillStyle = "#888888";
        ctx.font = "10px monospace";
        ctx.textAlign = "right";

        for (let i = 0; i <= 10; i++) {
          const y = (i / 10) * canvasHeight;
          const db = -60 + (i / 10) * 60;
          ctx.fillText(`${db} dB`, canvasWidth - 5, y + 3);
        }
      }
    },
    [
      showGrid,
      showPeaks,
      showFrequencies,
      showLabels,
      frequencyToX,
      binToFrequency,
      smoothedData,
      peaks,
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
        // Process frequency data
        if (frequencyData) {
          const newData = Array.from(frequencyData);
          const smoothed = smoothData(newData);
          setSmoothedData(smoothed);
          previousDataRef.current = smoothed;

          // Detect peaks
          const detectedPeaks = detectPeaks(smoothed);
          setPeaks(detectedPeaks);

          // Notify parent of peaks
          if (onPeakDetected && detectedPeaks.length > 0) {
            const topPeak = detectedPeaks[0];
            onPeakDetected(topPeak.frequency, topPeak.amplitude);
          }
        }

        // Draw spectrum
        drawSpectrum(ctx, width, height);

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
    frequencyData,
    updateRate,
    isActive,
    smoothData,
    detectPeaks,
    drawSpectrum,
    onPeakDetected,
  ]);

  const toggleAnalyzer = () => {
    setIsActive(!isActive);
  };

  return (
    <div className={cn("flex flex-col space-y-3", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">Spectrum Analyzer</h3>
        <button
          onClick={toggleAnalyzer}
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
          className="border border-gray-200 rounded-md bg-gray-900"
          style={{ width, height }}
        />

        {/* Overlay info */}
        <div className="absolute top-2 left-2 text-xs text-white bg-black/60 px-2 py-1 rounded">
          <div>Sample Rate: {sampleRate} Hz</div>
          <div>FFT Size: {fftSize}</div>
          <div>Peaks: {peaks.length}</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setIsActive(!isActive)}
          className={cn(
            "px-2 py-1 text-xs rounded transition-colors",
            isActive ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"
          )}
        >
          {isActive ? "Running" : "Stopped"}
        </button>

        <button
          onClick={() => setPeaks([])}
          className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors"
        >
          Clear Peaks
        </button>
      </div>

      {/* Peak list */}
      {peaks.length > 0 && (
        <div className="text-xs text-gray-600 space-y-1">
          <div className="font-medium">Detected Peaks:</div>
          {peaks.map((peak, index) => (
            <div key={index} className="flex justify-between">
              <span>{peak.frequency.toFixed(1)} Hz</span>
              <span>{peak.amplitude.toFixed(0)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
