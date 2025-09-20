"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { cn } from "../../lib/utils";

export interface AudioMeterProps {
  className?: string;
  value?: number;
  peakValue?: number;
  rmsValue?: number;
  min?: number;
  max?: number;
  orientation?: "horizontal" | "vertical";
  type?: "peak" | "rms" | "both";
  showLabels?: boolean;
  showValues?: boolean;
  showDecibel?: boolean;
  showPeakHold?: boolean;
  peakHoldTime?: number;
  disabled?: boolean;
}

export function AudioMeter({
  className,
  value = 0,
  peakValue = 0,
  rmsValue = 0,
  min = 0,
  max = 1,
  orientation = "vertical",
  type = "both",
  showLabels = true,
  showValues = true,
  showDecibel = true,
  showPeakHold = true,
  peakHoldTime = 1000,
  disabled = false,
}: AudioMeterProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const [displayPeak, setDisplayPeak] = useState(peakValue);
  const [displayRms, setDisplayRms] = useState(rmsValue);
  const [peakHold, setPeakHold] = useState(peakValue);
  const peakHoldTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Update display values
  useEffect(() => {
    setDisplayValue(value);
    setDisplayPeak(peakValue);
    setDisplayRms(rmsValue);

    // Update peak hold
    if (peakValue > peakHold) {
      setPeakHold(peakValue);

      // Clear existing timeout
      if (peakHoldTimeoutRef.current) {
        clearTimeout(peakHoldTimeoutRef.current);
      }

      // Set new timeout to reset peak hold
      peakHoldTimeoutRef.current = setTimeout(() => {
        setPeakHold(peakValue);
      }, peakHoldTime);
    }
  }, [value, peakValue, rmsValue, peakHold, peakHoldTime]);

  // Convert linear value to decibels
  const linearToDecibel = useCallback((linear: number): number => {
    if (linear <= 0) return -Infinity;
    return 20 * Math.log10(linear);
  }, []);

  // Format decibel value for display
  const formatDecibel = useCallback((db: number): string => {
    if (db === -Infinity) return "-∞ dB";
    return `${db.toFixed(1)} dB`;
  }, []);

  // Format linear value for display
  const formatLinear = useCallback((val: number): string => {
    return `${(val * 100).toFixed(1)}%`;
  }, []);

  // Get color based on level
  const getLevelColor = useCallback(
    (level: number): string => {
      const percentage = (level - min) / (max - min);

      if (percentage < 0.6) return "bg-green-500";
      if (percentage < 0.8) return "bg-yellow-500";
      if (percentage < 0.95) return "bg-orange-500";
      return "bg-red-500";
    },
    [min, max]
  );

  // Get level zone
  const getLevelZone = useCallback(
    (level: number): string => {
      const percentage = (level - min) / (max - min);

      if (percentage < 0.6) return "Safe";
      if (percentage < 0.8) return "Warning";
      if (percentage < 0.95) return "High";
      return "Over";
    },
    [min, max]
  );

  // Render horizontal meter
  const renderHorizontalMeter = useCallback(
    () => (
      <div className="flex flex-col space-y-2">
        {/* Peak meter */}
        {type === "peak" || type === "both" ? (
          <div className="space-y-1">
            {showLabels && (
              <div className="flex justify-between text-xs text-gray-600">
                <span>Peak</span>
                {showValues && (
                  <span>
                    {showDecibel
                      ? formatDecibel(linearToDecibel(displayPeak))
                      : formatLinear(displayPeak)}
                  </span>
                )}
              </div>
            )}
            <div className="relative h-4 bg-gray-200 rounded overflow-hidden">
              <div
                className={cn(
                  "h-full transition-all duration-75",
                  getLevelColor(displayPeak)
                )}
                style={{
                  width: `${((displayPeak - min) / (max - min)) * 100}%`,
                }}
              />
              {showPeakHold && (
                <div
                  className="absolute top-0 h-full w-0.5 bg-red-600 opacity-60"
                  style={{ left: `${((peakHold - min) / (max - min)) * 100}%` }}
                />
              )}
            </div>
          </div>
        ) : null}

        {/* RMS meter */}
        {type === "rms" || type === "both" ? (
          <div className="space-y-1">
            {showLabels && (
              <div className="flex justify-between text-xs text-gray-600">
                <span>RMS</span>
                {showValues && (
                  <span>
                    {showDecibel
                      ? formatDecibel(linearToDecibel(displayRms))
                      : formatLinear(displayRms)}
                  </span>
                )}
              </div>
            )}
            <div className="relative h-4 bg-gray-200 rounded overflow-hidden">
              <div
                className={cn(
                  "h-full transition-all duration-75",
                  getLevelColor(displayRms)
                )}
                style={{
                  width: `${((displayRms - min) / (max - min)) * 100}%`,
                }}
              />
            </div>
          </div>
        ) : null}

        {/* Current level meter */}
        <div className="space-y-1">
          {showLabels && (
            <div className="flex justify-between text-xs text-gray-600">
              <span>Level</span>
              {showValues && (
                <span>
                  {showDecibel
                    ? formatDecibel(linearToDecibel(displayValue))
                    : formatLinear(displayValue)}
                </span>
              )}
            </div>
          )}
          <div className="relative h-6 bg-gray-200 rounded overflow-hidden">
            <div
              className={cn(
                "h-full transition-all duration-75",
                getLevelColor(displayValue)
              )}
              style={{
                width: `${((displayValue - min) / (max - min)) * 100}%`,
              }}
            />
            {showPeakHold && (
              <div
                className="absolute top-0 h-full w-0.5 bg-red-600 opacity-60"
                style={{ left: `${((peakHold - min) / (max - min)) * 100}%` }}
              />
            )}
          </div>
          <div className="text-xs text-gray-500">
            Zone: {getLevelZone(displayValue)}
          </div>
        </div>
      </div>
    ),
    [
      type,
      showLabels,
      showValues,
      showDecibel,
      showPeakHold,
      displayPeak,
      displayRms,
      displayValue,
      peakHold,
      formatDecibel,
      formatLinear,
      linearToDecibel,
      getLevelColor,
      getLevelZone,
      min,
      max,
    ]
  );

  // Render vertical meter
  const renderVerticalMeter = useCallback(
    () => (
      <div className="flex space-x-3">
        {/* Peak meter */}
        {type === "peak" || type === "both" ? (
          <div className="flex flex-col items-center space-y-2">
            {showLabels && (
              <div className="text-xs text-gray-600 transform -rotate-90 whitespace-nowrap">
                Peak
              </div>
            )}
            <div className="relative w-4 h-32 bg-gray-200 rounded overflow-hidden">
              <div
                className={cn(
                  "w-full transition-all duration-75 absolute bottom-0",
                  getLevelColor(displayPeak)
                )}
                style={{
                  height: `${((displayPeak - min) / (max - min)) * 100}%`,
                }}
              />
              {showPeakHold && (
                <div
                  className="absolute w-full h-0.5 bg-red-600 opacity-60"
                  style={{
                    bottom: `${((peakHold - min) / (max - min)) * 100}%`,
                  }}
                />
              )}
            </div>
            {showValues && (
              <div className="text-xs text-gray-600 transform -rotate-90 whitespace-nowrap">
                {showDecibel
                  ? formatDecibel(linearToDecibel(displayPeak))
                  : formatLinear(displayPeak)}
              </div>
            )}
          </div>
        ) : null}

        {/* RMS meter */}
        {type === "rms" || type === "both" ? (
          <div className="flex flex-col items-center space-y-2">
            {showLabels && (
              <div className="text-xs text-gray-600 transform -rotate-90 whitespace-nowrap">
                RMS
              </div>
            )}
            <div className="relative w-4 h-32 bg-gray-200 rounded overflow-hidden">
              <div
                className={cn(
                  "w-full transition-all duration-75 absolute bottom-0",
                  getLevelColor(displayRms)
                )}
                style={{
                  height: `${((displayRms - min) / (max - min)) * 100}%`,
                }}
              />
            </div>
            {showValues && (
              <div className="text-xs text-gray-600 transform -rotate-90 whitespace-nowrap">
                {showDecibel
                  ? formatDecibel(linearToDecibel(displayRms))
                  : formatLinear(displayRms)}
              </div>
            )}
          </div>
        ) : null}

        {/* Current level meter */}
        <div className="flex flex-col items-center space-y-2">
          {showLabels && (
            <div className="text-xs text-gray-600 transform -rotate-90 whitespace-nowrap">
              Level
            </div>
          )}
          <div className="relative w-6 h-32 bg-gray-200 rounded overflow-hidden">
            <div
              className={cn(
                "w-full transition-all duration-75 absolute bottom-0",
                getLevelColor(displayValue)
              )}
              style={{
                height: `${((displayValue - min) / (max - min)) * 100}%`,
              }}
            />
            {showPeakHold && (
              <div
                className="absolute w-full h-0.5 bg-red-600 opacity-60"
                style={{ bottom: `${((peakHold - min) / (max - min)) * 100}%` }}
              />
            )}
          </div>
          {showValues && (
            <div className="text-xs text-gray-600 transform -rotate-90 whitespace-nowrap">
              {showDecibel
                ? formatDecibel(linearToDecibel(displayValue))
                : formatLinear(displayValue)}
            </div>
          )}
        </div>

        {/* Zone indicator */}
        <div className="flex flex-col justify-center">
          <div className="text-xs text-gray-500 text-center">
            {getLevelZone(displayValue)}
          </div>
        </div>
      </div>
    ),
    [
      type,
      showLabels,
      showValues,
      showDecibel,
      showPeakHold,
      displayPeak,
      displayRms,
      displayValue,
      peakHold,
      formatDecibel,
      formatLinear,
      linearToDecibel,
      getLevelColor,
      getLevelZone,
      min,
      max,
    ]
  );

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (peakHoldTimeoutRef.current) {
        clearTimeout(peakHoldTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div
      className={cn(
        "flex flex-col space-y-2",
        orientation === "vertical" && "flex-row space-y-0 space-x-2",
        disabled && "opacity-50 pointer-events-none",
        className
      )}
    >
      <div className="flex items-center justify-between">
        {showLabels && (
          <label className="text-sm font-medium text-gray-700">
            Audio Level Meter
          </label>
        )}
        <div className="text-xs text-gray-500">{showDecibel ? "dB" : "%"}</div>
      </div>

      {orientation === "horizontal"
        ? renderHorizontalMeter()
        : renderVerticalMeter()}

      {/* Level scale */}
      <div
        className={cn(
          "flex justify-between text-xs text-gray-400",
          orientation === "vertical" && "flex-col space-y-1"
        )}
      >
        <span>{showDecibel ? "-∞ dB" : "0%"}</span>
        <span>{showDecibel ? "-12 dB" : "25%"}</span>
        <span>{showDecibel ? "-6 dB" : "50%"}</span>
        <span>{showDecibel ? "-3 dB" : "75%"}</span>
        <span>{showDecibel ? "0 dB" : "100%"}</span>
      </div>
    </div>
  );
}
