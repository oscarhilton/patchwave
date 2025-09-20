"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";

export interface AudioRecorderProps {
  className?: string;
  mimeType?: string;
  audioBitsPerSecond?: number;
  videoBitsPerSecond?: number;
  bitsPerSecond?: number;
  sampleRate?: number;
  channelCount?: number;
  echoCancellation?: boolean;
  noiseSuppression?: boolean;
  autoGainControl?: boolean;
  showControls?: boolean;
  showLevel?: boolean;
  showTimer?: boolean;
  maxDuration?: number; // in seconds
  disabled?: boolean;
  onRecordingStart?: () => void;
  onRecordingStop?: () => void;
  onRecordingPause?: () => void;
  onRecordingResume?: () => void;
  onDataAvailable?: (audioBlob: Blob) => void;
  onRecordingComplete?: (audioBlob: Blob, duration: number) => void;
  onError?: (error: string) => void;
}

export function AudioRecorder({
  className,
  mimeType = "audio/webm;codecs=opus",
  audioBitsPerSecond = 128000,
  videoBitsPerSecond,
  bitsPerSecond,
  sampleRate = 44100,
  channelCount = 1,
  echoCancellation = true,
  noiseSuppression = true,
  autoGainControl = true,
  showControls = true,
  showLevel = true,
  showTimer = true,
  maxDuration = 300, // 5 minutes
  disabled = false,
  onRecordingStart,
  onRecordingStop,
  onRecordingPause,
  onRecordingResume,
  onDataAvailable,
  onRecordingComplete,
  onError,
}: AudioRecorderProps) {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const animationRef = useRef<number | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isPermissionGranted, setIsPermissionGranted] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);

  // Format time for display
  const formatTime = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }, []);

  // Request microphone permission and setup
  const initializeRecorder = useCallback(async () => {
    try {
      setIsInitializing(true);
      setError(null);

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate,
          channelCount,
          echoCancellation,
          noiseSuppression,
          autoGainControl,
        },
        video: false,
      });

      streamRef.current = stream;
      setIsPermissionGranted(true);

      // Create audio context for level monitoring
      if (showLevel) {
        const audioContext = new AudioContext();
        const analyser = audioContext.createAnalyser();
        const source = audioContext.createMediaStreamSource(stream);

        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.8;
        source.connect(analyser);

        audioContextRef.current = audioContext;
        analyserRef.current = analyser;

        // Start level monitoring
        const monitorLevel = () => {
          if (!analyser || !isRecording) return;

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          analyser.getByteFrequencyData(dataArray);

          // Calculate RMS level
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += (dataArray[i] ?? 0) * (dataArray[i] ?? 0);
          }
          const rms = Math.sqrt(sum / dataArray.length) / 255;
          setAudioLevel(rms);

          animationRef.current = requestAnimationFrame(monitorLevel);
        };

        if (isRecording) {
          monitorLevel();
        }
      }

      // Create MediaRecorder
      const options: MediaRecorderOptions = {
        mimeType,
        ...(audioBitsPerSecond !== undefined && { audioBitsPerSecond }),
        ...(videoBitsPerSecond !== undefined && { videoBitsPerSecond }),
        ...(bitsPerSecond !== undefined && { bitsPerSecond }),
      };

      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;

      // Setup MediaRecorder event handlers
      mediaRecorder.ondataavailable = event => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
          onDataAvailable?.(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: mimeType });
        onRecordingComplete?.(audioBlob, recordingTime);
        chunksRef.current = [];
      };

      mediaRecorder.onerror = event => {
        const errorMsg = `Recording error: ${event.error}`;
        setError(errorMsg);
        onError?.(errorMsg);
      };

      console.log("Audio recorder initialized successfully");
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to initialize recorder";
      setError(errorMsg);
      onError?.(errorMsg);
      console.error("Failed to initialize audio recorder:", err);
    } finally {
      setIsInitializing(false);
    }
  }, [
    mimeType,
    audioBitsPerSecond,
    videoBitsPerSecond,
    bitsPerSecond,
    sampleRate,
    channelCount,
    echoCancellation,
    noiseSuppression,
    autoGainControl,
    showLevel,
    isRecording,
    recordingTime,
    onDataAvailable,
    onRecordingComplete,
    onError,
  ]);

  // Start recording
  const startRecording = useCallback(async () => {
    if (!mediaRecorderRef.current || isRecording || disabled) return;

    try {
      if (!isPermissionGranted) {
        await initializeRecorder();
        if (!mediaRecorderRef.current) return;
      }

      chunksRef.current = [];
      setRecordingTime(0);
      setError(null);

      mediaRecorderRef.current.start(100); // Collect data every 100ms
      setIsRecording(true);
      setIsPaused(false);
      onRecordingStart?.();

      // Start timer
      const timer = setInterval(() => {
        setRecordingTime(prev => {
          const newTime = prev + 0.1;
          if (maxDuration && newTime >= maxDuration) {
            stopRecording();
            clearInterval(timer);
            return maxDuration;
          }
          return newTime;
        });
      }, 100);

      // Store timer reference for cleanup
      (mediaRecorderRef.current as any).timer = timer;
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to start recording";
      setError(errorMsg);
      onError?.(errorMsg);
    }
  }, [
    isRecording,
    disabled,
    isPermissionGranted,
    initializeRecorder,
    maxDuration,
    onRecordingStart,
    onError,
  ]);

  // Stop recording
  const stopRecording = useCallback(() => {
    if (!mediaRecorderRef.current || !isRecording) return;

    try {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      onRecordingStop?.();

      // Clear timer
      if ((mediaRecorderRef.current as any).timer) {
        clearInterval((mediaRecorderRef.current as any).timer);
      }

      // Stop level monitoring
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to stop recording";
      setError(errorMsg);
      onError?.(errorMsg);
    }
  }, [isRecording, onRecordingStop, onError]);

  // Pause recording
  const pauseRecording = useCallback(() => {
    if (!mediaRecorderRef.current || !isRecording || isPaused) return;

    try {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      onRecordingPause?.();
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to pause recording";
      setError(errorMsg);
      onError?.(errorMsg);
    }
  }, [isRecording, isPaused, onRecordingPause, onError]);

  // Resume recording
  const resumeRecording = useCallback(() => {
    if (!mediaRecorderRef.current || !isRecording || !isPaused) return;

    try {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      onRecordingResume?.();
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to resume recording";
      setError(errorMsg);
      onError?.(errorMsg);
    }
  }, [isRecording, isPaused, onRecordingResume, onError]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Auto-stop at max duration
  useEffect(() => {
    if (maxDuration && recordingTime >= maxDuration && isRecording) {
      stopRecording();
    }
  }, [maxDuration, recordingTime, isRecording, stopRecording]);

  // Level monitoring effect
  useEffect(() => {
    if (showLevel && isRecording && !isPaused && analyserRef.current) {
      const monitorLevel = () => {
        if (!analyserRef.current || !isRecording) return;

        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);

        // Calculate RMS level
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += (dataArray[i] ?? 0) * (dataArray[i] ?? 0);
        }
        const rms = Math.sqrt(sum / dataArray.length) / 255;
        setAudioLevel(rms);

        animationRef.current = requestAnimationFrame(monitorLevel);
      };

      monitorLevel();
    }
  }, [showLevel, isRecording, isPaused]);

  return (
    <div className={cn("flex flex-col space-y-3", className)}>
      {/* Error display */}
      {error && (
        <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}

      {/* Audio level meter */}
      {showLevel && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Audio Level</span>
            <span className="text-gray-500">
              {Math.round(audioLevel * 100)}%
            </span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full transition-all duration-100",
                audioLevel > 0.8
                  ? "bg-red-500"
                  : audioLevel > 0.6
                    ? "bg-yellow-500"
                    : audioLevel > 0.3
                      ? "bg-green-500"
                      : "bg-gray-400"
              )}
              style={{ width: `${audioLevel * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Timer */}
      {showTimer && (
        <div className="text-center">
          <div
            className={cn(
              "text-2xl font-mono font-bold",
              isRecording ? "text-red-600" : "text-gray-600"
            )}
          >
            {formatTime(recordingTime)}
          </div>
          {maxDuration && (
            <div className="text-xs text-gray-500">
              Max: {formatTime(maxDuration)}
            </div>
          )}
        </div>
      )}

      {/* Progress bar */}
      {maxDuration && (
        <Progress
          value={(recordingTime / maxDuration) * 100}
          className="w-full"
        />
      )}

      {/* Controls */}
      {showControls && (
        <div className="flex items-center justify-center space-x-2">
          {!isRecording ? (
            <Button
              variant="default"
              size="sm"
              onClick={startRecording}
              disabled={disabled || isInitializing}
              className="px-6"
            >
              {isInitializing ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span className="mr-2">●</span>
                  Record
                </>
              )}
            </Button>
          ) : (
            <>
              {!isPaused ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={pauseRecording}
                  disabled={disabled}
                  className="px-4"
                >
                  ⏸ Pause
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resumeRecording}
                  disabled={disabled}
                  className="px-4"
                >
                  ▶ Resume
                </Button>
              )}

              <Button
                variant="destructive"
                size="sm"
                onClick={stopRecording}
                disabled={disabled}
                className="px-4"
              >
                ⏹ Stop
              </Button>
            </>
          )}
        </div>
      )}

      {/* Status and info */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-2">
          <div
            className={cn(
              "w-2 h-2 rounded-full",
              isInitializing
                ? "bg-yellow-500"
                : error
                  ? "bg-red-500"
                  : isRecording
                    ? "bg-red-500 animate-pulse"
                    : isPermissionGranted
                      ? "bg-green-500"
                      : "bg-gray-400"
            )}
          />
          <span>
            {isInitializing
              ? "Initializing..."
              : error
                ? "Error"
                : isRecording
                  ? isPaused
                    ? "Paused"
                    : "Recording"
                  : isPermissionGranted
                    ? "Ready"
                    : "Not initialized"}
          </span>
        </div>

        <div className="flex items-center space-x-4">
          <span>Format: {mimeType.split(";")[0]}</span>
          <span>{sampleRate}Hz</span>
          <span>{channelCount}ch</span>
        </div>
      </div>

      {/* Recording settings */}
      <div className="text-xs text-gray-500 space-y-1">
        <div>
          <strong>Settings:</strong>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>Echo Cancellation: {echoCancellation ? "On" : "Off"}</div>
          <div>Noise Suppression: {noiseSuppression ? "On" : "Off"}</div>
          <div>Auto Gain Control: {autoGainControl ? "On" : "Off"}</div>
          <div>Bitrate: {audioBitsPerSecond / 1000}kbps</div>
        </div>
      </div>
    </div>
  );
}
