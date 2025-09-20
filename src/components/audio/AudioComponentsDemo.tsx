"use client";

import React, { useState } from "react";
import { cn } from "../../lib/utils";
import {
  AudioVisualizer,
  VolumeSlider,
  FrequencySlider,
  WaveformSelector,
  AudioMeter,
  SpectrumAnalyzer,
  Oscilloscope,
  AudioPlayer,
  AudioRecorder,
  AudioImporter,
} from "./index";

export function AudioComponentsDemo({ className }: { className?: string }) {
  const [selectedWaveform, setSelectedWaveform] = useState<
    "sine" | "square" | "sawtooth" | "triangle" | "custom"
  >("sine");
  const [volume, setVolume] = useState(0.5);
  const [frequency, setFrequency] = useState(440);

  return (
    <div className={cn("p-6 space-y-8", className)}>
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Audio UI Components Demo
        </h1>
        <p className="text-gray-600">
          A comprehensive collection of audio-specific UI components for the
          Patchwave platform
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Audio Visualizer */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">
            Audio Visualizer
          </h2>
          <AudioVisualizer
            width={400}
            height={200}
            type="both"
            showLabels={true}
          />
        </div>

        {/* Volume Slider */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">Volume Slider</h2>
          <VolumeSlider
            value={volume}
            onChange={setVolume}
            showDecibel={true}
            showLabel={true}
            showValue={true}
          />
        </div>

        {/* Frequency Slider */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">
            Frequency Slider
          </h2>
          <FrequencySlider
            value={frequency}
            onChange={setFrequency}
            showNote={true}
            showLabel={true}
            showValue={true}
          />
        </div>

        {/* Waveform Selector */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">
            Waveform Selector
          </h2>
          <WaveformSelector
            value={selectedWaveform}
            onChange={setSelectedWaveform}
            showPreview={true}
            showLabel={true}
          />
        </div>

        {/* Audio Meter */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">Audio Meter</h2>
          <AudioMeter
            value={volume}
            peakValue={volume * 1.2}
            rmsValue={volume * 0.8}
            orientation="vertical"
            type="both"
            showLabels={true}
            showValues={true}
            showDecibel={true}
            showPeakHold={true}
          />
        </div>

        {/* Spectrum Analyzer */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">
            Spectrum Analyzer
          </h2>
          <SpectrumAnalyzer
            width={400}
            height={200}
            showLabels={true}
            showGrid={true}
            showPeaks={true}
            showFrequencies={true}
            logScale={true}
            colorScheme="classic"
          />
        </div>

        {/* Oscilloscope */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">Oscilloscope</h2>
          <Oscilloscope
            width={400}
            height={200}
            showGrid={true}
            showLabels={true}
            showTrigger={true}
            colorScheme="green"
            triggerMode="auto"
          />
        </div>

        {/* Audio Player */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">Audio Player</h2>
          <AudioPlayer
            showControls={true}
            showProgress={true}
            showTime={true}
            showVolume={true}
            showPlaybackRate={true}
          />
        </div>

        {/* Audio Recorder */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">
            Audio Recorder
          </h2>
          <AudioRecorder
            showControls={true}
            showLevel={true}
            showTimer={true}
            maxDuration={300}
          />
        </div>

        {/* Audio Importer */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">
            Audio Importer
          </h2>
          <AudioImporter
            acceptedFormats={[
              "audio/mpeg",
              "audio/wav",
              "audio/ogg",
              "audio/webm",
              "audio/mp4",
            ]}
            maxFileSize={50 * 1024 * 1024}
            multiple={true}
            showPreview={true}
            showMetadata={true}
            showWaveform={true}
          />
        </div>
      </div>

      {/* Component Information */}
      <div className="mt-8 p-6 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Component Features
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-gray-600">
          <div>
            <h4 className="font-medium text-gray-800 mb-2">Visualization</h4>
            <ul className="space-y-1">
              <li>• Real-time waveform display</li>
              <li>• Spectrum analysis with peak detection</li>
              <li>• Oscilloscope with trigger controls</li>
              <li>• Canvas-based rendering</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-800 mb-2">Controls</h4>
            <ul className="space-y-1">
              <li>• Volume control with dB display</li>
              <li>• Frequency control with note display</li>
              <li>• Waveform type selection</li>
              <li>• Audio level metering</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-800 mb-2">
              Playback & Recording
            </h4>
            <ul className="space-y-1">
              <li>• Full-featured audio player</li>
              <li>• Multi-format audio recorder</li>
              <li>• Drag-and-drop file import</li>
              <li>• Real-time audio processing</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
