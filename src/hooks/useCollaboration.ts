import { useEffect, useRef, useState, useCallback } from "react";
import { Node, Edge } from "reactflow";
import {
  YjsProvider,
  CollaborationConfig,
  UserPresence,
} from "../lib/collaboration/YjsProvider";
import {
  FlowCollaboration,
  FlowState,
} from "../lib/collaboration/FlowCollaboration";

export interface UseCollaborationOptions {
  roomId: string;
  userId: string;
  userName: string;
  userColor?: string;
  websocketUrl?: string;
  enableOffline?: boolean;
  autoConnect?: boolean;
}

export function useCollaboration(options: UseCollaborationOptions) {
  const {
    roomId,
    userId,
    userName,
    userColor = "#3b82f6",
    websocketUrl = "ws://localhost:1234",
    enableOffline = true,
    autoConnect = true,
  } = options;

  const [isInitialized, setIsInitialized] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<
    "connecting" | "connected" | "disconnected" | "error"
  >("disconnected");
  const [users, setUsers] = useState<UserPresence[]>([]);
  const [flowState, setFlowState] = useState<FlowState>({
    nodes: [],
    edges: [],
    viewport: { x: 0, y: 0, zoom: 1 },
  });
  const [error, setError] = useState<string | null>(null);

  const providerRef = useRef<YjsProvider | null>(null);
  const collaborationRef = useRef<FlowCollaboration | null>(null);

  // Initialize collaboration
  useEffect(() => {
    const initializeCollaboration = async () => {
      try {
        const provider = YjsProvider.getInstance();
        const collaboration = FlowCollaboration.getInstance();

        const config: CollaborationConfig = {
          roomId,
          userId,
          userName,
          userColor,
          websocketUrl,
          enableOffline,
        };

        await provider.initialize(config);
        await collaboration.initialize();

        providerRef.current = provider;
        collaborationRef.current = collaboration;

        setIsInitialized(true);
        setError(null);

        // Auto-connect if enabled
        if (autoConnect) {
          await provider.connect();
        }

        console.log("Collaboration initialized successfully");
      } catch (err) {
        console.error("Failed to initialize collaboration:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      }
    };

    initializeCollaboration();
  }, [
    roomId,
    userId,
    userName,
    userColor,
    websocketUrl,
    enableOffline,
    autoConnect,
  ]);

  // Set up connection status monitoring
  useEffect(() => {
    if (!isInitialized || !collaborationRef.current) return;

    const updateConnectionStatus = () => {
      const status = collaborationRef.current!.getConnectionStatus();
      setConnectionStatus(status);
      setIsConnected(status === "connected");
    };

    // Initial status
    updateConnectionStatus();

    // Set up periodic status check
    const interval = setInterval(updateConnectionStatus, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [isInitialized]);

  // Set up presence monitoring
  useEffect(() => {
    if (!isInitialized || !collaborationRef.current) return;

    const unsubscribe = collaborationRef.current.onPresenceChange(newUsers => {
      setUsers(newUsers);
    });

    return unsubscribe;
  }, [isInitialized]);

  // Set up flow state monitoring
  useEffect(() => {
    if (!isInitialized || !collaborationRef.current) return;

    const unsubscribe = collaborationRef.current.onFlowChange(newState => {
      setFlowState(newState);
    });

    // Get initial state
    const initialState = collaborationRef.current.getFlowState();
    setFlowState(initialState);

    return unsubscribe;
  }, [isInitialized]);

  // Connect to collaboration
  const connect = useCallback(async () => {
    if (!providerRef.current) return;

    try {
      await providerRef.current.connect();
      setError(null);
    } catch (err) {
      console.error("Failed to connect:", err);
      setError(err instanceof Error ? err.message : "Connection failed");
    }
  }, []);

  // Disconnect from collaboration
  const disconnect = useCallback(() => {
    if (providerRef.current) {
      providerRef.current.disconnect();
    }
  }, []);

  // Flow state operations
  const setNodes = useCallback((nodes: Node[]) => {
    if (collaborationRef.current) {
      collaborationRef.current.setNodes(nodes);
    }
  }, []);

  const addNode = useCallback((node: Node) => {
    if (collaborationRef.current) {
      collaborationRef.current.addNode(node);
    }
  }, []);

  const updateNode = useCallback((nodeId: string, updates: Partial<Node>) => {
    if (collaborationRef.current) {
      collaborationRef.current.updateNode(nodeId, updates);
    }
  }, []);

  const deleteNode = useCallback((nodeId: string) => {
    if (collaborationRef.current) {
      collaborationRef.current.deleteNode(nodeId);
    }
  }, []);

  const setEdges = useCallback((edges: Edge[]) => {
    if (collaborationRef.current) {
      collaborationRef.current.setEdges(edges);
    }
  }, []);

  const addEdge = useCallback((edge: Edge) => {
    if (collaborationRef.current) {
      collaborationRef.current.addEdge(edge);
    }
  }, []);

  const updateEdge = useCallback((edgeId: string, updates: Partial<Edge>) => {
    if (collaborationRef.current) {
      collaborationRef.current.updateEdge(edgeId, updates);
    }
  }, []);

  const deleteEdge = useCallback((edgeId: string) => {
    if (collaborationRef.current) {
      collaborationRef.current.deleteEdge(edgeId);
    }
  }, []);

  const setViewport = useCallback(
    (viewport: { x: number; y: number; zoom: number }) => {
      if (collaborationRef.current) {
        collaborationRef.current.setViewport(viewport);
      }
    },
    []
  );

  // Presence operations
  const setCursor = useCallback((x: number, y: number) => {
    if (collaborationRef.current) {
      collaborationRef.current.setCursor(x, y);
    }
  }, []);

  const setSelection = useCallback(
    (start: { x: number; y: number }, end: { x: number; y: number }) => {
      if (collaborationRef.current) {
        collaborationRef.current.setSelection(start, end);
      }
    },
    []
  );

  const clearSelection = useCallback(() => {
    if (collaborationRef.current) {
      collaborationRef.current.clearSelection();
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (collaborationRef.current) {
        collaborationRef.current.destroy();
      }
      if (providerRef.current) {
        providerRef.current.destroy();
      }
    };
  }, []);

  return {
    // State
    isInitialized,
    isConnected,
    connectionStatus,
    users,
    flowState,
    error,

    // Connection
    connect,
    disconnect,

    // Flow operations
    setNodes,
    addNode,
    updateNode,
    deleteNode,
    setEdges,
    addEdge,
    updateEdge,
    deleteEdge,
    setViewport,

    // Presence
    setCursor,
    setSelection,
    clearSelection,

    // Utils
    getCurrentUsers: () => users,
    waitForConnection: async () => {
      if (collaborationRef.current) {
        return collaborationRef.current.waitForConnection();
      }
    },
  };
}
