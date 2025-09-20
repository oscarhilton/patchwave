"use client";

import dynamic from "next/dynamic";
import { VisualEngineProps } from "../VisualEngine";

// Dynamically import the visual engine component to ensure it only runs on client
const VisualEngineComponent = dynamic(
  () =>
    import("../VisualEngine").then(mod => ({
      default: mod.VisualEngineComponent,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center w-full h-full bg-gray-800 rounded">
        <div className="text-gray-400">Loading visual engine...</div>
      </div>
    ),
  }
);

export function VisualEngineWrapper(props: VisualEngineProps) {
  return <VisualEngineComponent {...props} />;
}
