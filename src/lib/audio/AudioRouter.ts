import { AudioContextManager } from './AudioContextManager';

export interface AudioNode {
  id: string;
  type: string;
  audioNode: AudioNode | AudioWorkletNode;
  inputs: string[];
  outputs: string[];
  parameters: Map<string, number>;
}

export interface AudioConnection {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  sourceOutput: number;
  targetInput: number;
}

export class AudioRouter {
  private static instance: AudioRouter;
  private audioContext: AudioContext;
  private nodes: Map<string, AudioNode> = new Map();
  private connections: Map<string, AudioConnection> = new Map();
  private masterGain: GainNode;

  private constructor() {
    const contextManager = AudioContextManager.getInstance();
    this.audioContext = contextManager.getContext();
    this.masterGain = this.audioContext.createGain();
    this.masterGain.connect(this.audioContext.destination);
  }

  public static getInstance(): AudioRouter {
    if (!AudioRouter.instance) {
      AudioRouter.instance = new AudioRouter();
    }
    return AudioRouter.instance;
  }

  public addNode(nodeId: string, type: string, audioNode: AudioNode | AudioWorkletNode): void {
    const node: AudioNode = {
      id: nodeId,
      type,
      audioNode,
      inputs: [],
      outputs: [],
      parameters: new Map(),
    };

    this.nodes.set(nodeId, node);
  }

  public removeNode(nodeId: string): void {
    // Remove all connections involving this node
    const connectionsToRemove: string[] = [];
    for (const [connectionId, connection] of this.connections) {
      if (connection.sourceNodeId === nodeId || connection.targetNodeId === nodeId) {
        connectionsToRemove.push(connectionId);
      }
    }

    connectionsToRemove.forEach(connectionId => {
      this.removeConnection(connectionId);
    });

    // Remove the node
    this.nodes.delete(nodeId);
  }

  public connect(
    sourceNodeId: string,
    targetNodeId: string,
    sourceOutput: number = 0,
    targetInput: number = 0
  ): string {
    const sourceNode = this.nodes.get(sourceNodeId);
    const targetNode = this.nodes.get(targetNodeId);

    if (!sourceNode || !targetNode) {
      throw new Error('Source or target node not found');
    }

    // Validate connection
    if (!this.canConnect(sourceNodeId, targetNodeId, sourceOutput, targetInput)) {
      throw new Error('Invalid connection');
    }

    // Create connection
    const connectionId = `${sourceNodeId}_${targetNodeId}_${sourceOutput}_${targetInput}`;
    const connection: AudioConnection = {
      id: connectionId,
      sourceNodeId,
      targetNodeId,
      sourceOutput,
      targetInput,
    };

    // Connect audio nodes
    if (sourceNode.audioNode instanceof AudioWorkletNode) {
      sourceNode.audioNode.connect(targetNode.audioNode as AudioWorkletNode, sourceOutput, targetInput);
    } else {
      (sourceNode.audioNode as AudioNode).connect(targetNode.audioNode as AudioNode, sourceOutput, targetInput);
    }

    this.connections.set(connectionId, connection);
    return connectionId;
  }

  public disconnect(connectionId: string): void {
    const connection = this.connections.get(connectionId);
    if (!connection) {
      throw new Error('Connection not found');
    }

    const sourceNode = this.nodes.get(connection.sourceNodeId);
    const targetNode = this.nodes.get(connection.targetNodeId);

    if (sourceNode && targetNode) {
      sourceNode.audioNode.disconnect(targetNode.audioNode as AudioNode, connection.sourceOutput, connection.targetInput);
    }

    this.connections.delete(connectionId);
  }

  public removeConnection(connectionId: string): void {
    this.disconnect(connectionId);
  }

  public canConnect(
    sourceNodeId: string,
    targetNodeId: string,
    sourceOutput: number = 0,
    targetInput: number = 0
  ): boolean {
    const sourceNode = this.nodes.get(sourceNodeId);
    const targetNode = this.nodes.get(targetNodeId);

    if (!sourceNode || !targetNode) {
      return false;
    }

    // Check if nodes are the same
    if (sourceNodeId === targetNodeId) {
      return false;
    }

    // Check if connection already exists
    const connectionId = `${sourceNodeId}_${targetNodeId}_${sourceOutput}_${targetInput}`;
    if (this.connections.has(connectionId)) {
      return false;
    }

    // Check for cycles (simple cycle detection)
    if (this.wouldCreateCycle(sourceNodeId, targetNodeId)) {
      return false;
    }

    return true;
  }

  private wouldCreateCycle(sourceNodeId: string, targetNodeId: string): boolean {
    // Simple cycle detection using DFS
    const visited = new Set<string>();
    const stack = [targetNodeId];

    while (stack.length > 0) {
      const currentNodeId = stack.pop()!;
      
      if (currentNodeId === sourceNodeId) {
        return true; // Cycle detected
      }

      if (visited.has(currentNodeId)) {
        continue;
      }

      visited.add(currentNodeId);

      // Find all nodes connected from this node
      for (const connection of this.connections.values()) {
        if (connection.sourceNodeId === currentNodeId) {
          stack.push(connection.targetNodeId);
        }
      }
    }

    return false;
  }

  public setNodeParameter(nodeId: string, parameter: string, value: number): void {
    const node = this.nodes.get(nodeId);
    if (!node) {
      throw new Error('Node not found');
    }

    node.parameters.set(parameter, value);

    // Send parameter to AudioWorklet if applicable
    if (node.audioNode instanceof AudioWorkletNode) {
      node.audioNode.port.postMessage({
        type: 'parameter',
        parameter,
        value,
      });
    }
  }

  public getNodeParameter(nodeId: string, parameter: string): number | undefined {
    const node = this.nodes.get(nodeId);
    return node?.parameters.get(parameter);
  }

  public getConnections(): AudioConnection[] {
    return Array.from(this.connections.values());
  }

  public getNodes(): AudioNode[] {
    return Array.from(this.nodes.values());
  }

  public connectToMaster(nodeId: string): void {
    const node = this.nodes.get(nodeId);
    if (!node) {
      throw new Error('Node not found');
    }

    node.audioNode.connect(this.masterGain);
  }

  public disconnectFromMaster(nodeId: string): void {
    const node = this.nodes.get(nodeId);
    if (!node) {
      throw new Error('Node not found');
    }

    node.audioNode.disconnect(this.masterGain);
  }

  public setMasterGain(gain: number): void {
    this.masterGain.gain.value = gain;
  }

  public getMasterGain(): number {
    return this.masterGain.gain.value;
  }

  public clear(): void {
    // Disconnect all connections
    for (const connectionId of this.connections.keys()) {
      this.disconnect(connectionId);
    }

    // Clear all nodes
    this.nodes.clear();
  }
}
