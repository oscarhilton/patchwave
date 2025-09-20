"use client";

import React from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { cn } from "../../lib/utils";

export interface OscillatorNodeData {
  label: string;
  type: "oscillator";
  parameters: {
    frequency: number;
    waveform: "sine" | "square" | "sawtooth" | "triangle";
    detune: number;
  };
}

export const OscillatorNode = React.memo(function OscillatorNode({
  data,
  selected,
}: NodeProps<OscillatorNodeData>) {
  return (
    <div
      className={cn(
        "px-4 py-2 shadow-md rounded-md border-2 bg-orange-50 min-w-[150px]",
        selected ? "border-orange-500" : "border-orange-300"
      )}
    >
      <div className="flex items-center">
        <div className="rounded-full w-3 h-3 bg-orange-500 flex-shrink-0" />
        <div className="ml-2">
          <div className="text-lg font-bold text-orange-800">{data.label}</div>
          <div className="text-orange-600 text-xs">{data.type}</div>
        </div>
      </div>

      {/* Parameters */}
      <div className="mt-2 space-y-1">
        <div className="text-xs text-gray-600">
          <span className="font-medium">Freq:</span> {data.parameters.frequency}
          Hz
        </div>
        <div className="text-xs text-gray-600">
          <span className="font-medium">Wave:</span> {data.parameters.waveform}
        </div>
        <div className="text-xs text-gray-600">
          <span className="font-medium">Detune:</span> {data.parameters.detune}¢
        </div>
      </div>

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-orange-500"
        style={{ top: "50%" }}
      />
    </div>
  );
});
