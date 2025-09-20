class FilterProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.frequency = 1000;
    this.q = 1.0;
    this.type = "lowpass";
    this.port.onmessage = event => {
      this.handleMessage(event.data);
    };
  }

  handleMessage(message) {
    switch (message.type) {
      case "parameter":
        if (message.parameter === "frequency") {
          this.frequency = message.value;
        } else if (message.parameter === "q") {
          this.q = message.value;
        } else if (message.parameter === "type") {
          this.type = message.value;
        }
        break;
    }
  }

  // Biquad filter implementation
  process(inputs, outputs, parameters) {
    const input = inputs[0];
    const output = outputs[0];

    if (!input || !output) {
      return true;
    }

    // Get parameter values
    const frequency = parameters.frequency
      ? parameters.frequency[0]
      : this.frequency;
    const q = parameters.q ? parameters.q[0] : this.q;
    const type = this.type;

    // Calculate filter coefficients
    const w = (2 * Math.PI * frequency) / sampleRate;
    const cosw = Math.cos(w);
    const sinw = Math.sin(w);
    const alpha = sinw / (2 * q);

    let b0, b1, b2, a0, a1, a2;

    switch (type) {
      case "lowpass":
        b0 = (1 - cosw) / 2;
        b1 = 1 - cosw;
        b2 = (1 - cosw) / 2;
        a0 = 1 + alpha;
        a1 = -2 * cosw;
        a2 = 1 - alpha;
        break;
      case "highpass":
        b0 = (1 + cosw) / 2;
        b1 = -(1 + cosw);
        b2 = (1 + cosw) / 2;
        a0 = 1 + alpha;
        a1 = -2 * cosw;
        a2 = 1 - alpha;
        break;
      case "bandpass":
        b0 = sinw / 2;
        b1 = 0;
        b2 = -sinw / 2;
        a0 = 1 + alpha;
        a1 = -2 * cosw;
        a2 = 1 - alpha;
        break;
      case "notch":
        b0 = 1;
        b1 = -2 * cosw;
        b2 = 1;
        a0 = 1 + alpha;
        a1 = -2 * cosw;
        a2 = 1 - alpha;
        break;
      default:
        // Lowpass as default
        b0 = (1 - cosw) / 2;
        b1 = 1 - cosw;
        b2 = (1 - cosw) / 2;
        a0 = 1 + alpha;
        a1 = -2 * cosw;
        a2 = 1 - alpha;
    }

    // Normalize coefficients
    b0 /= a0;
    b1 /= a0;
    b2 /= a0;
    a1 /= a0;
    a2 /= a0;

    // Process each channel
    for (let channel = 0; channel < input.length; channel++) {
      const inputChannel = input[channel];
      const outputChannel = output[channel];

      // Initialize filter state (this should be stored per channel)
      let x1 = 0,
        x2 = 0,
        y1 = 0,
        y2 = 0;

      for (let i = 0; i < outputChannel.length; i++) {
        const x = inputChannel[i];
        const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;

        outputChannel[i] = y;

        // Update filter state
        x2 = x1;
        x1 = x;
        y2 = y1;
        y1 = y;
      }
    }

    return true; // Keep processor alive
  }

  static get parameterDescriptors() {
    return [
      {
        name: "frequency",
        defaultValue: 1000,
        minValue: 20,
        maxValue: 20000,
        automationRate: "a-rate",
      },
      {
        name: "q",
        defaultValue: 1.0,
        minValue: 0.1,
        maxValue: 30,
        automationRate: "a-rate",
      },
    ];
  }
}

registerProcessor("filter-processor", FilterProcessor);
