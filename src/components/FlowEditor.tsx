"use client";

import React, { useCallback, useMemo, useState } from "react";

// Simple debounce utility
function debounce<T extends (...args: any[]) => void>(
  func: T,
  wait: number
): T {
  let timeout: NodeJS.Timeout;
  return ((...args: any[]) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  }) as T;
}
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  useViewport,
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
import { LFONode } from "./nodes/LFONode";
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

// Define node types outside component to prevent recreation
const nodeTypes: NodeTypes = {
  base: BaseNode,
  oscillator: OscillatorNode,
  lfo: LFONode,
  gain: GainNode,
  filter: FilterNode,
  output: OutputNode,
  visual: VisualNode,
};

// Define edge types outside component to prevent recreation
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
  userId,
  userName = "Anonymous",
  enableCollaboration = true,
}: FlowEditorProps) {
  // Generate a stable userId if not provided
  const userIdRef = React.useRef<string>();
  if (!userIdRef.current) {
    userIdRef.current =
      userId || "user-" + Math.random().toString(36).substr(2, 9);
  }
  const stableUserId = userIdRef.current;
  const {
    viewport,
    isGridVisible,
    snapToGrid,
    gridSize,
    setSelectedNodes,
    setSelectedEdges,
    setViewport,
  } = useFlowStore();

  // Initialize ReactFlow state as single source of truth
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Audio engine integration
  const {
    isInitialized: isAudioInitialized,
    isContextSuspended,
    latency,
    error: audioError,
    syncNodes,
    syncEdges,
    resumeContext,
  } = useAudioEngine({
    autoInitialize: true,
    onTransportChange: state => {
      console.log("Transport state changed:", state);
    },
  });

  // Visual engine integration
  const {
    isInitialized: isVisualInitialized,
    performanceStats,
    updateAudioData,
  } = useVisualEngine({
    width: 400,
    height: 300,
    enableWebGL2: true,
    enableAntialiasing: true,
    enableShadows: true,
    targetFPS: 60,
    autoInitialize: true,
  });

  // Memoize collaboration options to prevent re-initialization
  const collaborationOptions = React.useMemo(
    () => ({
      roomId,
      userId: stableUserId,
      userName,
      userColor: "#3b82f6",
      websocketUrl: "ws://localhost:1234",
      enableOffline: true,
      autoConnect: enableCollaboration,
    }),
    [roomId, stableUserId, userName, enableCollaboration]
  );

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
  } = useCollaboration(collaborationOptions);

  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    nodeId?: string;
    edgeId?: string;
  } | null>(null);

  const reactFlowViewport = useViewport();

  // Debounced persistence for store operations
  const debouncedSaveNodes = React.useMemo(
    () =>
      debounce((nodesToSave: Node[]) => {
        console.log(
          "💾 FlowEditor: Saving nodes to store:",
          nodesToSave.length,
          "nodes"
        );
        // TODO: Implement store persistence when needed
      }, 1000),
    []
  );

  const debouncedSaveEdges = React.useMemo(
    () =>
      debounce((edgesToSave: Edge[]) => {
        console.log(
          "💾 FlowEditor: Saving edges to store:",
          edgesToSave.length,
          "edges"
        );
        // TODO: Implement store persistence when needed
      }, 1000),
    []
  );

  // Sync with audio engine when nodes or edges change (with throttling)
  const lastNodesRef = React.useRef<string>("");
  const lastEdgesRef = React.useRef<string>("");

  React.useEffect(() => {
    if (isAudioInitialized) {
      const nodesString = JSON.stringify(nodes);
      if (nodesString !== lastNodesRef.current) {
        console.log(
          "🔗 FlowEditor: Syncing nodes to audio engine:",
          nodes.length,
          "nodes"
        );
        syncNodes(nodes);
        lastNodesRef.current = nodesString;
        // Trigger debounced persistence
        debouncedSaveNodes(nodes);
      }
    }
  }, [nodes, isAudioInitialized, syncNodes, debouncedSaveNodes]);

  React.useEffect(() => {
    if (isAudioInitialized) {
      const edgesString = JSON.stringify(edges);
      if (edgesString !== lastEdgesRef.current) {
        console.log(
          "🔗 FlowEditor: Syncing edges to audio engine:",
          edges.length,
          "edges"
        );
        syncEdges(edges);
        lastEdgesRef.current = edgesString;
        // Trigger debounced persistence
        debouncedSaveEdges(edges);
      }
    }
  }, [edges, isAudioInitialized, syncEdges, debouncedSaveEdges]);

  // Sync with collaboration when nodes or edges change (with throttling)
  const lastCollaborationNodesRef = React.useRef<string>("");
  const lastCollaborationEdgesRef = React.useRef<string>("");

  React.useEffect(() => {
    if (isCollaborationInitialized && enableCollaboration) {
      const nodesString = JSON.stringify(nodes);
      if (nodesString !== lastCollaborationNodesRef.current) {
        console.log(
          "🔗 FlowEditor: Syncing nodes to collaboration:",
          nodes.length,
          "nodes"
        );
        setCollaborationNodes(nodes);
        lastCollaborationNodesRef.current = nodesString;
      }
    }
  }, [
    nodes,
    isCollaborationInitialized,
    enableCollaboration,
    setCollaborationNodes,
  ]);

  React.useEffect(() => {
    if (isCollaborationInitialized && enableCollaboration) {
      const edgesString = JSON.stringify(edges);
      if (edgesString !== lastCollaborationEdgesRef.current) {
        console.log(
          "🔗 FlowEditor: Syncing edges to collaboration:",
          edges.length,
          "edges"
        );
        setCollaborationEdges(edges);
        lastCollaborationEdgesRef.current = edgesString;
      }
    }
  }, [
    edges,
    isCollaborationInitialized,
    enableCollaboration,
    setCollaborationEdges,
  ]);

  // Sync collaboration state back to local state (simplified)
  React.useEffect(() => {
    if (
      !isCollaborationInitialized ||
      !enableCollaboration ||
      !collaborationFlowState
    ) {
      return;
    }

    // Only update if the collaboration state is different from local state
    if (
      JSON.stringify(collaborationFlowState.nodes) !== JSON.stringify(nodes)
    ) {
      console.log("🔄 FlowEditor: Syncing nodes from collaboration");
      setNodes(collaborationFlowState.nodes);
    }
    if (
      JSON.stringify(collaborationFlowState.edges) !== JSON.stringify(edges)
    ) {
      console.log("🔄 FlowEditor: Syncing edges from collaboration");
      setEdges(collaborationFlowState.edges);
    }
    if (
      JSON.stringify(collaborationFlowState.viewport) !==
      JSON.stringify(viewport)
    ) {
      setViewport(collaborationFlowState.viewport);
    }
  }, [
    collaborationFlowState,
    isCollaborationInitialized,
    enableCollaboration,
    nodes,
    edges,
    viewport,
    setNodes,
    setEdges,
    setViewport,
  ]);

  const onConnectHandler = useCallback(
    (connection: Connection) => {
      console.log("🔗 FlowEditor: onConnectHandler called with:", connection);

      // Validate connection
      if (!connection.source || !connection.target) {
        console.error(
          "❌ Invalid connection: missing source or target",
          connection
        );
        return;
      }

      // Check if source and target nodes exist
      const sourceNode = nodes.find(n => n.id === connection.source);
      const targetNode = nodes.find(n => n.id === connection.target);

      if (!sourceNode) {
        console.error("❌ Source node not found:", connection.source);
        return;
      }

      if (!targetNode) {
        console.error("❌ Target node not found:", connection.target);
        return;
      }

      console.log("✅ Connection valid, adding edge");
      // Update ReactFlow state directly
      setEdges(edges => addEdge(connection, edges));
    },
    [setEdges, nodes]
  );

  const onSelectionChange = useCallback(
    ({ nodes: selectedNodeObjects, edges: selectedEdgeObjects }: any) => {
      setSelectedNodes(selectedNodeObjects.map((node: Node) => node.id));
      setSelectedEdges(selectedEdgeObjects.map((edge: Edge) => edge.id));
    },
    [setSelectedNodes, setSelectedEdges]
  );

  // Drag and drop handlers for adding nodes from NodeLibrary
  const onDrop = useCallback(
    (event: React.DragEvent) => {
      console.log("🎯 onDrop triggered", {
        event: event,
        clientX: event.clientX,
        clientY: event.clientY,
        target: event.currentTarget,
        dataTransfer: event.dataTransfer,
      });

      event.preventDefault();

      const data = event.dataTransfer.getData("application/reactflow");
      console.log("📦 Drag data retrieved:", data);

      if (!data) {
        console.warn("⚠️ No drag data found");
        return;
      }

      let template;
      try {
        template = JSON.parse(data);
        console.log("✅ Template parsed successfully:", template);
      } catch (error) {
        console.error("❌ Failed to parse template:", error);
        return;
      }

      const rect = event.currentTarget.getBoundingClientRect();
      console.log("📐 Bounding rect:", rect);

      const position = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
      console.log("📍 Calculated position:", position);

      const newNode: Node = {
        id: `${template.type}_${Date.now()}`,
        type: template.type,
        position: {
          x: typeof position.x === "number" ? position.x : 0,
          y: typeof position.y === "number" ? position.y : 0,
        },
        data: {
          label: template.label,
          type: template.type,
          parameters: template.defaultData,
        },
      };

      console.log("🆕 New node created:", newNode);
      console.log("📊 Current nodes before adding:", nodes.length);

      console.log("🔄 Calling setNodes with:", [...nodes, newNode]);
      setNodes([...nodes, newNode]);
      console.log("✅ setNodes called, checking nodes state in next render...");
    },
    [nodes, setNodes]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    console.log("🔄 onDragOver triggered", {
      clientX: event.clientX,
      clientY: event.clientY,
      target: event.currentTarget,
      dataTransfer: event.dataTransfer,
    });

    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    console.log("✅ Drag over handled, drop effect set to 'move'");
  }, []);

  // Sync viewport between ReactFlow and store
  React.useEffect(() => {
    if (
      reactFlowViewport &&
      JSON.stringify(reactFlowViewport) !== JSON.stringify(viewport)
    ) {
      setViewport(reactFlowViewport);
    }
  }, [reactFlowViewport, viewport, setViewport]);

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

  // Handle user interaction to resume AudioContext
  const handleUserInteraction = useCallback(async () => {
    if (isAudioInitialized && isContextSuspended) {
      try {
        await resumeContext();
        console.log("AudioContext resumed after user interaction");
      } catch (error) {
        console.error("Failed to resume AudioContext:", error);
      }
    }
  }, [isAudioInitialized, isContextSuspended, resumeContext]);

  const closeContextMenu = useCallback(() => {
    setContextMenu(null);
  }, []);

  // Add node from context menu
  const handleAddNode = useCallback(
    (position: { x: number; y: number }, nodeType: string) => {
      const nodeTemplates = {
        oscillator: {
          label: "Oscillator",
          parameters: {
            frequency: 440,
            waveform: "sine",
            detune: 0,
          },
        },
        gain: {
          label: "Gain",
          parameters: {
            gain: 1.0,
          },
        },
        filter: {
          label: "Filter",
          parameters: {
            frequency: 1000,
            q: 1,
            type: "lowpass",
          },
        },
        output: {
          label: "Output",
          parameters: {
            volume: 0.8,
            pan: 0.0,
          },
        },
        visual: {
          label: "Visual",
          parameters: {
            enabled: true,
            intensity: 1.0,
          },
        },
      };

      const template = nodeTemplates[nodeType as keyof typeof nodeTemplates];
      if (template) {
        const newNode: Node = {
          id: `${nodeType}_${Date.now()}`,
          type: nodeType,
          position: {
            x: typeof position.x === "number" ? position.x : 0,
            y: typeof position.y === "number" ? position.y : 0,
          },
          data: {
            label: template.label,
            type: nodeType,
            parameters: template.parameters,
          },
        };

        setNodes([...nodes, newNode]);
      }
    },
    [nodes, setNodes]
  );

  // Enable keyboard shortcuts
  useKeyboardShortcuts();

  // Keyboard shortcuts for adding nodes
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Only handle shortcuts when the editor is focused
      if (!document.activeElement?.closest(".react-flow")) return;

      const { ctrlKey, metaKey, shiftKey, key } = event;
      const isModifier = ctrlKey || metaKey;

      if (isModifier && !shiftKey) {
        const nodeTypeMap: Record<string, string> = {
          "1": "oscillator",
          "2": "gain",
          "3": "filter",
          "4": "output",
          "5": "visual",
        };

        if (nodeTypeMap[key]) {
          event.preventDefault();
          const centerPosition = {
            x: viewport.x + 400, // Center of viewport
            y: viewport.y + 300,
          };
          handleAddNode(centerPosition, nodeTypeMap[key]);
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleAddNode, viewport]);

  // Snap to grid function
  const snapToGridPosition = useCallback(
    (position: { x: number; y: number }) => {
      // Add defensive checks for position
      if (
        !position ||
        typeof position.x !== "number" ||
        typeof position.y !== "number"
      ) {
        console.warn("snapToGridPosition: Invalid position", { position });
        return { x: 0, y: 0 };
      }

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
      // Simple validation
      if (!node || !node.position) {
        return;
      }

      // Apply grid snapping if enabled
      if (snapToGrid) {
        const snappedPosition = snapToGridPosition(node.position);
        if (
          snappedPosition.x !== node.position.x ||
          snappedPosition.y !== node.position.y
        ) {
          // Update ReactFlow state directly for immediate visual feedback
          setNodes(nodes =>
            nodes.map(n =>
              n.id === node.id ? { ...n, position: snappedPosition } : n
            )
          );
        }
      }
    },
    [snapToGrid, snapToGridPosition, setNodes]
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

  // Memoize snapGrid to prevent React Flow warnings
  const snapGridArray = useMemo(
    () => [gridSize, gridSize] as [number, number],
    [gridSize]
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
            onTransportChange={state => {
              console.log("Transport state:", state);
            }}
          />
        </div>

        {/* Main Flow Editor */}
        <div
          className="flex-1 relative w-full h-full"
          style={{ width: "100%", height: "100%" }}
          onClick={handleUserInteraction}
        >
          {/* User Presence Overlay */}
          {enableCollaboration && (
            <UserPresence
              className="absolute inset-0 pointer-events-none z-20"
              users={collaborationUsers}
              viewport={viewport}
            />
          )}

          {/* Debug: ReactFlow render with nodes */}

          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnectHandler}
            onSelectionChange={onSelectionChange}
            onNodeDrag={snapToGrid ? onNodeDrag : undefined}
            onNodeContextMenu={onNodeContextMenu}
            onEdgeContextMenu={onEdgeContextMenu}
            onPaneContextMenu={onPaneContextMenu}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            defaultEdgeOptions={defaultEdgeOptions}
            fitView
            attributionPosition="bottom-left"
            minZoom={0.1}
            maxZoom={4}
            snapToGrid={snapToGrid}
            snapGrid={snapGridArray}
            style={{ width: "100%", height: "100%" }}
          >
            <Background
              variant={isGridVisible ? BackgroundVariant.Dots : undefined}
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
              // Only log performance updates in development mode and when FPS drops significantly
              if (process.env.NODE_ENV === "development" && stats.fps < 30) {
                console.warn("Visual performance degraded:", stats);
              }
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
          nodeId={contextMenu.nodeId || ""}
          edgeId={contextMenu.edgeId || ""}
          onClose={closeContextMenu}
          onAddNode={handleAddNode}
        />
      )}
    </div>
  );
}
