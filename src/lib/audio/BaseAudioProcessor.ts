export interface AudioParameter {
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
}

export interface AudioProcessorMessage {
  type: "parameter" | "control" | "data";
  parameter?: string;
  value?: number;
  data?: any;
}

export abstract class BaseAudioProcessor {
  protected parameters: Map<string, AudioParameter> = new Map();
  protected sampleRate: number = 48000;
  protected blockSize: number = 128;

  constructor(sampleRate: number = 48000, blockSize: number = 128) {
    this.sampleRate = sampleRate;
    this.blockSize = blockSize;
  }

  public addParameter(name: string, parameter: AudioParameter): void {
    this.parameters.set(name, parameter);
  }

  public getParameter(name: string): AudioParameter | undefined {
    return this.parameters.get(name);
  }

  public setParameter(name: string, value: number): void {
    const param = this.parameters.get(name);
    if (param) {
      param.value = Math.max(param.min, Math.min(param.max, value));
    }
  }

  public getParameterValue(name: string): number {
    const param = this.parameters.get(name);
    return param ? param.value : 0;
  }

  public process(inputs: Float32Array[], outputs: Float32Array[]): void {
    // Override in subclasses
  }

  public handleMessage(message: AudioProcessorMessage): void {
    switch (message.type) {
      case "parameter":
        if (message.parameter && typeof message.value === "number") {
          this.setParameter(message.parameter, message.value);
        }
        break;
      case "control":
        this.handleControlMessage(message);
        break;
      case "data":
        this.handleDataMessage(message);
        break;
    }
  }

  protected handleControlMessage(message: AudioProcessorMessage): void {
    // Override in subclasses for control messages
  }

  protected handleDataMessage(message: AudioProcessorMessage): void {
    // Override in subclasses for data messages
  }

  protected linearInterpolation(
    startValue: number,
    endValue: number,
    t: number
  ): number {
    return startValue + (endValue - startValue) * t;
  }

  protected exponentialInterpolation(
    startValue: number,
    endValue: number,
    t: number
  ): number {
    return startValue * Math.pow(endValue / startValue, t);
  }

  protected clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
  }

  protected dbToGain(db: number): number {
    return Math.pow(10, db / 20);
  }

  protected gainToDb(gain: number): number {
    return 20 * Math.log10(gain);
  }

  protected midiToFrequency(midiNote: number): number {
    return 440 * Math.pow(2, (midiNote - 69) / 12);
  }

  protected frequencyToMidi(frequency: number): number {
    return 69 + 12 * Math.log2(frequency / 440);
  }
}
