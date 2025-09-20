"use client";

import dynamic from "next/dynamic";

// Dynamically import audio components that require client-side rendering
const Oscilloscope = dynamic(
  () =>
    import("../audio/oscilloscope").then(mod => ({
      default: mod.Oscilloscope,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="bg-gray-800 rounded p-4 text-gray-400">
        Loading oscilloscope...
      </div>
    ),
  }
);

const SpectrumAnalyzer = dynamic(
  () =>
    import("../audio/spectrum-analyzer").then(mod => ({
      default: mod.SpectrumAnalyzer,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="bg-gray-800 rounded p-4 text-gray-400">
        Loading spectrum analyzer...
      </div>
    ),
  }
);

const AudioVisualizer = dynamic(
  () =>
    import("../audio/audio-visualizer").then(mod => ({
      default: mod.AudioVisualizer,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="bg-gray-800 rounded p-4 text-gray-400">
        Loading audio visualizer...
      </div>
    ),
  }
);

const AudioPlayer = dynamic(
  () =>
    import("../audio/audio-player").then(mod => ({ default: mod.AudioPlayer })),
  {
    ssr: false,
    loading: () => (
      <div className="bg-gray-800 rounded p-4 text-gray-400">
        Loading audio player...
      </div>
    ),
  }
);

export { Oscilloscope, SpectrumAnalyzer, AudioVisualizer, AudioPlayer };
