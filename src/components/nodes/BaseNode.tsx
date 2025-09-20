"use client";

import React from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { cn } from "../../lib/utils";

export interface BaseNodeData {
  label: string;
  type: string;
  parameters?: Record<string, any>;
}

export const BaseNode = React.memo(function BaseNode({
  data,
  selected,
}: NodeProps<BaseNodeData>) {
  return (
    <div
      className={cn(
        "px-4 py-2 shadow-md rounded-md border-2 bg-white min-w-[120px]",
        selected ? "border-blue-500" : "border-gray-300"
      )}
    >
      <div className="flex">
        <div className="rounded-full w-3 h-3 bg-gray-500 flex-shrink-0" />
        <div className="ml-2">
          <div className="text-lg font-bold">{data.label}</div>
          <div className="text-gray-500 text-xs">{data.type}</div>
        </div>
      </div>

      {/* Input handles */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-blue-500"
        style={{ top: "50%" }}
      />

      {/* Output handles */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-green-500"
        style={{ top: "50%" }}
      />
    </div>
  );
});
