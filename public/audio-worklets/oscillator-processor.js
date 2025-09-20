class OscillatorProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.phase = 0;
    this.frequency = 440;
    this.waveform = "sine";
    this.detune = 0;
    this.amplitude = 0.5;
    this.port.onmessage = event => {
      this.handleMessage(event.data);
    };
  }

  handleMessage(message) {
    switch (message.type) {
      case "parameter":
        if (message.parameter === "frequency") {
          this.frequency = message.value;
        } else if (message.parameter === "waveform") {
          this.waveform = message.value;
        } else if (message.parameter === "detune") {
          this.detune = message.value;
        } else if (message.parameter === "amplitude") {
          this.amplitude = message.value;
        }
        break;
    }
  }

  generateSine(phase) {
    return Math.sin(phase * 2 * Math.PI);
  }

  generateSquare(phase) {
    return phase < 0.5 ? 1 : -1;
  }

  generateSawtooth(phase) {
    return 2 * phase - 1;
  }

  generateTriangle(phase) {
    if (phase < 0.5) {
      return 4 * phase - 1;
    } else {
      return 3 - 4 * phase;
    }
  }

  generateWaveform(phase) {
    switch (this.waveform) {
      case "sine":
        return this.generateSine(phase);
      case "square":
        return this.generateSquare(phase);
      case "sawtooth":
        return this.generateSawtooth(phase);
      case "triangle":
        return this.generateTriangle(phase);
      default:
        return this.generateSine(phase);
    }
  }

  process(inputs, outputs, parameters) {
    const output = outputs[0];
    const outputChannel = output[0];

    // Get parameter values (with automation support)
    const frequency = parameters.frequency
      ? parameters.frequency[0]
      : this.frequency;
    const detune = parameters.detune ? parameters.detune[0] : this.detune;
    const amplitude = parameters.amplitude
      ? parameters.amplitude[0]
      : this.amplitude;

    // Calculate effective frequency with detune
    const effectiveFrequency = frequency * Math.pow(2, detune / 1200);

    // Generate samples
    for (let i = 0; i < outputChannel.length; i++) {
      // Calculate phase increment
      const phaseIncrement = effectiveFrequency / sampleRate;

      // Generate sample
      const sample = this.generateWaveform(this.phase) * amplitude;
      outputChannel[i] = sample;

      // Update phase
      this.phase += phaseIncrement;
      if (this.phase >= 1) {
        this.phase -= 1;
      }
    }

    return true; // Keep processor alive
  }

  static get parameterDescriptors() {
    return [
      {
        name: "frequency",
        defaultValue: 440,
        minValue: 20,
        maxValue: 20000,
        automationRate: "a-rate",
      },
      {
        name: "detune",
        defaultValue: 0,
        minValue: -1200,
        maxValue: 1200,
        automationRate: "a-rate",
      },
      {
        name: "amplitude",
        defaultValue: 0.5,
        minValue: 0,
        maxValue: 1,
        automationRate: "a-rate",
      },
    ];
  }
}

registerProcessor("oscillator-processor", OscillatorProcessor);
