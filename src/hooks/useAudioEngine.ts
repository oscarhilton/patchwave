import { useCallback, useEffect, useRef, useState } from "react";
import { AudioEngine, AudioNodeConfig } from "../lib/audio/AudioEngine";

// Global flag to prevent multiple initializations
let globalAudioEngineInitialized = false;
import {
  AudioVisualizer,
  VisualizationConfig,
} from "../lib/audio/AudioVisualizer";
import { AudioParameter } from "../lib/audio/BaseAudioProcessor";
import {
  TransportManager,
  TransportState,
} from "../lib/audio/TransportManager";
import { Node, Edge } from "reactflow";

export interface UseAudioEngineOptions {
  autoInitialize?: boolean;
  visualizationConfig?: VisualizationConfig;
  onTransportChange?: (state: TransportState) => void;
}

export function useAudioEngine(options: UseAudioEngineOptions = {}) {
  const {
    autoInitialize = true,
    visualizationConfig,
    onTransportChange,
  } = options;

  const audioEngineRef = useRef<AudioEngine | null>(null);
  const visualizerRef = useRef<AudioVisualizer | null>(null);
  const transportManagerRef = useRef<TransportManager | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isContextSuspended, setIsContextSuspended] = useState(false);
  const [latency, setLatency] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [transportState, setTransportState] = useState<TransportState | null>(
    null
  );

  // Initialize audio engine
  useEffect(() => {
    if (!autoInitialize) {
      console.log("Audio engine auto-initialization disabled");
      return;
    }

    // Prevent multiple initializations
    if (isInitialized || globalAudioEngineInitialized) {
      return;
    }

    console.log("Starting audio engine initialization...");

    const initializeAudio = async () => {
      try {
        console.log("Getting AudioEngine instance...");
        const audioEngine = AudioEngine.getInstance();

        console.log("Initializing AudioEngine...");
        await audioEngine.initialize();

        audioEngineRef.current = audioEngine;
        setIsInitialized(true);
        globalAudioEngineInitialized = true;
        setError(null);

        // Update latency
        setLatency(audioEngine.getLatency());

        // Check if context is suspended
        const isSuspended = audioEngine.isContextSuspended();
        setIsContextSuspended(isSuspended);

        if (isSuspended) {
          console.log(
            "AudioContext is suspended - user interaction required to resume"
          );
        }

        console.log("Audio engine initialized successfully");
      } catch (err) {
        console.error("Failed to initialize audio engine:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      }
    };

    initializeAudio();
  }, [autoInitialize, isInitialized]);

  // Initialize visualizer if config provided
  useEffect(() => {
    if (!visualizationConfig || !isInitialized) return;

    const initializeVisualizer = async () => {
      try {
        const visualizer = AudioVisualizer.getInstance();
        await visualizer.initialize(visualizationConfig);
        visualizerRef.current = visualizer;
        console.log("Audio visualizer initialized successfully");
      } catch (err) {
        console.error("Failed to initialize audio visualizer:", err);
      }
    };

    initializeVisualizer();
  }, [visualizationConfig, isInitialized]);

  // Create audio node from React Flow node
  const createAudioNode = async (node: Node): Promise<void> => {
    if (!audioEngineRef.current) {
      throw new Error("Audio engine not initialized");
    }

    try {
      // Convert React Flow node to audio node config
      const audioNodeConfig: AudioNodeConfig = {
        id: node.id,
        type: node.type as "oscillator" | "gain" | "filter" | "output",
        parameters: new Map(),
        position: node.position,
      };

      // Set up parameters based on node type
      if (node.data?.parameters) {
        for (const [key, value] of Object.entries(node.data.parameters)) {
          audioNodeConfig.parameters.set(key, {
            value: value as number,
            min: getParameterMin(key, node.type as string),
            max: getParameterMax(key, node.type as string),
            step: getParameterStep(key, node.type as string),
            unit: getParameterUnit(key, node.type as string),
          });
        }
      }

      await audioEngineRef.current.createAudioNode(audioNodeConfig);
      console.log(`Created audio node: ${node.id}`);
    } catch (err) {
      console.error(`Failed to create audio node ${node.id}:`, err);
      throw err;
    }
  };

  // Remove audio node
  const removeAudioNode = async (nodeId: string): Promise<void> => {
    if (!audioEngineRef.current) {
      throw new Error("Audio engine not initialized");
    }

    try {
      await audioEngineRef.current.removeAudioNode(nodeId);
      console.log(`Removed audio node: ${nodeId}`);
    } catch (err) {
      console.error(`Failed to remove audio node ${nodeId}:`, err);
      throw err;
    }
  };

  // Connect audio nodes
  const connectAudioNodes = async (
    sourceNodeId: string,
    targetNodeId: string,
    sourceOutput: number = 0,
    targetInput: number = 0
  ): Promise<string> => {
    if (!audioEngineRef.current) {
      throw new Error("Audio engine not initialized");
    }

    try {
      const connectionId = await audioEngineRef.current.connectAudioNodes(
        sourceNodeId,
        targetNodeId,
        sourceOutput,
        targetInput
      );
      console.log(`Connected audio nodes: ${sourceNodeId} -> ${targetNodeId}`);
      return connectionId;
    } catch (err) {
      console.error("Failed to connect audio nodes:", err);
      throw err;
    }
  };

  // Disconnect audio nodes
  const disconnectAudioNodes = async (connectionId: string): Promise<void> => {
    if (!audioEngineRef.current) {
      throw new Error("Audio engine not initialized");
    }

    try {
      await audioEngineRef.current.disconnectAudioNodes(connectionId);
      console.log(`Disconnected audio nodes: ${connectionId}`);
    } catch (err) {
      console.error("Failed to disconnect audio nodes:", err);
      throw err;
    }
  };

  // Update node parameter
  const updateNodeParameter = (
    nodeId: string,
    parameter: string,
    value: number,
    smooth: boolean = false
  ): void => {
    if (!audioEngineRef.current) {
      throw new Error("Audio engine not initialized");
    }

    try {
      if (smooth) {
        audioEngineRef.current.setNodeParameterSmooth(nodeId, parameter, value);
      } else {
        audioEngineRef.current.setNodeParameter(nodeId, parameter, value);
      }
    } catch (err) {
      console.error(
        `Failed to update parameter ${parameter} for node ${nodeId}:`,
        err
      );
      throw err;
    }
  };

  // Get node parameter
  const getNodeParameter = (
    nodeId: string,
    parameter: string
  ): number | undefined => {
    if (!audioEngineRef.current) {
      throw new Error("Audio engine not initialized");
    }

    return audioEngineRef.current.getNodeParameter(nodeId, parameter);
  };

  // Resume audio context
  const resumeContext = async (): Promise<void> => {
    if (!audioEngineRef.current) {
      throw new Error("Audio engine not initialized");
    }

    try {
      await audioEngineRef.current.resumeContext();
      setIsContextSuspended(false);
      console.log("Audio context resumed");
    } catch (err) {
      console.error("Failed to resume audio context:", err);
      throw err;
    }
  };

  // Suspend audio context
  const suspendContext = (): void => {
    if (!audioEngineRef.current) {
      throw new Error("Audio engine not initialized");
    }

    try {
      audioEngineRef.current.suspendContext();
      setIsContextSuspended(true);
      console.log("Audio context suspended");
    } catch (err) {
      console.error("Failed to suspend audio context:", err);
      throw err;
    }
  };

  // Start visualization
  const startVisualization = (): void => {
    if (visualizerRef.current) {
      visualizerRef.current.startVisualization();
    }
  };

  // Stop visualization
  const stopVisualization = (): void => {
    if (visualizerRef.current) {
      visualizerRef.current.stopVisualization();
    }
  };

  // Connect visualizer to audio node
  const connectVisualizer = (audioNode: AudioNode): void => {
    if (visualizerRef.current) {
      visualizerRef.current.connectToNode(audioNode);
    }
  };

  // Get visualization data
  const getVisualizationData = () => {
    if (!visualizerRef.current) return null;

    return {
      frequencyData: visualizerRef.current.getFrequencyData(),
      timeData: visualizerRef.current.getTimeData(),
      peakFrequency: visualizerRef.current.getPeakFrequency(),
      rms: visualizerRef.current.getRMS(),
      peak: visualizerRef.current.getPeak(),
    };
  };

  // Sync React Flow nodes with audio engine
  const syncNodes = useCallback(
    async (nodes: Node[]): Promise<void> => {
      if (!audioEngineRef.current) return;

      try {
        // Get current audio nodes
        const currentAudioNodes = audioEngineRef.current.getAudioNodes();

        // Find nodes to add
        const nodesToAdd = nodes.filter(
          node =>
            !currentAudioNodes.has(node.id) &&
            ["oscillator", "gain", "filter", "output"].includes(
              node.type as string
            )
        );

        // Find nodes to remove
        const nodesToRemove = Array.from(currentAudioNodes.keys()).filter(
          nodeId => !nodes.some(node => node.id === nodeId)
        );

        // Early return if no changes
        if (nodesToAdd.length === 0 && nodesToRemove.length === 0) {
          return;
        }

        // Add new nodes
        for (const node of nodesToAdd) {
          await createAudioNode(node);
        }

        // Remove deleted nodes
        for (const nodeId of nodesToRemove) {
          await removeAudioNode(nodeId);
        }

        // Only log when there are actual changes
        if (process.env.NODE_ENV === "development") {
          console.log(
            `Synced ${nodesToAdd.length} new nodes, removed ${nodesToRemove.length} nodes`
          );
        }
      } catch (err) {
        console.error("Failed to sync nodes:", err);
        throw err;
      }
    },
    [createAudioNode, removeAudioNode]
  );

  // Sync React Flow edges with audio engine
  const syncEdges = useCallback(
    async (edges: Edge[]): Promise<void> => {
      if (!audioEngineRef.current) return;

      try {
        // Get current connections
        const currentConnections = audioEngineRef.current.getConnections();

        console.log("🔗 syncEdges: React Flow edges:", edges);
        console.log(
          "🔗 syncEdges: Current audio connections:",
          currentConnections
        );

        // Find edges to add
        const edgesToAdd = edges.filter(
          edge =>
            !currentConnections.some(
              conn =>
                conn.sourceNodeId === edge.source &&
                conn.targetNodeId === edge.target
            )
        );

        // Find edges to remove
        const edgesToRemove = currentConnections.filter(
          conn =>
            !edges.some(
              edge =>
                edge.source === conn.sourceNodeId &&
                edge.target === conn.targetNodeId
            )
        );

        console.log("🔗 syncEdges: Edges to add:", edgesToAdd);
        console.log("🔗 syncEdges: Edges to remove:", edgesToRemove);

        // Early return if no changes
        if (edgesToAdd.length === 0 && edgesToRemove.length === 0) {
          console.log("🔗 syncEdges: No changes needed");
          return;
        }

        // Add new connections
        for (const edge of edgesToAdd) {
          console.log(
            `🔗 syncEdges: Connecting ${edge.source} -> ${edge.target}`
          );
          await connectAudioNodes(edge.source, edge.target);
        }

        // Remove deleted connections
        for (const connection of edgesToRemove) {
          console.log(`🔗 syncEdges: Disconnecting ${connection.id}`);
          await disconnectAudioNodes(connection.id);
        }

        // Only log when there are actual changes
        if (process.env.NODE_ENV === "development") {
          console.log(
            `Synced ${edgesToAdd.length} new edges, removed ${edgesToRemove.length} edges`
          );
        }
      } catch (err) {
        console.error("Failed to sync edges:", err);
        throw err;
      }
    },
    [connectAudioNodes, disconnectAudioNodes]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (visualizerRef.current) {
        visualizerRef.current.destroy();
      }
      if (audioEngineRef.current) {
        audioEngineRef.current.destroy();
      }
    };
  }, []);

  return {
    isInitialized,
    isContextSuspended,
    latency,
    error,
    transportState,
    createAudioNode,
    removeAudioNode,
    connectAudioNodes,
    disconnectAudioNodes,
    updateNodeParameter,
    getNodeParameter,
    resumeContext,
    suspendContext,
    startVisualization,
    stopVisualization,
    connectVisualizer,
    getVisualizationData,
    syncNodes,
    syncEdges,
    // Transport Controls
    play: () => audioEngineRef.current?.play(),
    pause: () => audioEngineRef.current?.pause(),
    stop: () => audioEngineRef.current?.stop(),
    record: () => audioEngineRef.current?.record(),
    setBPM: (bpm: number) => audioEngineRef.current?.setBPM(bpm),
    getBPM: () => audioEngineRef.current?.getBPM() || 120,
    setTimeSignature: (numerator: number, denominator: number) =>
      audioEngineRef.current?.setTimeSignature(numerator, denominator),
    getTimeSignature: () =>
      audioEngineRef.current?.getTimeSignature() || [4, 4],
    setLoopPoints: (start: number, end: number) =>
      audioEngineRef.current?.setLoopPoints(start, end),
    toggleLoop: () => audioEngineRef.current?.toggleLoop(),
    toggleMetronome: () => audioEngineRef.current?.toggleMetronome(),
    getTransportManager: () => audioEngineRef.current?.getTransportManager(),
  };
}

// Helper functions for parameter configuration
function getParameterMin(parameter: string, nodeType: string): number {
  const parameterMins: Record<string, Record<string, number>> = {
    oscillator: {
      frequency: 20,
      detune: -1200,
      amplitude: 0,
    },
    gain: {
      gain: 0,
    },
    filter: {
      frequency: 20,
      q: 0.1,
    },
  };

  return parameterMins[nodeType]?.[parameter] ?? 0;
}

function getParameterMax(parameter: string, nodeType: string): number {
  const parameterMaxs: Record<string, Record<string, number>> = {
    oscillator: {
      frequency: 20000,
      detune: 1200,
      amplitude: 1,
    },
    gain: {
      gain: 2,
    },
    filter: {
      frequency: 20000,
      q: 30,
    },
  };

  return parameterMaxs[nodeType]?.[parameter] ?? 1;
}

function getParameterStep(parameter: string, nodeType: string): number {
  const parameterSteps: Record<string, Record<string, number>> = {
    oscillator: {
      frequency: 1,
      detune: 1,
      amplitude: 0.01,
    },
    gain: {
      gain: 0.01,
    },
    filter: {
      frequency: 1,
      q: 0.01,
    },
  };

  return parameterSteps[nodeType]?.[parameter] ?? 0.01;
}

function getParameterUnit(parameter: string, nodeType: string): string {
  const parameterUnits: Record<string, Record<string, string>> = {
    oscillator: {
      frequency: "Hz",
      detune: "¢",
      amplitude: "",
    },
    gain: {
      gain: "",
    },
    filter: {
      frequency: "Hz",
      q: "",
    },
  };

  return parameterUnits[nodeType]?.[parameter] ?? "";
}
