"use client";

import React from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { cn } from "../../lib/utils";

export interface GainNodeData {
  label: string;
  type: "gain";
  parameters: {
    gain: number;
  };
}

export const GainNode = React.memo(function GainNode({
  data,
  selected,
}: NodeProps<GainNodeData>) {
  return (
    <div
      className={cn(
        "px-4 py-2 shadow-md rounded-md border-2 bg-green-50 min-w-[120px]",
        selected ? "border-green-500" : "border-green-300"
      )}
    >
      <div className="flex items-center">
        <div className="rounded-full w-3 h-3 bg-green-500 flex-shrink-0" />
        <div className="ml-2">
          <div className="text-lg font-bold text-green-800">{data.label}</div>
          <div className="text-green-600 text-xs">{data.type}</div>
        </div>
      </div>

      {/* Parameters */}
      <div className="mt-2">
        <div className="text-xs text-gray-600">
          <span className="font-medium">Gain:</span>{" "}
          {data.parameters.gain.toFixed(2)}
        </div>
      </div>

      {/* Input handle */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-green-500"
        style={{ top: "50%" }}
      />

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-green-500"
        style={{ top: "50%" }}
      />
    </div>
  );
});
