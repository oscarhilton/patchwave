"use client";

import React from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { cn } from "../../lib/utils";

export interface OutputNodeData {
  label: string;
  type: "output";
  parameters: {
    volume: number;
    pan: number;
  };
}

export const OutputNode = React.memo(function OutputNode({
  data,
  selected,
}: NodeProps<OutputNodeData>) {
  return (
    <div
      className={cn(
        "px-4 py-2 shadow-md rounded-md border-2 bg-red-50 min-w-[150px]",
        selected ? "border-red-500" : "border-red-300"
      )}
    >
      <div className="flex items-center">
        <div className="rounded-full w-3 h-3 bg-red-500 flex-shrink-0" />
        <div className="ml-2">
          <div className="text-lg font-bold text-red-800">{data.label}</div>
          <div className="text-red-600 text-xs">{data.type}</div>
        </div>
      </div>

      {/* Parameters */}
      <div className="mt-2 space-y-1">
        <div className="text-xs text-gray-600">
          <span className="font-medium">Volume:</span>{" "}
          {data.parameters.volume.toFixed(2)}
        </div>
        <div className="text-xs text-gray-600">
          <span className="font-medium">Pan:</span>{" "}
          {data.parameters.pan.toFixed(2)}
        </div>
      </div>

      {/* Input handle */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-red-500"
        style={{ top: "50%" }}
      />
    </div>
  );
});
