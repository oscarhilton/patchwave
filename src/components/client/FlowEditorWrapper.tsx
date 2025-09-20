"use client";

import dynamic from "next/dynamic";
import { ReactFlowProvider } from "reactflow";
import { FlowEditorProps } from "../FlowEditor";

// Dynamically import the flow editor component to ensure it only runs on client
const FlowEditor = dynamic(
  () => import("../FlowEditor").then(mod => ({ default: mod.FlowEditor })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center w-full h-full bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading editor...</p>
        </div>
      </div>
    ),
  }
);

export function FlowEditorWrapper(props: FlowEditorProps) {
  return (
    <ReactFlowProvider>
      <FlowEditor {...props} />
    </ReactFlowProvider>
  );
}
