import { AudioContextManager } from "./AudioContextManager";

export interface TransportState {
  isPlaying: boolean;
  isRecording: boolean;
  isLooping: boolean;
  bpm: number;
  timeSignature: [number, number]; // [numerator, denominator]
  currentTime: number; // in seconds
  loopStart: number; // in seconds
  loopEnd: number; // in seconds
  metronomeEnabled: boolean;
  metronomeVolume: number;
  metronomeSound: "click" | "beep" | "tick";
}

export interface TransportConfig {
  bpm: number;
  timeSignature: [number, number];
  loopStart?: number;
  loopEnd?: number;
  metronomeEnabled?: boolean;
  metronomeVolume?: number;
  metronomeSound?: "click" | "beep" | "tick";
}

export type TransportEventType =
  | "play"
  | "pause"
  | "stop"
  | "record"
  | "loop"
  | "bpm-change"
  | "time-signature-change"
  | "loop-points-change"
  | "metronome-toggle";

export interface TransportEvent {
  type: TransportEventType;
  timestamp: number;
  data?: any;
}

export class TransportManager {
  private static instance: TransportManager;
  private contextManager: AudioContextManager;
  private audioContext: AudioContext;

  private state: TransportState;
  private metronomeNode: AudioWorkletNode | null = null;
  private metronomeGain: GainNode | null = null;
  private metronomeOscillator: OscillatorNode | null = null;
  private metronomeInterval: number | null = null;
  private scheduledEvents: Map<number, () => void> = new Map();

  private eventListeners: Map<
    TransportEventType,
    ((event: TransportEvent) => void)[]
  > = new Map();
  private animationFrameId: number | null = null;
  private lastUpdateTime = 0;

  private constructor() {
    this.contextManager = AudioContextManager.getInstance();
    // Don't access AudioContext until initialize() is called
    this.audioContext = null as any; // Will be set in initialize()

    this.state = {
      isPlaying: false,
      isRecording: false,
      isLooping: false,
      bpm: 120,
      timeSignature: [4, 4],
      currentTime: 0,
      loopStart: 0,
      loopEnd: 8, // 8 beats at 120 BPM = 4 seconds
      metronomeEnabled: false,
      metronomeVolume: 0.5,
      metronomeSound: "click",
    };
  }

  public static getInstance(): TransportManager {
    if (!TransportManager.instance) {
      TransportManager.instance = new TransportManager();
    }
    return TransportManager.instance;
  }

  public async initialize(): Promise<void> {
    try {
      console.log("Initializing TransportManager...");

      // Get the AudioContext from the context manager
      console.log("Getting AudioContext from context manager...");
      this.audioContext = this.contextManager.getContext();
      console.log("AudioContext obtained:", this.audioContext?.state);

      // Initialize metronome
      console.log("Initializing metronome...");
      await this.initializeMetronome();

      // Start time update loop
      console.log("Starting time update loop...");
      this.startTimeUpdate();

      console.log("Transport Manager initialized successfully");
    } catch (error) {
      console.error("Failed to initialize Transport Manager:", error);
      throw error;
    }
  }

  private async initializeMetronome(): Promise<void> {
    try {
      // Create metronome gain node
      this.metronomeGain = this.audioContext.createGain();
      this.metronomeGain.connect(this.audioContext.destination);
      this.metronomeGain.gain.value = 0; // Start muted

      // Create metronome oscillator
      this.metronomeOscillator = this.audioContext.createOscillator();
      this.metronomeOscillator.connect(this.metronomeGain);
      this.metronomeOscillator.frequency.value = 1000; // 1kHz click
      this.metronomeOscillator.type = "square";

      this.metronomeOscillator.start();
    } catch (error) {
      console.error("Failed to initialize metronome:", error);
    }
  }

  private startTimeUpdate(): void {
    const updateTime = () => {
      if (this.state.isPlaying && this.audioContext) {
        const now = this.audioContext.currentTime;
        const deltaTime = now - this.lastUpdateTime;

        if (this.lastUpdateTime > 0) {
          this.state.currentTime += deltaTime;

          // Handle looping
          if (
            this.state.isLooping &&
            this.state.currentTime >= this.state.loopEnd
          ) {
            this.state.currentTime = this.state.loopStart;
            this.emitEvent("loop", {
              loopStart: this.state.loopStart,
              loopEnd: this.state.loopEnd,
            });
          }
        }

        this.lastUpdateTime = now;
      }

      this.animationFrameId = requestAnimationFrame(updateTime);
    };

    updateTime();
  }

  // Transport Controls
  public play(): void {
    if (this.state.isPlaying) return;
    if (!this.audioContext) {
      console.warn("AudioContext not initialized, cannot play");
      return;
    }

    this.state.isPlaying = true;
    this.lastUpdateTime = this.audioContext.currentTime;

    this.emitEvent("play", { currentTime: this.state.currentTime });

    // Start metronome if enabled
    if (this.state.metronomeEnabled) {
      this.startMetronome();
    }
  }

  public pause(): void {
    if (!this.state.isPlaying) return;

    this.state.isPlaying = false;
    this.emitEvent("pause", { currentTime: this.state.currentTime });

    // Stop metronome
    this.stopMetronome();
  }

  public stop(): void {
    this.state.isPlaying = false;
    this.state.isRecording = false;
    this.state.currentTime = 0;
    this.lastUpdateTime = 0;

    this.emitEvent("stop", { currentTime: this.state.currentTime });

    // Stop metronome
    this.stopMetronome();

    // Clear scheduled events
    this.scheduledEvents.clear();
  }

  public record(): void {
    if (this.state.isRecording) return;

    this.state.isRecording = true;
    this.emitEvent("record", { currentTime: this.state.currentTime });
  }

  public stopRecording(): void {
    if (!this.state.isRecording) return;

    this.state.isRecording = false;
    this.emitEvent("record", {
      currentTime: this.state.currentTime,
      stopped: true,
    });
  }

  // BPM Control
  public setBPM(bpm: number): void {
    const oldBPM = this.state.bpm;
    this.state.bpm = Math.max(60, Math.min(200, bpm));

    if (oldBPM !== this.state.bpm) {
      this.emitEvent("bpm-change", {
        oldBPM,
        newBPM: this.state.bpm,
        currentTime: this.state.currentTime,
      });

      // Update metronome if running
      if (this.state.isPlaying && this.state.metronomeEnabled) {
        this.stopMetronome();
        this.startMetronome();
      }
    }
  }

  public getBPM(): number {
    return this.state.bpm;
  }

  // Time Signature Control
  public setTimeSignature(numerator: number, denominator: number): void {
    const oldSignature = [...this.state.timeSignature] as [number, number];
    this.state.timeSignature = [numerator, denominator];

    this.emitEvent("time-signature-change", {
      oldSignature,
      newSignature: this.state.timeSignature,
      currentTime: this.state.currentTime,
    });
  }

  public getTimeSignature(): [number, number] {
    return [...this.state.timeSignature] as [number, number];
  }

  // Loop Control
  public setLoopPoints(start: number, end: number): void {
    const oldLoopStart = this.state.loopStart;
    const oldLoopEnd = this.state.loopEnd;

    this.state.loopStart = Math.max(0, start);
    this.state.loopEnd = Math.max(this.state.loopStart + 0.1, end);

    this.emitEvent("loop-points-change", {
      oldLoopStart,
      oldLoopEnd,
      newLoopStart: this.state.loopStart,
      newLoopEnd: this.state.loopEnd,
      currentTime: this.state.currentTime,
    });
  }

  public toggleLoop(): void {
    this.state.isLooping = !this.state.isLooping;
    this.emitEvent("loop", {
      isLooping: this.state.isLooping,
      loopStart: this.state.loopStart,
      loopEnd: this.state.loopEnd,
    });
  }

  public setLoopEnabled(enabled: boolean): void {
    this.state.isLooping = enabled;
    this.emitEvent("loop", {
      isLooping: this.state.isLooping,
      loopStart: this.state.loopStart,
      loopEnd: this.state.loopEnd,
    });
  }

  // Metronome Control
  public toggleMetronome(): void {
    this.state.metronomeEnabled = !this.state.metronomeEnabled;

    if (this.state.metronomeEnabled && this.state.isPlaying) {
      this.startMetronome();
    } else {
      this.stopMetronome();
    }

    this.emitEvent("metronome-toggle", {
      enabled: this.state.metronomeEnabled,
      currentTime: this.state.currentTime,
    });
  }

  public setMetronomeEnabled(enabled: boolean): void {
    this.state.metronomeEnabled = enabled;

    if (enabled && this.state.isPlaying) {
      this.startMetronome();
    } else {
      this.stopMetronome();
    }

    this.emitEvent("metronome-toggle", {
      enabled: this.state.metronomeEnabled,
      currentTime: this.state.currentTime,
    });
  }

  public setMetronomeVolume(volume: number): void {
    this.state.metronomeVolume = Math.max(0, Math.min(1, volume));

    if (this.metronomeGain) {
      this.metronomeGain.gain.value = this.state.metronomeEnabled
        ? this.state.metronomeVolume
        : 0;
    }
  }

  public setMetronomeSound(sound: "click" | "beep" | "tick"): void {
    this.state.metronomeSound = sound;

    if (this.metronomeOscillator) {
      switch (sound) {
        case "click":
          this.metronomeOscillator.frequency.value = 1000;
          this.metronomeOscillator.type = "square";
          break;
        case "beep":
          this.metronomeOscillator.frequency.value = 800;
          this.metronomeOscillator.type = "sine";
          break;
        case "tick":
          this.metronomeOscillator.frequency.value = 1200;
          this.metronomeOscillator.type = "triangle";
          break;
      }
    }
  }

  private startMetronome(): void {
    if (!this.metronomeGain || !this.metronomeOscillator) return;

    this.stopMetronome(); // Stop any existing metronome

    const beatsPerSecond = this.state.bpm / 60;
    const intervalMs = 1000 / beatsPerSecond;

    let beatCount = 0;

    const playClick = () => {
      if (
        !this.metronomeGain ||
        !this.metronomeOscillator ||
        !this.audioContext
      )
        return;

      // Create a short click sound
      const clickGain = this.audioContext.createGain();
      clickGain.connect(this.metronomeGain);
      clickGain.gain.value = this.state.metronomeVolume;
      clickGain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
      clickGain.gain.exponentialRampToValueAtTime(
        0.001,
        this.audioContext.currentTime + 0.1
      );

      // Create click oscillator
      const clickOsc = this.audioContext.createOscillator();
      clickOsc.connect(clickGain);

      // Different sound for downbeat (first beat)
      if (beatCount === 0) {
        clickOsc.frequency.value =
          this.metronomeOscillator.frequency.value * 1.5;
      } else {
        clickOsc.frequency.value = this.metronomeOscillator.frequency.value;
      }

      clickOsc.type = this.metronomeOscillator.type;
      clickOsc.start();
      clickOsc.stop(this.audioContext.currentTime + 0.1);

      beatCount = (beatCount + 1) % this.state.timeSignature[0];
    };

    // Play initial click
    playClick();

    // Schedule subsequent clicks
    this.metronomeInterval = window.setInterval(playClick, intervalMs);
  }

  private stopMetronome(): void {
    if (this.metronomeInterval) {
      clearInterval(this.metronomeInterval);
      this.metronomeInterval = null;
    }

    if (this.metronomeGain) {
      this.metronomeGain.gain.value = 0;
    }
  }

  // Time Control
  public setCurrentTime(time: number): void {
    this.state.currentTime = Math.max(0, time);
  }

  public getCurrentTime(): number {
    return this.state.currentTime;
  }

  public getCurrentTimeFormatted(): string {
    const minutes = Math.floor(this.state.currentTime / 60);
    const seconds = Math.floor(this.state.currentTime % 60);
    const milliseconds = Math.floor((this.state.currentTime % 1) * 1000);
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}.${milliseconds.toString().padStart(3, "0")}`;
  }

  public getCurrentBeat(): number {
    const beatsPerSecond = this.state.bpm / 60;
    return (
      (this.state.currentTime * beatsPerSecond) % this.state.timeSignature[0]
    );
  }

  public getCurrentBar(): number {
    const beatsPerSecond = this.state.bpm / 60;
    const beatsPerBar = this.state.timeSignature[0];
    return Math.floor((this.state.currentTime * beatsPerSecond) / beatsPerBar);
  }

  // State Getters
  public getState(): Readonly<TransportState> {
    return { ...this.state };
  }

  public isPlaying(): boolean {
    return this.state.isPlaying;
  }

  public isRecording(): boolean {
    return this.state.isRecording;
  }

  public isLooping(): boolean {
    return this.state.isLooping;
  }

  public isMetronomeEnabled(): boolean {
    return this.state.metronomeEnabled;
  }

  // Event System
  public addEventListener(
    type: TransportEventType,
    listener: (event: TransportEvent) => void
  ): void {
    if (!this.eventListeners.has(type)) {
      this.eventListeners.set(type, []);
    }
    this.eventListeners.get(type)!.push(listener);
  }

  public removeEventListener(
    type: TransportEventType,
    listener: (event: TransportEvent) => void
  ): void {
    const listeners = this.eventListeners.get(type);
    if (listeners) {
      const index = listeners.indexOf(listener);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  private emitEvent(type: TransportEventType, data?: any): void {
    const event: TransportEvent = {
      type,
      timestamp: this.audioContext?.currentTime || 0,
      data,
    };

    const listeners = this.eventListeners.get(type);
    if (listeners) {
      listeners.forEach(listener => {
        try {
          listener(event);
        } catch (error) {
          console.error(
            `Error in transport event listener for ${type}:`,
            error
          );
        }
      });
    }
  }

  // Scheduling
  public scheduleEvent(time: number, callback: () => void): void {
    if (!this.audioContext) {
      console.warn("AudioContext not initialized, cannot schedule event");
      return;
    }
    const scheduledTime = this.audioContext.currentTime + time;
    this.scheduledEvents.set(scheduledTime, callback);

    // Use setTimeout for approximate scheduling
    setTimeout(() => {
      if (this.scheduledEvents.has(scheduledTime)) {
        callback();
        this.scheduledEvents.delete(scheduledTime);
      }
    }, time * 1000);
  }

  public cancelScheduledEvent(time: number): void {
    this.scheduledEvents.delete(time);
  }

  public clearScheduledEvents(): void {
    this.scheduledEvents.clear();
  }

  // Configuration
  public configure(config: Partial<TransportConfig>): void {
    if (config.bpm !== undefined) {
      this.setBPM(config.bpm);
    }

    if (config.timeSignature !== undefined) {
      this.setTimeSignature(config.timeSignature[0], config.timeSignature[1]);
    }

    if (config.loopStart !== undefined && config.loopEnd !== undefined) {
      this.setLoopPoints(config.loopStart, config.loopEnd);
    }

    if (config.metronomeEnabled !== undefined) {
      this.setMetronomeEnabled(config.metronomeEnabled);
    }

    if (config.metronomeVolume !== undefined) {
      this.setMetronomeVolume(config.metronomeVolume);
    }

    if (config.metronomeSound !== undefined) {
      this.setMetronomeSound(config.metronomeSound);
    }
  }

  // Cleanup
  public dispose(): void {
    this.stop();

    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    if (this.metronomeOscillator) {
      this.metronomeOscillator.stop();
      this.metronomeOscillator.disconnect();
      this.metronomeOscillator = null;
    }

    if (this.metronomeGain) {
      this.metronomeGain.disconnect();
      this.metronomeGain = null;
    }

    this.eventListeners.clear();
    this.scheduledEvents.clear();
  }
}
