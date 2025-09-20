class ReverbProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.roomSize = 0.5;
    this.damping = 0.5;
    this.wet = 0.3;
    this.dry = 0.7;
    this.freeze = 0;

    // Allpass filter coefficients
    this.allpassCoeffs = [];
    this.allpassDelays = [];
    this.allpassIndices = [];

    // Comb filter coefficients
    this.combCoeffs = [];
    this.combDelays = [];
    this.combIndices = [];

    this.initializeFilters();

    this.port.onmessage = event => {
      this.handleMessage(event.data);
    };
  }

  handleMessage(message) {
    switch (message.type) {
      case "parameter":
        if (message.parameter === "roomSize") {
          this.roomSize = Math.max(0, Math.min(1, message.value));
          this.updateFilterCoefficients();
        } else if (message.parameter === "damping") {
          this.damping = Math.max(0, Math.min(1, message.value));
          this.updateFilterCoefficients();
        } else if (message.parameter === "wet") {
          this.wet = Math.max(0, Math.min(1, message.value));
        } else if (message.parameter === "dry") {
          this.dry = Math.max(0, Math.min(1, message.value));
        } else if (message.parameter === "freeze") {
          this.freeze = Math.max(0, Math.min(1, message.value));
        }
        break;
    }
  }

  initializeFilters() {
    // Allpass filter delays (in samples)
    const allpassDelays = [556, 441, 341, 225];

    // Comb filter delays (in samples)
    const combDelays = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];

    // Initialize allpass filters
    for (let i = 0; i < allpassDelays.length; i++) {
      this.allpassDelays.push(new Float32Array(allpassDelays[i]));
      this.allpassIndices.push(0);
      this.allpassCoeffs.push(0.5);
    }

    // Initialize comb filters
    for (let i = 0; i < combDelays.length; i++) {
      this.combDelays.push(new Float32Array(combDelays[i]));
      this.combIndices.push(0);
      this.combCoeffs.push(0.5);
    }

    this.updateFilterCoefficients();
  }

  updateFilterCoefficients() {
    // Update allpass filter coefficients
    for (let i = 0; i < this.allpassCoeffs.length; i++) {
      this.allpassCoeffs[i] = 0.5 * (1 - this.roomSize);
    }

    // Update comb filter coefficients
    for (let i = 0; i < this.combCoeffs.length; i++) {
      this.combCoeffs[i] = this.roomSize * (1 - this.damping);
    }
  }

  processAllpass(input, delayBuffer, coeff, index) {
    const output = input + delayBuffer[index] * coeff;
    delayBuffer[index] = input - output * coeff;
    return output;
  }

  processComb(input, delayBuffer, coeff, index) {
    const output = delayBuffer[index];
    delayBuffer[index] = input + output * coeff;
    return output;
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    const output = outputs[0];

    if (!input || !output) {
      return true;
    }

    // Get parameter values
    const roomSize = parameters.roomSize
      ? parameters.roomSize[0]
      : this.roomSize;
    const damping = parameters.damping ? parameters.damping[0] : this.damping;
    const wet = parameters.wet ? parameters.wet[0] : this.wet;
    const dry = parameters.dry ? parameters.dry[0] : this.dry;
    const freeze = parameters.freeze ? parameters.freeze[0] : this.freeze;

    // Update coefficients if parameters changed
    if (roomSize !== this.roomSize || damping !== this.damping) {
      this.roomSize = roomSize;
      this.damping = damping;
      this.updateFilterCoefficients();
    }

    // Process each channel
    for (let channel = 0; channel < input.length; channel++) {
      const inputChannel = input[channel];
      const outputChannel = output[channel];

      for (let i = 0; i < inputChannel.length; i++) {
        const inputSample = inputChannel[i];

        // Process through allpass filters
        let processedSample = inputSample;
        for (let j = 0; j < this.allpassDelays.length; j++) {
          processedSample = this.processAllpass(
            processedSample,
            this.allpassDelays[j],
            this.allpassCoeffs[j],
            this.allpassIndices[j]
          );
          this.allpassIndices[j] =
            (this.allpassIndices[j] + 1) % this.allpassDelays[j].length;
        }

        // Process through comb filters
        let reverbOutput = 0;
        for (let j = 0; j < this.combDelays.length; j++) {
          const combOutput = this.processComb(
            processedSample,
            this.combDelays[j],
            this.combCoeffs[j],
            this.combIndices[j]
          );
          reverbOutput += combOutput;
          this.combIndices[j] =
            (this.combIndices[j] + 1) % this.combDelays[j].length;
        }

        // Apply freeze effect
        if (freeze > 0) {
          reverbOutput *= 1 + freeze * 10;
        }

        // Mix dry and wet signals
        const outputSample = inputSample * dry + reverbOutput * wet * 0.1;

        // Output the mixed signal
        outputChannel[i] = outputSample;
      }
    }

    return true; // Keep processor alive
  }

  static get parameterDescriptors() {
    return [
      {
        name: "roomSize",
        defaultValue: 0.5,
        minValue: 0,
        maxValue: 1,
        automationRate: "a-rate",
      },
      {
        name: "damping",
        defaultValue: 0.5,
        minValue: 0,
        maxValue: 1,
        automationRate: "a-rate",
      },
      {
        name: "wet",
        defaultValue: 0.3,
        minValue: 0,
        maxValue: 1,
        automationRate: "a-rate",
      },
      {
        name: "dry",
        defaultValue: 0.7,
        minValue: 0,
        maxValue: 1,
        automationRate: "a-rate",
      },
      {
        name: "freeze",
        defaultValue: 0,
        minValue: 0,
        maxValue: 1,
        automationRate: "a-rate",
      },
    ];
  }
}

registerProcessor("reverb-processor", ReverbProcessor);
