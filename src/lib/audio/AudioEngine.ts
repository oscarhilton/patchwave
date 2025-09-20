import { AudioContextManager } from "./AudioContextManager";
import { AudioRouter } from "./AudioRouter";
import { BaseAudioProcessor, AudioParameter } from "./BaseAudioProcessor";
import { TransportManager } from "./TransportManager";

export interface AudioNodeConfig {
  id: string;
  type: "oscillator" | "gain" | "filter" | "output";
  parameters: Map<string, AudioParameter>;
  position: { x: number; y: number };
}

export interface AudioConnectionConfig {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  sourceOutput: number;
  targetInput: number;
}

export class AudioEngine {
  private static instance: AudioEngine;
  private contextManager: AudioContextManager;
  private router: AudioRouter;
  private transportManager: TransportManager;
  private isInitialized = false;
  private audioNodes: Map<string, AudioWorkletNode | GainNode> = new Map();
  private parameterInterpolation: Map<
    string,
    {
      startValue: number;
      endValue: number;
      startTime: number;
      duration: number;
    }
  > = new Map();

  private constructor() {
    this.contextManager = AudioContextManager.getInstance();
    this.router = AudioRouter.getInstance();
    this.transportManager = TransportManager.getInstance();
  }

  public static getInstance(): AudioEngine {
    if (!AudioEngine.instance) {
      AudioEngine.instance = new AudioEngine();
    }
    return AudioEngine.instance;
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      await this.contextManager.initialize();
      await this.router.initialize();
      await this.transportManager.initialize();
      this.isInitialized = true;
      console.log("AudioEngine initialized successfully");
    } catch (error) {
      console.error("Failed to initialize AudioEngine:", error);
      throw error;
    }
  }

  public async createAudioNode(config: AudioNodeConfig): Promise<void> {
    if (!this.isInitialized) {
      throw new Error("AudioEngine not initialized");
    }

    // Ensure AudioContext is available
    try {
      this.contextManager.getContext();
    } catch (error) {
      throw new Error("AudioContext not initialized");
    }

    try {
      let audioNode: AudioWorkletNode | GainNode;

      switch (config.type) {
        case "oscillator":
          audioNode = await this.contextManager.createAudioWorklet(
            "/audio-worklets/oscillator-processor.js"
          );
          break;
        case "gain":
          audioNode = await this.contextManager.createAudioWorklet(
            "/audio-worklets/gain-processor.js"
          );
          break;
        case "filter":
          audioNode = await this.contextManager.createAudioWorklet(
            "/audio-worklets/filter-processor.js"
          );
          break;
        case "output":
          // Output node connects to master gain
          const masterGain = this.contextManager.getContext().createGain();
          masterGain.connect(this.contextManager.getContext().destination);
          audioNode = masterGain;
          break;
        default:
          throw new Error(`Unknown audio node type: ${config.type}`);
      }

      // Store the audio node
      this.audioNodes.set(config.id, audioNode);

      // Add to router
      this.router.addNode(config.id, config.type, audioNode);

      // Set up parameter automation (after node is added to router)
      this.setupParameterAutomation(audioNode, config.parameters, config.id);

      console.log(`Created audio node: ${config.id} (${config.type})`);
    } catch (error) {
      console.error(`Failed to create audio node ${config.id}:`, error);
      throw error;
    }
  }

  public async removeAudioNode(nodeId: string): Promise<void> {
    const audioNode = this.audioNodes.get(nodeId);
    if (audioNode) {
      // Disconnect all connections
      audioNode.disconnect();

      // Remove from router
      this.router.removeNode(nodeId);

      // Remove from our map
      this.audioNodes.delete(nodeId);

      console.log(`Removed audio node: ${nodeId}`);
    }
  }

  public async connectAudioNodes(
    sourceNodeId: string,
    targetNodeId: string,
    sourceOutput: number = 0,
    targetInput: number = 0
  ): Promise<string> {
    try {
      const connectionId = this.router.connect(
        sourceNodeId,
        targetNodeId,
        sourceOutput,
        targetInput
      );
      console.log(`Connected audio nodes: ${sourceNodeId} -> ${targetNodeId}`);
      return connectionId;
    } catch (error) {
      console.error("Failed to connect audio nodes:", error);
      throw error;
    }
  }

  public async disconnectAudioNodes(connectionId: string): Promise<void> {
    try {
      this.router.disconnect(connectionId);
      console.log(`Disconnected audio nodes: ${connectionId}`);
    } catch (error) {
      console.error("Failed to disconnect audio nodes:", error);
      throw error;
    }
  }

  public setNodeParameter(
    nodeId: string,
    parameter: string,
    value: number
  ): void {
    this.router.setNodeParameter(nodeId, parameter, value);
  }

  public getNodeParameter(
    nodeId: string,
    parameter: string
  ): number | undefined {
    return this.router.getNodeParameter(nodeId, parameter);
  }

  public setNodeParameterSmooth(
    nodeId: string,
    parameter: string,
    targetValue: number,
    duration: number = 0.1
  ): void {
    const currentValue = this.getNodeParameter(nodeId, parameter) || 0;
    const startTime = this.contextManager.getCurrentTime();

    // Store interpolation data
    this.parameterInterpolation.set(`${nodeId}_${parameter}`, {
      startValue: currentValue,
      endValue: targetValue,
      startTime,
      duration,
    });

    // Start interpolation
    this.startParameterInterpolation(nodeId, parameter);
  }

  private startParameterInterpolation(nodeId: string, parameter: string): void {
    const interpolation = this.parameterInterpolation.get(
      `${nodeId}_${parameter}`
    );
    if (!interpolation) return;

    const updateParameter = () => {
      const currentTime = this.contextManager.getCurrentTime();
      const elapsed = currentTime - interpolation.startTime;
      const progress = Math.min(elapsed / interpolation.duration, 1);

      // Use exponential interpolation for smoother audio parameter changes
      const currentValue = this.exponentialInterpolation(
        interpolation.startValue,
        interpolation.endValue,
        progress
      );

      this.setNodeParameter(nodeId, parameter, currentValue);

      if (progress < 1) {
        requestAnimationFrame(updateParameter);
      } else {
        // Clean up completed interpolation
        this.parameterInterpolation.delete(`${nodeId}_${parameter}`);
      }
    };

    updateParameter();
  }

  private exponentialInterpolation(
    startValue: number,
    endValue: number,
    t: number
  ): number {
    if (startValue === 0) return endValue * t;
    return startValue * Math.pow(endValue / startValue, t);
  }

  private setupParameterAutomation(
    audioNode: AudioWorkletNode | GainNode,
    parameters: Map<string, AudioParameter>,
    nodeId: string
  ): void {
    // Set up parameter automation for the audio node
    for (const [paramName, param] of parameters) {
      // Set initial parameter value
      this.setNodeParameter(nodeId, paramName, param.value);
    }
  }

  public getLatency(): number {
    return this.contextManager.getTotalLatency();
  }

  public getSampleRate(): number {
    return this.contextManager.getSampleRate();
  }

  public isContextSuspended(): boolean {
    return this.contextManager.isContextSuspended();
  }

  public async resumeContext(): Promise<void> {
    await this.contextManager.resume();
  }

  public suspendContext(): void {
    this.contextManager.suspend();
  }

  public getAudioNodes(): Map<string, AudioWorkletNode | GainNode> {
    return new Map(this.audioNodes);
  }

  public getConnections(): AudioConnectionConfig[] {
    return this.router.getConnections();
  }

  public clear(): void {
    // Clear all audio nodes
    for (const [nodeId, audioNode] of this.audioNodes) {
      audioNode.disconnect();
    }
    this.audioNodes.clear();

    // Clear router
    this.router.clear();

    // Clear parameter interpolation
    this.parameterInterpolation.clear();

    console.log("AudioEngine cleared");
  }

  public destroy(): void {
    this.clear();
    this.contextManager.destroy();
    this.transportManager.dispose();
    this.isInitialized = false;
  }

  // Transport Controls
  public getTransportManager(): TransportManager {
    return this.transportManager;
  }

  public play(): void {
    if (!this.isInitialized) {
      throw new Error("AudioEngine not initialized");
    }
    this.transportManager.play();
  }

  public pause(): void {
    if (!this.isInitialized) {
      throw new Error("AudioEngine not initialized");
    }
    this.transportManager.pause();
  }

  public stop(): void {
    if (!this.isInitialized) {
      throw new Error("AudioEngine not initialized");
    }
    this.transportManager.stop();
  }

  public record(): void {
    if (!this.isInitialized) {
      throw new Error("AudioEngine not initialized");
    }
    this.transportManager.record();
  }

  public setBPM(bpm: number): void {
    if (!this.isInitialized) {
      throw new Error("AudioEngine not initialized");
    }
    this.transportManager.setBPM(bpm);
  }

  public getBPM(): number {
    return this.transportManager.getBPM();
  }

  public setTimeSignature(numerator: number, denominator: number): void {
    if (!this.isInitialized) {
      throw new Error("AudioEngine not initialized");
    }
    this.transportManager.setTimeSignature(numerator, denominator);
  }

  public getTimeSignature(): [number, number] {
    return this.transportManager.getTimeSignature();
  }

  public setLoopPoints(start: number, end: number): void {
    if (!this.isInitialized) {
      throw new Error("AudioEngine not initialized");
    }
    this.transportManager.setLoopPoints(start, end);
  }

  public toggleLoop(): void {
    if (!this.isInitialized) {
      throw new Error("AudioEngine not initialized");
    }
    this.transportManager.toggleLoop();
  }

  public toggleMetronome(): void {
    if (!this.isInitialized) {
      throw new Error("AudioEngine not initialized");
    }
    this.transportManager.toggleMetronome();
  }

  public getTransportState() {
    return this.transportManager.getState();
  }
}
