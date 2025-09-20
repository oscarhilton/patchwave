"use client";

import dynamic from "next/dynamic";
import { AudioVisualizationProps } from "../AudioVisualization";

// Dynamically import the audio visualization component to ensure it only runs on client
const AudioVisualization = dynamic(
  () =>
    import("../AudioVisualization").then(mod => ({
      default: mod.AudioVisualization,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center w-full h-full bg-gray-800 rounded">
        <div className="text-gray-400">Loading visualization...</div>
      </div>
    ),
  }
);

export function AudioVisualizationWrapper(props: AudioVisualizationProps) {
  return <AudioVisualization {...props} />;
}
