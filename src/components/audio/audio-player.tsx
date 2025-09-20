"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Slider } from "../ui/slider";

export interface AudioPlayerProps {
  className?: string;
  src?: string;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  volume?: number;
  playbackRate?: number;
  showControls?: boolean;
  showProgress?: boolean;
  showTime?: boolean;
  showVolume?: boolean;
  showPlaybackRate?: boolean;
  disabled?: boolean;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onVolumeChange?: (volume: number) => void;
  onPlaybackRateChange?: (rate: number) => void;
}

export function AudioPlayer({
  className,
  src,
  autoPlay = false,
  loop = false,
  muted = false,
  volume = 1,
  playbackRate = 1,
  showControls = true,
  showProgress = true,
  showTime = true,
  showVolume = true,
  showPlaybackRate = true,
  disabled = false,
  onPlay,
  onPause,
  onEnded,
  onTimeUpdate,
  onVolumeChange,
  onPlaybackRateChange,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentVolume, setCurrentVolume] = useState(volume);
  const [currentPlaybackRate, setCurrentPlaybackRate] = useState(playbackRate);
  const [error, setError] = useState<string | null>(null);

  // Format time for display
  const formatTime = useCallback((time: number): string => {
    if (isNaN(time)) return "0:00";

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  }, []);

  // Handle play/pause
  const handlePlayPause = useCallback(async () => {
    if (!audioRef.current || disabled) return;

    try {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
        onPause?.();
      } else {
        await audioRef.current.play();
        setIsPlaying(true);
        onPlay?.();
      }
    } catch (err) {
      console.error("Playback error:", err);
      setError("Playback failed");
      setIsPlaying(false);
    }
  }, [isPlaying, disabled, onPlay, onPause]);

  // Handle stop
  const handleStop = useCallback(() => {
    if (!audioRef.current) return;

    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    setIsPlaying(false);
    setCurrentTime(0);
    onPause?.();
  }, [onPause]);

  // Handle seek
  const handleSeek = useCallback((newTime: number) => {
    if (!audioRef.current) return;

    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  }, []);

  // Handle volume change
  const handleVolumeChange = useCallback(
    (newVolume: number) => {
      if (!audioRef.current) return;

      const volumeValue = newVolume / 100;
      audioRef.current.volume = volumeValue;
      setCurrentVolume(volumeValue);
      onVolumeChange?.(volumeValue);
    },
    [onVolumeChange]
  );

  // Handle playback rate change
  const handlePlaybackRateChange = useCallback(
    (newRate: number) => {
      if (!audioRef.current) return;

      audioRef.current.playbackRate = newRate;
      setCurrentPlaybackRate(newRate);
      onPlaybackRateChange?.(newRate);
    },
    [onPlaybackRateChange]
  );

  // Handle fast forward
  const handleFastForward = useCallback(() => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.min(
      audioRef.current.currentTime + 10,
      duration
    );
  }, [duration]);

  // Handle rewind
  const handleRewind = useCallback(() => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.max(
      audioRef.current.currentTime - 10,
      0
    );
  }, []);

  // Audio event handlers
  const handleLoadedMetadata = useCallback(() => {
    if (!audioRef.current) return;
    setDuration(audioRef.current.duration);
    setIsLoading(false);
    setError(null);
  }, []);

  const handleTimeUpdate = useCallback(() => {
    if (!audioRef.current) return;
    const time = audioRef.current.currentTime;
    setCurrentTime(time);
    onTimeUpdate?.(time, duration);
  }, [duration, onTimeUpdate]);

  const handleEnded = useCallback(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    onEnded?.();
  }, [onEnded]);

  const handleLoadStart = useCallback(() => {
    setIsLoading(true);
    setError(null);
  }, []);

  const handleError = useCallback(() => {
    setIsLoading(false);
    setIsPlaying(false);
    setError("Failed to load audio");
  }, []);

  // Update audio element properties when props change
  useEffect(() => {
    if (!audioRef.current) return;

    audioRef.current.volume = currentVolume;
    audioRef.current.playbackRate = currentPlaybackRate;
    audioRef.current.loop = loop;
    audioRef.current.muted = muted;
  }, [currentVolume, currentPlaybackRate, loop, muted]);

  // Playback rate options
  const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 2];

  return (
    <div className={cn("flex flex-col space-y-3", className)}>
      {/* Audio element */}
      <audio
        ref={audioRef}
        src={src}
        autoPlay={autoPlay}
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onLoadStart={handleLoadStart}
        onError={handleError}
        preload="metadata"
      />

      {/* Error display */}
      {error && (
        <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}

      {/* Progress bar */}
      {showProgress && (
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Slider
              value={[currentTime]}
              onValueChange={([value]) => handleSeek(value ?? 0)}
              min={0}
              max={duration || 100}
              step={0.1}
              disabled={disabled || isLoading || !duration}
              className="flex-1"
            />
          </div>

          {showTime && (
            <div className="flex justify-between text-xs text-gray-600">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          )}
        </div>
      )}

      {/* Main controls */}
      {showControls && (
        <div className="flex items-center justify-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRewind}
            disabled={disabled || isLoading}
            className="p-2"
          >
            <span className="sr-only">Rewind 10s</span>⏪
          </Button>

          <Button
            variant="default"
            size="sm"
            onClick={handlePlayPause}
            disabled={disabled || isLoading || !src}
            className="px-4"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : isPlaying ? (
              "⏸"
            ) : (
              "▶"
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleStop}
            disabled={disabled || isLoading || !isPlaying}
            className="p-2"
          >
            <span className="sr-only">Stop</span>⏹
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleFastForward}
            disabled={disabled || isLoading}
            className="p-2"
          >
            <span className="sr-only">Fast forward 10s</span>⏩
          </Button>
        </div>
      )}

      {/* Volume control */}
      {showVolume && (
        <div className="flex items-center space-x-3">
          <span className="text-sm text-gray-600 min-w-[40px]">Vol</span>
          <Slider
            value={[currentVolume * 100]}
            onValueChange={([value]) => handleVolumeChange(value ?? 0)}
            min={0}
            max={100}
            step={1}
            disabled={disabled}
            className="flex-1"
          />
          <span className="text-sm text-gray-600 min-w-[40px]">
            {Math.round(currentVolume * 100)}%
          </span>
        </div>
      )}

      {/* Playback rate control */}
      {showPlaybackRate && (
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">Speed:</span>
          <div className="flex space-x-1">
            {playbackRates.map(rate => (
              <Button
                key={rate}
                variant={currentPlaybackRate === rate ? "default" : "outline"}
                size="sm"
                onClick={() => handlePlaybackRateChange(rate)}
                disabled={disabled}
                className="px-2 py-1 text-xs"
              >
                {rate}x
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* File info */}
      {src && (
        <div className="text-xs text-gray-500 space-y-1">
          <div className="truncate">
            <strong>File:</strong> {src.split("/").pop()}
          </div>
          <div className="flex justify-between">
            <span>
              <strong>Duration:</strong> {formatTime(duration)}
            </span>
            <span>
              <strong>Rate:</strong> {currentPlaybackRate}x
            </span>
          </div>
          <div className="flex justify-between">
            <span>
              <strong>Volume:</strong> {Math.round(currentVolume * 100)}%
            </span>
            <span>
              <strong>Loop:</strong> {loop ? "On" : "Off"}
            </span>
          </div>
        </div>
      )}

      {/* Status indicator */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-2">
          <div
            className={cn(
              "w-2 h-2 rounded-full",
              isLoading
                ? "bg-yellow-500"
                : error
                  ? "bg-red-500"
                  : isPlaying
                    ? "bg-green-500"
                    : "bg-gray-400"
            )}
          />
          <span>
            {isLoading
              ? "Loading..."
              : error
                ? "Error"
                : isPlaying
                  ? "Playing"
                  : "Stopped"}
          </span>
        </div>

        {!disabled && src && (
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-1">
              <input
                type="checkbox"
                checked={loop}
                onChange={e => {
                  if (audioRef.current) {
                    audioRef.current.loop = e.target.checked;
                  }
                }}
                className="rounded"
              />
              <span>Loop</span>
            </label>
            <label className="flex items-center space-x-1">
              <input
                type="checkbox"
                checked={muted}
                onChange={e => {
                  if (audioRef.current) {
                    audioRef.current.muted = e.target.checked;
                  }
                }}
                className="rounded"
              />
              <span>Mute</span>
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
