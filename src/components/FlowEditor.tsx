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
import { VisualNode } from "./nodes/VisualNode";
import { ContextMenu } from "./ContextMenu";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts";
import { useAudioEngine } from "../hooks/useAudioEngine";
import { useVisualEngine } from "../hooks/useVisualEngine";
import { AudioVisualization } from "./AudioVisualization";
import { VisualEngineComponent } from "./VisualEngine";
import { TransportControls } from "./TransportControls";
import { useCollaboration } from "../hooks/useCollaboration";
import { CollaborationToolbar } from "./CollaborationToolbar";
import { UserPresence } from "./UserPresence";

// Define node types
const nodeTypes: NodeTypes = {
  base: BaseNode,
  oscillator: OscillatorNode,
  gain: GainNode,
  filter: FilterNode,
  output: OutputNode,
  visual: VisualNode,
};

// Define edge types
const edgeTypes: EdgeTypes = {};

interface FlowEditorProps {
  className?: string;
  roomId?: string;
  userId?: string;
  userName?: string;
  enableCollaboration?: boolean;
}

export function FlowEditor({
  className,
  roomId = "default-room",
  userId = "user-" + Date.now(),
  userName = "Anonymous",
  enableCollaboration = true,
}: FlowEditorProps) {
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

  // Audio engine integration
  const {
    isInitialized: isAudioInitialized,
    isContextSuspended,
    latency,
    error: audioError,
    transportState,
    syncNodes,
    syncEdges,
    resumeContext,
    updateNodeParameter,
    play,
    pause,
    stop,
    record,
    setBPM,
    getBPM,
    setTimeSignature,
    getTimeSignature,
    setLoopPoints,
    toggleLoop,
    toggleMetronome,
  } = useAudioEngine({
    autoInitialize: true,
    onTransportChange: (state) => {
      console.log('Transport state changed:', state);
    },
  });

  // Visual engine integration
  const {
    isInitialized: isVisualInitialized,
    isRendering: isVisualRendering,
    error: visualError,
    performanceStats,
    updateAudioData,
    addVisualNode,
    removeVisualNode,
    updateVisualNode,
    setVisualParameter,
  } = useVisualEngine({
    width: 400,
    height: 300,
    enableWebGL2: true,
    enableAntialiasing: true,
    enableShadows: true,
    targetFPS: 60,
    autoInitialize: true,
  });

  // Collaboration integration
  const {
    isInitialized: isCollaborationInitialized,
    isConnected: isCollaborationConnected,
    connectionStatus: collaborationStatus,
    users: collaborationUsers,
    flowState: collaborationFlowState,
    error: collaborationError,
    connect: connectCollaboration,
    disconnect: disconnectCollaboration,
    setNodes: setCollaborationNodes,
    setEdges: setCollaborationEdges,
    setViewport: setCollaborationViewport,
    setCursor,
    setSelection,
    clearSelection,
  } = useCollaboration({
    roomId,
    userId,
    userName,
    userColor: "#3b82f6",
    websocketUrl: "ws://localhost:1234",
    enableOffline: true,
    autoConnect: enableCollaboration,
  });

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

  // Sync with audio engine when nodes or edges change
  React.useEffect(() => {
    if (isAudioInitialized) {
      syncNodes(nodesState);
    }
  }, [nodesState, isAudioInitialized, syncNodes]);

  React.useEffect(() => {
    if (isAudioInitialized) {
      syncEdges(edgesState);
    }
  }, [edgesState, isAudioInitialized, syncEdges]);

  // Sync with collaboration when nodes or edges change
  React.useEffect(() => {
    if (isCollaborationInitialized && enableCollaboration) {
      setCollaborationNodes(nodesState);
    }
  }, [
    nodesState,
    isCollaborationInitialized,
    enableCollaboration,
    setCollaborationNodes,
  ]);

  React.useEffect(() => {
    if (isCollaborationInitialized && enableCollaboration) {
      setCollaborationEdges(edgesState);
    }
  }, [
    edgesState,
    isCollaborationInitialized,
    enableCollaboration,
    setCollaborationEdges,
  ]);

  // Sync collaboration state back to local state
  React.useEffect(() => {
    if (
      isCollaborationInitialized &&
      enableCollaboration &&
      collaborationFlowState
    ) {
      // Only update if the collaboration state is different from local state
      if (
        JSON.stringify(collaborationFlowState.nodes) !==
        JSON.stringify(nodesState)
      ) {
        setNodes(collaborationFlowState.nodes);
      }
      if (
        JSON.stringify(collaborationFlowState.edges) !==
        JSON.stringify(edgesState)
      ) {
        setEdges(collaborationFlowState.edges);
      }
      if (
        JSON.stringify(collaborationFlowState.viewport) !==
        JSON.stringify(viewport)
      ) {
        setViewport(collaborationFlowState.viewport);
      }
    }
  }, [
    collaborationFlowState,
    isCollaborationInitialized,
    enableCollaboration,
    nodesState,
    edgesState,
    viewport,
    setNodes,
    setEdges,
    setViewport,
  ]);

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
      {/* Audio Engine Status */}
      {audioError && (
        <div className="absolute top-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-md z-10">
          Audio Error: {audioError}
        </div>
      )}

      {isContextSuspended && (
        <div className="absolute top-4 right-4 bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-2 rounded-md z-10">
          <button
            onClick={resumeContext}
            className="underline hover:no-underline"
          >
            Click to resume audio context
          </button>
        </div>
      )}

      {/* Collaboration Status */}
      {enableCollaboration && collaborationError && (
        <div className="absolute top-4 left-4 bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-md z-10">
          Collaboration Error: {collaborationError}
        </div>
      )}

      {/* Collaboration Toolbar */}
      {enableCollaboration && (
        <div className="absolute top-4 left-4 z-10">
          <CollaborationToolbar
            isConnected={isCollaborationConnected}
            connectionStatus={collaborationStatus}
            users={collaborationUsers}
            onConnect={connectCollaboration}
            onDisconnect={disconnectCollaboration}
          />
        </div>
      )}

      <div className="flex h-full">
        {/* Transport Controls */}
        <div className="absolute bottom-4 left-4 right-4 z-30">
          <TransportControls
            className="max-w-4xl mx-auto"
            showAdvanced={false}
            onTransportChange={(state) => {
              console.log('Transport state:', state);
            }}
          />
        </div>

        {/* Main Flow Editor */}
        <div className="flex-1 relative">
          {/* User Presence Overlay */}
          {enableCollaboration && (
            <UserPresence
              className="absolute inset-0 pointer-events-none z-20"
              users={collaborationUsers}
              viewport={viewport}
            />
          )}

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
        </div>

        {/* Visual Engine Panel */}
        <div className="w-80 border-l border-gray-200 bg-gray-50 p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">
            Visual Engine
          </h4>

          <VisualEngineComponent
            width={320}
            height={200}
            enableWebGL2={true}
            enableAntialiasing={true}
            enableShadows={true}
            targetFPS={60}
            onPerformanceUpdate={stats => {
              // Handle performance updates
              console.log("Visual performance:", stats);
            }}
            onError={error => {
              console.error("Visual engine error:", error);
            }}
          />

          {/* Audio Visualization */}
          <div className="mt-4">
            <h5 className="text-xs font-medium text-gray-600 mb-2">
              Audio Analysis
            </h5>
            <AudioVisualization
              type="both"
              width={320}
              height={120}
              updateRate={60}
              onDataUpdate={data => {
                // Update visual engine with audio data
                if (data.frequencyData) {
                  updateAudioData(data.frequencyData);
                }
              }}
            />
          </div>

          {/* Engine Status */}
          <div className="mt-4 p-3 bg-white rounded-md border">
            <h4 className="text-sm font-medium text-gray-700 mb-2">
              Engine Status
            </h4>
            <div className="text-xs text-gray-600 space-y-1">
              <div className="flex justify-between">
                <span>Audio:</span>
                <span
                  className={
                    isAudioInitialized ? "text-green-600" : "text-red-600"
                  }
                >
                  {isAudioInitialized ? "Ready" : "Not initialized"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Visual:</span>
                <span
                  className={
                    isVisualInitialized ? "text-green-600" : "text-red-600"
                  }
                >
                  {isVisualInitialized ? "Ready" : "Not initialized"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Latency:</span>
                <span>{latency.toFixed(2)}ms</span>
              </div>
              <div className="flex justify-between">
                <span>FPS:</span>
                <span>{performanceStats.fps.toFixed(1)}</span>
              </div>
              <div className="flex justify-between">
                <span>Triangles:</span>
                <span>{performanceStats.triangles.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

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
