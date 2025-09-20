import * as Y from "yjs";
import { Node, Edge, Connection } from "reactflow";
import { YjsProvider, UserPresence } from "./YjsProvider";

export interface FlowState {
  nodes: Node[];
  edges: Edge[];
  viewport: { x: number; y: number; zoom: number };
}

export class FlowCollaboration {
  private static instance: FlowCollaboration;
  private provider: YjsProvider;
  private doc: Y.Doc;
  private nodesArray: Y.Array<any>;
  private edgesArray: Y.Array<any>;
  private viewportMap: Y.Map<any>;
  private isInitialized = false;
  private changeCallbacks: ((state: FlowState) => void)[] = [];

  private constructor() {
    this.provider = YjsProvider.getInstance();
    this.doc = this.provider.getDocument();
    this.nodesArray = this.doc.getArray("nodes");
    this.edgesArray = this.doc.getArray("edges");
    this.viewportMap = this.doc.getMap("viewport");
  }

  public static getInstance(): FlowCollaboration {
    if (!FlowCollaboration.instance) {
      FlowCollaboration.instance = new FlowCollaboration();
    }
    return FlowCollaboration.instance;
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Set up change listeners
      this.setupChangeListeners();

      this.isInitialized = true;
      console.log("FlowCollaboration initialized successfully");
    } catch (error) {
      console.error("Failed to initialize FlowCollaboration:", error);
      throw error;
    }
  }

  private setupChangeListeners(): void {
    // Listen for nodes changes
    this.nodesArray.observe((event: Y.YArrayEvent<any>) => {
      this.notifyChangeCallbacks();
    });

    // Listen for edges changes
    this.edgesArray.observe((event: Y.YArrayEvent<any>) => {
      this.notifyChangeCallbacks();
    });

    // Listen for viewport changes
    this.viewportMap.observe((event: Y.YMapEvent<any>) => {
      this.notifyChangeCallbacks();
    });
  }

  private notifyChangeCallbacks(): void {
    const state = this.getFlowState();
    this.changeCallbacks.forEach(callback => callback(state));
  }

  public getFlowState(): FlowState {
    return {
      nodes: this.nodesArray.toArray(),
      edges: this.edgesArray.toArray(),
      viewport: this.viewportMap.toJSON() || { x: 0, y: 0, zoom: 1 },
    };
  }

  public setNodes(nodes: Node[]): void {
    this.doc.transact(() => {
      this.nodesArray.delete(0, this.nodesArray.length);
      this.nodesArray.push(nodes);
    });
  }

  public addNode(node: Node): void {
    this.doc.transact(() => {
      this.nodesArray.push([node]);
    });
  }

  public updateNode(nodeId: string, updates: Partial<Node>): void {
    this.doc.transact(() => {
      const nodes = this.nodesArray.toArray();
      const index = nodes.findIndex((node: Node) => node.id === nodeId);

      if (index !== -1) {
        const updatedNode = { ...nodes[index], ...updates };
        this.nodesArray.delete(index, 1);
        this.nodesArray.insert(index, [updatedNode]);
      }
    });
  }

  public deleteNode(nodeId: string): void {
    this.doc.transact(() => {
      const nodes = this.nodesArray.toArray();
      const index = nodes.findIndex((node: Node) => node.id === nodeId);

      if (index !== -1) {
        this.nodesArray.delete(index, 1);
      }
    });
  }

  public setEdges(edges: Edge[]): void {
    this.doc.transact(() => {
      this.edgesArray.delete(0, this.edgesArray.length);
      this.edgesArray.push(edges);
    });
  }

  public addEdge(edge: Edge): void {
    this.doc.transact(() => {
      this.edgesArray.push([edge]);
    });
  }

  public updateEdge(edgeId: string, updates: Partial<Edge>): void {
    this.doc.transact(() => {
      const edges = this.edgesArray.toArray();
      const index = edges.findIndex((edge: Edge) => edge.id === edgeId);

      if (index !== -1) {
        const updatedEdge = { ...edges[index], ...updates };
        this.edgesArray.delete(index, 1);
        this.edgesArray.insert(index, [updatedEdge]);
      }
    });
  }

  public deleteEdge(edgeId: string): void {
    this.doc.transact(() => {
      const edges = this.edgesArray.toArray();
      const index = edges.findIndex((edge: Edge) => edge.id === edgeId);

      if (index !== -1) {
        this.edgesArray.delete(index, 1);
      }
    });
  }

  public setViewport(viewport: { x: number; y: number; zoom: number }): void {
    this.doc.transact(() => {
      this.viewportMap.set("x", viewport.x);
      this.viewportMap.set("y", viewport.y);
      this.viewportMap.set("zoom", viewport.zoom);
    });
  }

  public onFlowChange(callback: (state: FlowState) => void): () => void {
    this.changeCallbacks.push(callback);

    // Return unsubscribe function
    return () => {
      const index = this.changeCallbacks.indexOf(callback);
      if (index > -1) {
        this.changeCallbacks.splice(index, 1);
      }
    };
  }

  public onPresenceChange(
    callback: (users: UserPresence[]) => void
  ): () => void {
    return this.provider.onPresenceChange(callback);
  }

  public setCursor(x: number, y: number): void {
    this.provider.setCursor(x, y);
  }

  public setSelection(
    start: { x: number; y: number },
    end: { x: number; y: number }
  ): void {
    this.provider.setSelection(start, end);
  }

  public clearSelection(): void {
    this.provider.clearSelection();
  }

  public getCurrentUsers(): UserPresence[] {
    return this.provider.getCurrentUsers();
  }

  public isConnected(): boolean {
    return this.provider.isProviderConnected();
  }

  public getConnectionStatus():
    | "connecting"
    | "connected"
    | "disconnected"
    | "error" {
    return this.provider.getConnectionStatus();
  }

  public async waitForConnection(): Promise<void> {
    return this.provider.waitForConnection();
  }

  public destroy(): void {
    this.changeCallbacks = [];
    this.isInitialized = false;
  }
}
