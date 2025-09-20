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
      // Create AudioContext with optimal settings for low latency
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 48000, // Higher sample rate for better quality
        latencyHint: 'interactive', // Lowest latency
      });

      // Handle context suspension (e.g., when tab becomes inactive)
      this.audioContext.addEventListener('statechange', () => {
        this.isSuspended = this.audioContext?.state === 'suspended';
        console.log('AudioContext state changed:', this.audioContext?.state);
      });

      // Resume context if suspended (required for user interaction)
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      this.isInitialized = true;
      console.log('AudioContext initialized successfully');
    } catch (error) {
      console.error('Failed to initialize AudioContext:', error);
      throw new Error('AudioContext initialization failed');
    }
  }

  public getContext(): AudioContext {
    if (!this.audioContext) {
      throw new Error('AudioContext not initialized');
    }
    return this.audioContext;
  }

  public async resume(): Promise<void> {
    if (!this.audioContext) {
      throw new Error('AudioContext not initialized');
    }

    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
      this.isSuspended = false;
    }
  }

  public suspend(): void {
    if (!this.audioContext) {
      throw new Error('AudioContext not initialized');
    }

    this.audioContext.suspend();
    this.isSuspended = true;
  }

  public getState(): AudioContextState {
    if (!this.audioContext) {
      return 'closed';
    }
    return this.audioContext.state;
  }

  public isContextSuspended(): boolean {
    return this.isSuspended || this.getState() === 'suspended';
  }

  public getSampleRate(): number {
    if (!this.audioContext) {
      throw new Error('AudioContext not initialized');
    }
    return this.audioContext.sampleRate;
  }

  public getCurrentTime(): number {
    if (!this.audioContext) {
      throw new Error('AudioContext not initialized');
    }
    return this.audioContext.currentTime;
  }

  public getBaseLatency(): number {
    if (!this.audioContext) {
      throw new Error('AudioContext not initialized');
    }
    return this.audioContext.baseLatency;
  }

  public getOutputLatency(): number {
    if (!this.audioContext) {
      throw new Error('AudioContext not initialized');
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

  public async createAudioWorklet(modulePath: string): Promise<AudioWorkletNode> {
    if (!this.audioContext) {
      throw new Error('AudioContext not initialized');
    }

    try {
      await this.audioContext.audioWorklet.addModule(modulePath);
      return new AudioWorkletNode(this.audioContext, modulePath);
    } catch (error) {
      console.error('Failed to create AudioWorklet:', error);
      throw new Error(`AudioWorklet creation failed: ${error}`);
    }
  }
}
