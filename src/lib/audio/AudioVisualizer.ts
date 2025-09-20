import { AudioContextManager } from "./AudioContextManager";

export interface VisualizationConfig {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  type: "waveform" | "spectrum" | "both";
  updateRate: number; // FPS
}

export class AudioVisualizer {
  private static instance: AudioVisualizer;
  private contextManager: AudioContextManager;
  private analyser: AnalyserNode | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private canvasContext: CanvasRenderingContext2D | null = null;
  private animationId: number | null = null;
  private isVisualizing = false;
  private config: VisualizationConfig | null = null;
  private dataArray: Uint8Array | null = null;
  private frequencyData: Uint8Array | null = null;
  private timeData: Uint8Array | null = null;

  private constructor() {
    this.contextManager = AudioContextManager.getInstance();
  }

  public static getInstance(): AudioVisualizer {
    if (!AudioVisualizer.instance) {
      AudioVisualizer.instance = new AudioVisualizer();
    }
    return AudioVisualizer.instance;
  }

  public async initialize(config: VisualizationConfig): Promise<void> {
    try {
      this.config = config;
      this.canvas = config.canvas;
      this.canvasContext = this.canvas.getContext("2d");

      if (!this.canvasContext) {
        throw new Error("Failed to get canvas context");
      }

      // Ensure AudioContext is available
      try {
        this.contextManager.getContext();
      } catch (error) {
        throw new Error("AudioContext not initialized");
      }

      // Create analyser node
      const audioContext = this.contextManager.getContext();
      this.analyser = audioContext.createAnalyser();

      // Configure analyser for optimal performance
      this.analyser.fftSize = 2048; // Higher resolution
      this.analyser.smoothingTimeConstant = 0.8; // Smooth transitions

      // Create data arrays
      const bufferLength = this.analyser.frequencyBinCount;
      this.frequencyData = new Uint8Array(bufferLength);
      this.timeData = new Uint8Array(bufferLength);

      // Set up canvas
      this.canvas.width = config.width;
      this.canvas.height = config.height;

      console.log("AudioVisualizer initialized successfully");
    } catch (error) {
      console.error("Failed to initialize AudioVisualizer:", error);
      throw error;
    }
  }

  public connectToNode(audioNode: AudioNode): void {
    if (!this.analyser) {
      throw new Error("Visualizer not initialized");
    }

    audioNode.connect(this.analyser);
    console.log("Connected visualizer to audio node");
  }

  public startVisualization(): void {
    if (
      !this.canvas ||
      !this.canvasContext ||
      !this.analyser ||
      this.isVisualizing
    ) {
      return;
    }

    this.isVisualizing = true;
    this.animate();
    console.log("Started audio visualization");
  }

  public stopVisualization(): void {
    this.isVisualizing = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    console.log("Stopped audio visualization");
  }

  private animate(): void {
    if (
      !this.isVisualizing ||
      !this.canvas ||
      !this.canvasContext ||
      !this.analyser
    ) {
      return;
    }

    // Get frequency data
    this.analyser.getByteFrequencyData(this.frequencyData!);
    this.analyser.getByteTimeDomainData(this.timeData!);

    // Clear canvas
    this.canvasContext.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw based on configuration
    if (this.config!.type === "waveform" || this.config!.type === "both") {
      this.drawWaveform();
    }

    if (this.config!.type === "spectrum" || this.config!.type === "both") {
      this.drawSpectrum();
    }

    // Continue animation
    this.animationId = requestAnimationFrame(() => this.animate());
  }

  private drawWaveform(): void {
    if (!this.canvas || !this.canvasContext || !this.timeData) return;

    const { width, height } = this.canvas;
    const sliceWidth = width / this.timeData.length;

    this.canvasContext.strokeStyle = "#3b82f6";
    this.canvasContext.lineWidth = 2;
    this.canvasContext.beginPath();

    let x = 0;
    for (let i = 0; i < this.timeData.length; i++) {
      const v = this.timeData[i] / 128.0;
      const y = (v * height) / 2;

      if (i === 0) {
        this.canvasContext.moveTo(x, y);
      } else {
        this.canvasContext.lineTo(x, y);
      }

      x += sliceWidth;
    }

    this.canvasContext.stroke();
  }

  private drawSpectrum(): void {
    if (!this.canvas || !this.canvasContext || !this.frequencyData) return;

    const { width, height } = this.canvas;
    const barWidth = width / this.frequencyData.length;

    // Create gradient
    const gradient = this.canvasContext.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#ef4444");
    gradient.addColorStop(0.5, "#f59e0b");
    gradient.addColorStop(1, "#10b981");

    this.canvasContext.fillStyle = gradient;

    for (let i = 0; i < this.frequencyData.length; i++) {
      const barHeight = (this.frequencyData[i] / 255) * height;

      this.canvasContext.fillRect(
        i * barWidth,
        height - barHeight,
        barWidth - 1,
        barHeight
      );
    }
  }

  public getFrequencyData(): Uint8Array | null {
    return this.frequencyData;
  }

  public getTimeData(): Uint8Array | null {
    return this.timeData;
  }

  public getFrequencyAtHz(frequency: number): number {
    if (!this.analyser || !this.frequencyData) return 0;

    const sampleRate = this.contextManager.getSampleRate();
    const nyquist = sampleRate / 2;
    const index = Math.round((frequency / nyquist) * this.frequencyData.length);

    return (
      this.frequencyData[Math.min(index, this.frequencyData.length - 1)] / 255
    );
  }

  public getPeakFrequency(): number {
    if (!this.analyser || !this.frequencyData) return 0;

    let maxValue = 0;
    let maxIndex = 0;

    for (let i = 0; i < this.frequencyData.length; i++) {
      if (this.frequencyData[i] > maxValue) {
        maxValue = this.frequencyData[i];
        maxIndex = i;
      }
    }

    const sampleRate = this.contextManager.getSampleRate();
    const nyquist = sampleRate / 2;
    return (maxIndex / this.frequencyData.length) * nyquist;
  }

  public getRMS(): number {
    if (!this.timeData) return 0;

    let sum = 0;
    for (let i = 0; i < this.timeData.length; i++) {
      const normalized = (this.timeData[i] - 128) / 128;
      sum += normalized * normalized;
    }

    return Math.sqrt(sum / this.timeData.length);
  }

  public getPeak(): number {
    if (!this.timeData) return 0;

    let max = 0;
    for (let i = 0; i < this.timeData.length; i++) {
      const normalized = Math.abs((this.timeData[i] - 128) / 128);
      max = Math.max(max, normalized);
    }

    return max;
  }

  public updateConfig(newConfig: Partial<VisualizationConfig>): void {
    if (this.config) {
      this.config = { ...this.config, ...newConfig };

      if (newConfig.width && newConfig.height && this.canvas) {
        this.canvas.width = newConfig.width;
        this.canvas.height = newConfig.height;
      }
    }
  }

  public destroy(): void {
    this.stopVisualization();
    this.analyser = null;
    this.canvas = null;
    this.canvasContext = null;
    this.dataArray = null;
    this.frequencyData = null;
    this.timeData = null;
    this.config = null;
  }
}
