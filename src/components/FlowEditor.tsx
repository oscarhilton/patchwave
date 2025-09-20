"use client";

import React, { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  NodeTypes,
  EdgeTypes,
  BackgroundVariant,
} from "reactflow";
import "reactflow/dist/style.css";

import { useFlowStore } from "../lib/stores/flow-store";
import { BaseNode } from "./nodes/BaseNode";
import { OscillatorNode } from "./nodes/OscillatorNode";
import { GainNode } from "./nodes/GainNode";
import { FilterNode } from "./nodes/FilterNode";
import { OutputNode } from "./nodes/OutputNode";
import { ContextMenu } from "./ContextMenu";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts";

// Define node types
const nodeTypes: NodeTypes = {
  base: BaseNode,
  oscillator: OscillatorNode,
  gain: GainNode,
  filter: FilterNode,
  output: OutputNode,
};

// Define edge types
const edgeTypes: EdgeTypes = {};

interface FlowEditorProps {
  className?: string;
}

export function FlowEditor({ className }: FlowEditorProps) {
  const {
    nodes,
    edges,
    selectedNodes,
    selectedEdges,
    viewport,
    isGridVisible,
    snapToGrid,
    gridSize,
    setNodes,
    setEdges,
    onConnect,
    setSelectedNodes,
    setSelectedEdges,
    setViewport,
  } = useFlowStore();

  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    nodeId?: string;
    edgeId?: string;
  } | null>(null);

  const [nodesState, setNodesState, onNodesChange] = useNodesState(nodes);
  const [edgesState, setEdgesState, onEdgesChange] = useEdgesState(edges);

  // Update store when local state changes
  React.useEffect(() => {
    setNodes(nodesState);
  }, [nodesState, setNodes]);

  React.useEffect(() => {
    setEdges(edgesState);
  }, [edgesState, setEdges]);

  const onConnectHandler = useCallback(
    (connection: Connection) => {
      onConnect(connection);
    },
    [onConnect]
  );

  const onSelectionChange = useCallback(
    ({ nodes: selectedNodeObjects, edges: selectedEdgeObjects }: any) => {
      setSelectedNodes(selectedNodeObjects.map((node: Node) => node.id));
      setSelectedEdges(selectedEdgeObjects.map((edge: Edge) => edge.id));
    },
    [setSelectedNodes, setSelectedEdges]
  );

  const onViewportChange = useCallback(
    (viewport: any) => {
      setViewport(viewport);
    },
    [setViewport]
  );

  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      setContextMenu({
        x: event.clientX,
        y: event.clientY,
        nodeId: node.id,
      });
    },
    []
  );

  const onEdgeContextMenu = useCallback(
    (event: React.MouseEvent, edge: Edge) => {
      event.preventDefault();
      setContextMenu({
        x: event.clientX,
        y: event.clientY,
        edgeId: edge.id,
      });
    },
    []
  );

  const onPaneContextMenu = useCallback((event: React.MouseEvent) => {
    event.preventDefault();
    setContextMenu({
      x: event.clientX,
      y: event.clientY,
    });
  }, []);

  const closeContextMenu = useCallback(() => {
    setContextMenu(null);
  }, []);

  // Enable keyboard shortcuts
  useKeyboardShortcuts();

  // Snap to grid function
  const snapToGridPosition = useCallback(
    (position: { x: number; y: number }) => {
      if (!snapToGrid) return position;
      return {
        x: Math.round(position.x / gridSize) * gridSize,
        y: Math.round(position.y / gridSize) * gridSize,
      };
    },
    [snapToGrid, gridSize]
  );

  const onNodeDrag = useCallback(
    (event: any, node: Node) => {
      const snappedPosition = snapToGridPosition(node.position);
      if (
        snappedPosition.x !== node.position.x ||
        snappedPosition.y !== node.position.y
      ) {
        setNodes(
          nodes.map(n =>
            n.id === node.id ? { ...n, position: snappedPosition } : n
          )
        );
      }
    },
    [snapToGridPosition, nodes, setNodes]
  );

  const defaultEdgeOptions = useMemo(
    () => ({
      style: {
        strokeWidth: 2,
        stroke: "#6366f1",
      },
      type: "smoothstep",
    }),
    []
  );

  return (
    <div className={`h-full w-full ${className}`}>
      <ReactFlow
        nodes={nodesState}
        edges={edgesState}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnectHandler}
        onSelectionChange={onSelectionChange}
        onViewportChange={onViewportChange}
        onNodeDrag={onNodeDrag}
        onNodeContextMenu={onNodeContextMenu}
        onEdgeContextMenu={onEdgeContextMenu}
        onPaneContextMenu={onPaneContextMenu}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        attributionPosition="bottom-left"
        minZoom={0.1}
        maxZoom={4}
        snapToGrid={snapToGrid}
        snapGrid={[gridSize, gridSize]}
      >
        <Background
          variant={
            isGridVisible ? BackgroundVariant.Dots : BackgroundVariant.None
          }
          gap={gridSize}
          size={1}
          color="#e5e7eb"
        />
        <Controls />
        <MiniMap
          nodeColor={node => {
            switch (node.type) {
              case "oscillator":
                return "#f59e0b";
              case "gain":
                return "#10b981";
              case "filter":
                return "#8b5cf6";
              case "output":
                return "#ef4444";
              default:
                return "#6b7280";
            }
          }}
          nodeStrokeWidth={3}
          zoomable
          pannable
        />
      </ReactFlow>

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          nodeId={contextMenu.nodeId}
          edgeId={contextMenu.edgeId}
          onClose={closeContextMenu}
        />
      )}
    </div>
  );
}
