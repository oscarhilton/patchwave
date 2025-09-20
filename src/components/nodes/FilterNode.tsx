"use client";

import React from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { cn } from "../../lib/utils";

export interface FilterNodeData {
  label: string;
  type: "filter";
  parameters: {
    frequency: number;
    type: "lowpass" | "highpass" | "bandpass" | "notch";
    q: number;
  };
}

export const FilterNode = React.memo(function FilterNode({
  data,
  selected,
}: NodeProps<FilterNodeData>) {
  return (
    <div
      className={cn(
        "px-4 py-2 shadow-md rounded-md border-2 bg-purple-50 min-w-[150px]",
        selected ? "border-purple-500" : "border-purple-300"
      )}
    >
      <div className="flex items-center">
        <div className="rounded-full w-3 h-3 bg-purple-500 flex-shrink-0" />
        <div className="ml-2">
          <div className="text-lg font-bold text-purple-800">{data.label}</div>
          <div className="text-purple-600 text-xs">{data.type}</div>
        </div>
      </div>

      {/* Parameters */}
      <div className="mt-2 space-y-1">
        <div className="text-xs text-gray-600">
          <span className="font-medium">Freq:</span> {data.parameters.frequency}
          Hz
        </div>
        <div className="text-xs text-gray-600">
          <span className="font-medium">Type:</span> {data.parameters.type}
        </div>
        <div className="text-xs text-gray-600">
          <span className="font-medium">Q:</span> {data.parameters.q.toFixed(2)}
        </div>
      </div>

      {/* Input handle */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-purple-500"
        style={{ top: "50%" }}
      />

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-purple-500"
        style={{ top: "50%" }}
      />
    </div>
  );
});
