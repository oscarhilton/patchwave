class LFOProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.phase = 0;
    this.frequency = 1; // LFO frequency in Hz (typically 0.1 to 20 Hz)
    this.waveform = "sine";
    this.amplitude = 1; // Modulation depth (0 to 1)
    this.offset = 0; // DC offset (0 to 1)
    this.enabled = true;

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
        } else if (message.parameter === "amplitude") {
          this.amplitude = message.value;
        } else if (message.parameter === "offset") {
          this.offset = message.value;
        } else if (message.parameter === "enabled") {
          this.enabled = message.value;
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

  generateRamp(phase) {
    return phase;
  }

  generateWaveform(phase) {
    if (!this.enabled) {
      return this.offset;
    }

    let value = 0;
    switch (this.waveform) {
      case "sine":
        value = this.generateSine(phase);
        break;
      case "square":
        value = this.generateSquare(phase);
        break;
      case "sawtooth":
        value = this.generateSawtooth(phase);
        break;
      case "triangle":
        value = this.generateTriangle(phase);
        break;
      case "ramp":
        value = this.generateRamp(phase);
        break;
      default:
        value = this.generateSine(phase);
    }

    // Apply amplitude and offset
    return value * this.amplitude + this.offset;
  }

  process(inputs, outputs, parameters) {
    const output = outputs[0];
    const outputChannel = output[0];

    // Get parameter values (with automation support)
    const frequency = parameters.frequency
      ? parameters.frequency[0]
      : this.frequency;
    const amplitude = parameters.amplitude
      ? parameters.amplitude[0]
      : this.amplitude;
    const offset = parameters.offset ? parameters.offset[0] : this.offset;
    const enabled = parameters.enabled
      ? parameters.enabled[0] > 0.5
      : this.enabled;

    // Generate LFO samples
    for (let i = 0; i < outputChannel.length; i++) {
      // Calculate phase increment based on LFO frequency
      const phaseIncrement = frequency / sampleRate;

      // Generate LFO sample
      const sample = this.generateWaveform(this.phase);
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
        defaultValue: 1,
        minValue: 0.01,
        maxValue: 50,
        automationRate: "a-rate",
      },
      {
        name: "amplitude",
        defaultValue: 1,
        minValue: 0,
        maxValue: 1,
        automationRate: "a-rate",
      },
      {
        name: "offset",
        defaultValue: 0,
        minValue: 0,
        maxValue: 1,
        automationRate: "a-rate",
      },
      {
        name: "enabled",
        defaultValue: 1,
        minValue: 0,
        maxValue: 1,
        automationRate: "a-rate",
      },
    ];
  }
}

registerProcessor("lfo-processor", LFOProcessor);
