import { create } from "zustand";
import { Node, Edge, Connection, addEdge } from "reactflow";

export interface FlowState {
  nodes: Node[];
  edges: Edge[];
  selectedNodes: string[];
  selectedEdges: string[];
  viewport: { x: number; y: number; zoom: number };
  isGridVisible: boolean;
  snapToGrid: boolean;
  gridSize: number;
}

export interface FlowActions {
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  addNode: (node: Node) => void;
  updateNode: (id: string, updates: Partial<Node>) => void;
  deleteNode: (id: string) => void;
  addEdge: (edge: Edge) => void;
  updateEdge: (id: string, updates: Partial<Edge>) => void;
  deleteEdge: (id: string) => void;
  onConnect: (connection: Connection) => void;
  setSelectedNodes: (nodeIds: string[]) => void;
  setSelectedEdges: (edgeIds: string[]) => void;
  setViewport: (viewport: { x: number; y: number; zoom: number }) => void;
  setGridVisible: (visible: boolean) => void;
  setSnapToGrid: (snap: boolean) => void;
  setGridSize: (size: number) => void;
  duplicateNodes: (nodeIds: string[]) => void;
  deleteSelected: () => void;
  clearSelection: () => void;
}

export const useFlowStore = create<FlowState & FlowActions>((set, get) => ({
  // Initial state
  nodes: [],
  edges: [],
  selectedNodes: [],
  selectedEdges: [],
  viewport: { x: 0, y: 0, zoom: 1 },
  isGridVisible: true,
  snapToGrid: true,
  gridSize: 20,

  // Actions
  setNodes: nodes => {
    console.log("🏪 FlowStore: setNodes called with:", nodes.length, "nodes");
    console.log("🏪 FlowStore: setNodes nodes:", nodes);
    set({ nodes });
  },
  setEdges: edges => set({ edges }),

  addNode: node => {
    console.log("🏪 FlowStore: addNode called with:", node);
    set(state => {
      const newNodes = [...state.nodes, node];
      console.log(
        "🏪 FlowStore: nodes before:",
        state.nodes.length,
        "after:",
        newNodes.length
      );
      console.log("🏪 FlowStore: new nodes array:", newNodes);
      return { nodes: newNodes };
    });
  },

  updateNode: (id, updates) =>
    set(state => ({
      nodes: state.nodes.map(node =>
        node.id === id ? { ...node, ...updates } : node
      ),
    })),

  deleteNode: id =>
    set(state => ({
      nodes: state.nodes.filter(node => node.id !== id),
      edges: state.edges.filter(
        edge => edge.source !== id && edge.target !== id
      ),
      selectedNodes: state.selectedNodes.filter(nodeId => nodeId !== id),
    })),

  addEdge: edge =>
    set(state => ({
      edges: addEdge(edge, state.edges),
    })),

  updateEdge: (id, updates) =>
    set(state => ({
      edges: state.edges.map(edge =>
        edge.id === id ? { ...edge, ...updates } : edge
      ),
    })),

  deleteEdge: id =>
    set(state => ({
      edges: state.edges.filter(edge => edge.id !== id),
      selectedEdges: state.selectedEdges.filter(edgeId => edgeId !== id),
    })),

  onConnect: connection => {
    console.log("🔗 FlowStore: onConnect called with:", connection);
    set(state => {
      const newEdges = addEdge(connection, state.edges);
      console.log(
        "🔗 FlowStore: edges before:",
        state.edges.length,
        "after:",
        newEdges.length
      );
      console.log("🔗 FlowStore: new edges array:", newEdges);
      return { edges: newEdges };
    });
  },

  setSelectedNodes: nodeIds => set({ selectedNodes: nodeIds }),
  setSelectedEdges: edgeIds => set({ selectedEdges: edgeIds }),

  setViewport: viewport => set({ viewport }),

  setGridVisible: visible => set({ isGridVisible: visible }),
  setSnapToGrid: snap => set({ snapToGrid: snap }),
  setGridSize: size => set({ gridSize: size }),

  duplicateNodes: nodeIds => {
    const { nodes } = get();
    const nodesToDuplicate = nodes.filter(node => nodeIds.includes(node.id));
    const duplicatedNodes = nodesToDuplicate.map(node => ({
      ...node,
      id: `${node.id}_copy_${Date.now()}`,
      position: {
        x: node.position.x + 50,
        y: node.position.y + 50,
      },
    }));
    set(state => ({
      nodes: [...state.nodes, ...duplicatedNodes],
    }));
  },

  deleteSelected: () => {
    const { selectedNodes, selectedEdges } = get();
    set(state => ({
      nodes: state.nodes.filter(node => !selectedNodes.includes(node.id)),
      edges: state.edges.filter(edge => !selectedEdges.includes(edge.id)),
      selectedNodes: [],
      selectedEdges: [],
    }));
  },

  clearSelection: () => set({ selectedNodes: [], selectedEdges: [] }),
}));
