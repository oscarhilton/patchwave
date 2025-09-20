"use client";

import dynamic from "next/dynamic";
import { TransportControlsProps } from "../TransportControls";

// Dynamically import the transport controls component to ensure it only runs on client
const TransportControls = dynamic(
  () =>
    import("../TransportControls").then(mod => ({
      default: mod.TransportControls,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center space-x-4 p-4 bg-gray-800">
        <div className="animate-pulse bg-gray-700 h-8 w-16 rounded"></div>
        <div className="animate-pulse bg-gray-700 h-8 w-20 rounded"></div>
        <div className="animate-pulse bg-gray-700 h-8 w-16 rounded"></div>
      </div>
    ),
  }
);

export function TransportControlsWrapper(props: TransportControlsProps) {
  return <TransportControls {...props} />;
}
