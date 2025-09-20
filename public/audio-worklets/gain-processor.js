class GainProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.gain = 1.0;
    this.mute = false;
    this.port.onmessage = event => {
      this.handleMessage(event.data);
    };
  }

  handleMessage(message) {
    switch (message.type) {
      case "parameter":
        if (message.parameter === "gain") {
          this.gain = message.value;
        } else if (message.parameter === "mute") {
          this.mute = message.value;
        }
        break;
    }
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    const output = outputs[0];

    if (!input || !output) {
      return true;
    }

    // Get parameter values
    const gain = parameters.gain ? parameters.gain[0] : this.gain;
    const mute = parameters.mute ? parameters.mute[0] : this.mute;

    // Process each channel
    for (let channel = 0; channel < input.length; channel++) {
      const inputChannel = input[channel];
      const outputChannel = output[channel];

      if (mute) {
        // Mute output
        for (let i = 0; i < outputChannel.length; i++) {
          outputChannel[i] = 0;
        }
      } else {
        // Apply gain
        for (let i = 0; i < outputChannel.length; i++) {
          outputChannel[i] = inputChannel[i] * gain;
        }
      }
    }

    return true; // Keep processor alive
  }

  static get parameterDescriptors() {
    return [
      {
        name: "gain",
        defaultValue: 1.0,
        minValue: 0,
        maxValue: 2.0,
        automationRate: "a-rate",
      },
      {
        name: "mute",
        defaultValue: 0,
        minValue: 0,
        maxValue: 1,
        automationRate: "k-rate",
      },
    ];
  }
}

registerProcessor("gain-processor", GainProcessor);
