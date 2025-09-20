export class AudioContextManager {
  private static instance: AudioContextManager;
  private audioContext: AudioContext | null = null;
  private isInitialized = false;
  private isSuspended = false;

  private constructor() {}

  public static getInstance(): AudioContextManager {
    if (!AudioContextManager.instance) {
      AudioContextManager.instance = new AudioContextManager();
    }
    return AudioContextManager.instance;
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      console.log("Initializing AudioContext...");

      // Check if we're in a browser environment
      if (typeof window === "undefined") {
        throw new Error(
          "AudioContext can only be created in browser environment"
        );
      }

      // Check if AudioContext is available
      const AudioContextClass =
        window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) {
        throw new Error("AudioContext is not supported in this browser");
      }

      // Create AudioContext with optimal settings for low latency
      this.audioContext = new AudioContextClass({
        sampleRate: 48000, // Higher sample rate for better quality
        latencyHint: "interactive", // Lowest latency
      });

      console.log(
        "AudioContext created successfully:",
        this.audioContext.state
      );

      // Handle context suspension (e.g., when tab becomes inactive)
      this.audioContext.addEventListener("statechange", () => {
        this.isSuspended = this.audioContext?.state === "suspended";
        console.log("AudioContext state changed:", this.audioContext?.state);
      });

      // Note: AudioContext will be suspended until user interaction
      // We'll handle resuming in a separate method

      this.isInitialized = true;
      console.log("AudioContext initialized successfully");
    } catch (error) {
      console.error("Failed to initialize AudioContext:", error);
      throw new Error("AudioContext initialization failed");
    }
  }

  public getContext(): AudioContext {
    if (!this.audioContext) {
      throw new Error("AudioContext not initialized");
    }
    return this.audioContext;
  }

  public async resume(): Promise<void> {
    if (!this.audioContext) {
      throw new Error("AudioContext not initialized");
    }

    if (this.audioContext.state === "suspended") {
      console.log("Resuming AudioContext...");
      await this.audioContext.resume();
      console.log(
        "AudioContext resumed successfully:",
        this.audioContext.state
      );
    }
  }

  public suspend(): void {
    if (!this.audioContext) {
      throw new Error("AudioContext not initialized");
    }

    this.audioContext.suspend();
    this.isSuspended = true;
  }

  public getState(): AudioContextState {
    if (!this.audioContext) {
      return "closed";
    }
    return this.audioContext.state;
  }

  public isContextSuspended(): boolean {
    return this.isSuspended || this.getState() === "suspended";
  }

  public getSampleRate(): number {
    if (!this.audioContext) {
      throw new Error("AudioContext not initialized");
    }
    return this.audioContext.sampleRate;
  }

  public getCurrentTime(): number {
    if (!this.audioContext) {
      throw new Error("AudioContext not initialized");
    }
    return this.audioContext.currentTime;
  }

  public getBaseLatency(): number {
    if (!this.audioContext) {
      throw new Error("AudioContext not initialized");
    }
    return this.audioContext.baseLatency;
  }

  public getOutputLatency(): number {
    if (!this.audioContext) {
      throw new Error("AudioContext not initialized");
    }
    return this.audioContext.outputLatency;
  }

  public getTotalLatency(): number {
    return this.getBaseLatency() + this.getOutputLatency();
  }

  public destroy(): void {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
      this.isInitialized = false;
      this.isSuspended = false;
    }
  }

  public async createAudioWorklet(
    modulePath: string
  ): Promise<AudioWorkletNode> {
    if (!this.audioContext) {
      throw new Error("AudioContext not initialized");
    }

    try {
      // Load the worklet module
      await this.audioContext.audioWorklet.addModule(modulePath);

      // Extract processor name from module path
      // e.g., "/audio-worklets/oscillator-processor.js" -> "oscillator-processor"
      const processorName =
        modulePath.split("/").pop()?.replace(".js", "") || "";

      return new AudioWorkletNode(this.audioContext, processorName);
    } catch (error) {
      console.error("Failed to create AudioWorklet:", error);
      throw new Error(`AudioWorklet creation failed: ${error}`);
    }
  }
}
