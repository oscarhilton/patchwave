"use client";

import React, { useState, useRef, useCallback } from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";

export interface AudioImporterProps {
  className?: string;
  acceptedFormats?: string[];
  maxFileSize?: number; // in bytes
  multiple?: boolean;
  showPreview?: boolean;
  showMetadata?: boolean;
  showWaveform?: boolean;
  disabled?: boolean;
  onFileSelect?: (files: File[]) => void;
  onFileProcess?: (file: File, audioBuffer: AudioBuffer) => void;
  onError?: (error: string) => void;
}

export function AudioImporter({
  className,
  acceptedFormats = [
    "audio/mpeg",
    "audio/wav",
    "audio/ogg",
    "audio/webm",
    "audio/mp4",
  ],
  maxFileSize = 50 * 1024 * 1024, // 50MB
  multiple = false,
  showPreview = true,
  showMetadata = true,
  showWaveform = true,
  disabled = false,
  onFileSelect,
  onFileProcess,
  onError,
}: AudioImporterProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Initialize audio context
  const initializeAudioContext = useCallback(async () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    return audioContextRef.current;
  }, []);

  // Validate file
  const validateFile = useCallback(
    (file: File): string | null => {
      // Check file size
      if (file.size > maxFileSize) {
        return `File size (${(file.size / 1024 / 1024).toFixed(1)}MB) exceeds maximum allowed size (${(maxFileSize / 1024 / 1024).toFixed(1)}MB)`;
      }

      // Check file type
      if (!acceptedFormats.includes(file.type)) {
        return `Unsupported file format: ${file.type}. Accepted formats: ${acceptedFormats.join(", ")}`;
      }

      return null;
    },
    [acceptedFormats, maxFileSize]
  );

  // Process audio file
  const processAudioFile = useCallback(
    async (file: File): Promise<AudioBuffer> => {
      try {
        const audioContext = await initializeAudioContext();
        const arrayBuffer = await file.arrayBuffer();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        return audioBuffer;
      } catch (err) {
        throw new Error(
          `Failed to process audio file: ${err instanceof Error ? err.message : "Unknown error"}`
        );
      }
    },
    [initializeAudioContext]
  );

  // Handle file selection
  const handleFileSelect = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;

      const fileArray = Array.from(files);
      const validFiles: File[] = [];
      const errors: string[] = [];

      // Validate files
      for (const file of fileArray) {
        const validationError = validateFile(file);
        if (validationError) {
          errors.push(`${file.name}: ${validationError}`);
        } else {
          validFiles.push(file);
        }
      }

      if (errors.length > 0) {
        setError(errors.join("; "));
        onError?.(errors.join("; "));
      }

      if (validFiles.length === 0) return;

      setSelectedFiles(validFiles);
      setError(null);
      onFileSelect?.(validFiles);

      // Process files if preview is enabled
      if (showPreview && validFiles.length > 0) {
        setIsProcessing(true);
        setProcessingProgress(0);

        try {
          for (let i = 0; i < validFiles.length; i++) {
            const file = validFiles[i];
            if (!file) continue;
            const audioBuffer = await processAudioFile(file);
            onFileProcess?.(file, audioBuffer);

            setProcessingProgress(((i + 1) / validFiles.length) * 100);
          }
        } catch (err) {
          const errorMsg =
            err instanceof Error ? err.message : "Failed to process files";
          setError(errorMsg);
          onError?.(errorMsg);
        } finally {
          setIsProcessing(false);
          setProcessingProgress(0);
        }
      }
    },
    [
      validateFile,
      showPreview,
      processAudioFile,
      onFileSelect,
      onFileProcess,
      onError,
    ]
  );

  // Handle input change
  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      handleFileSelect(event.target.files);
    },
    [handleFileSelect]
  );

  // Handle drag events
  const handleDragEnter = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!disabled) {
        setDragActive(true);
      }
    },
    [disabled]
  );

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      if (disabled) return;

      const files = e.dataTransfer.files;
      handleFileSelect(files);
    },
    [disabled, handleFileSelect]
  );

  // Open file dialog
  const openFileDialog = useCallback(() => {
    if (disabled) return;
    fileInputRef.current?.click();
  }, [disabled]);

  // Clear files
  const clearFiles = useCallback(() => {
    setSelectedFiles([]);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  // Format file size
  const formatFileSize = useCallback((bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }, []);

  // Format duration
  const formatDuration = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }, []);

  return (
    <div className={cn("flex flex-col space-y-3", className)}>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedFormats.join(",")}
        multiple={multiple}
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled}
      />

      {/* Error display */}
      {error && (
        <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}

      {/* Drop zone */}
      <div
        className={cn(
          "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
          dragActive ? "border-blue-400 bg-blue-50" : "border-gray-300",
          disabled && "opacity-50 cursor-not-allowed",
          !disabled && "cursor-pointer hover:border-gray-400"
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={openFileDialog}
      >
        <div className="flex flex-col items-center space-y-2">
          <div className="text-4xl text-gray-400">🎵</div>
          <div className="text-lg font-medium text-gray-700">
            {dragActive
              ? "Drop audio files here"
              : "Click to select or drag audio files"}
          </div>
          <div className="text-sm text-gray-500">
            Supported formats:{" "}
            {acceptedFormats.map(format => format.split("/")[1]).join(", ")}
          </div>
          <div className="text-xs text-gray-400">
            Max file size: {formatFileSize(maxFileSize)}
            {multiple && " • Multiple files allowed"}
          </div>
        </div>
      </div>

      {/* Processing progress */}
      {isProcessing && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Processing files...</span>
            <span>{Math.round(processingProgress)}%</span>
          </div>
          <Progress value={processingProgress} className="w-full" />
        </div>
      )}

      {/* Selected files preview */}
      {showPreview && selectedFiles.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-gray-700">
              Selected Files ({selectedFiles.length})
            </h4>
            <Button
              variant="outline"
              size="sm"
              onClick={clearFiles}
              disabled={disabled}
            >
              Clear
            </Button>
          </div>

          <div className="space-y-2">
            {selectedFiles.map((file, index) => (
              <FilePreview
                key={`${file.name}-${index}`}
                file={file}
                showMetadata={showMetadata}
                showWaveform={showWaveform}
                formatFileSize={formatFileSize}
                formatDuration={formatDuration}
              />
            ))}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex justify-center space-x-2">
        <Button
          variant="default"
          onClick={openFileDialog}
          disabled={disabled}
          className="px-6"
        >
          {selectedFiles.length > 0 ? "Add More Files" : "Select Files"}
        </Button>

        {selectedFiles.length > 0 && (
          <Button variant="outline" onClick={clearFiles} disabled={disabled}>
            Clear All
          </Button>
        )}
      </div>
    </div>
  );
}

// File preview component
interface FilePreviewProps {
  file: File;
  showMetadata: boolean;
  showWaveform: boolean;
  formatFileSize: (bytes: number) => string;
  formatDuration: (seconds: number) => string;
}

function FilePreview({
  file,
  showMetadata,
  showWaveform,
  formatFileSize,
  formatDuration,
}: FilePreviewProps) {
  const [audioMetadata, setAudioMetadata] = useState<{
    duration?: number;
    sampleRate?: number;
    channels?: number;
  } | null>(null);

  // Load audio metadata
  React.useEffect(() => {
    if (!showMetadata) return;

    const loadMetadata = async () => {
      try {
        const audio = new Audio();
        audio.preload = "metadata";

        return new Promise<{ duration: number }>((resolve, reject) => {
          audio.onloadedmetadata = () => {
            resolve({ duration: audio.duration });
          };
          audio.onerror = reject;
          audio.src = URL.createObjectURL(file);
        });
      } catch (err) {
        console.error("Failed to load audio metadata:", err);
        return null;
      }
    };

    loadMetadata().then(metadata => {
      if (metadata) {
        setAudioMetadata(metadata);
      }
    });
  }, [file, showMetadata]);

  return (
    <div className="p-3 border border-gray-200 rounded-md bg-gray-50">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-gray-900 truncate">
            {file.name}
          </div>

          {showMetadata && (
            <div className="mt-1 text-xs text-gray-500 space-y-1">
              <div>Size: {formatFileSize(file.size)}</div>
              {audioMetadata?.duration && (
                <div>Duration: {formatDuration(audioMetadata.duration)}</div>
              )}
              <div>Type: {file.type}</div>
              <div>
                Last modified:{" "}
                {new Date(file.lastModified).toLocaleDateString()}
              </div>
            </div>
          )}
        </div>

        <div className="ml-2 flex-shrink-0">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-blue-600 text-sm">🎵</span>
          </div>
        </div>
      </div>

      {showWaveform && (
        <div className="mt-2 h-8 bg-gray-200 rounded overflow-hidden">
          {/* Placeholder waveform - in a real implementation, you'd render the actual waveform */}
          <div className="h-full bg-gradient-to-r from-blue-400 to-purple-500 opacity-30" />
        </div>
      )}
    </div>
  );
}
