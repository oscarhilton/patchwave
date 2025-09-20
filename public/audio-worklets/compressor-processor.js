class CompressorProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.threshold = -20; // dB
    this.ratio = 4;
    this.attack = 0.003; // 3ms
    this.release = 0.1; // 100ms
    this.knee = 2; // dB
    this.makeupGain = 0; // dB

    // Internal state
    this.envelope = 0;
    this.gainReduction = 0;

    this.port.onmessage = event => {
      this.handleMessage(event.data);
    };
  }

  handleMessage(message) {
    switch (message.type) {
      case "parameter":
        if (message.parameter === "threshold") {
          this.threshold = message.value;
        } else if (message.parameter === "ratio") {
          this.ratio = Math.max(1, message.value);
        } else if (message.parameter === "attack") {
          this.attack = Math.max(0.001, message.value);
        } else if (message.parameter === "release") {
          this.release = Math.max(0.001, message.value);
        } else if (message.parameter === "knee") {
          this.knee = Math.max(0, message.value);
        } else if (message.parameter === "makeupGain") {
          this.makeupGain = message.value;
        }
        break;
    }
  }

  // Convert linear gain to dB
  linearToDb(linear) {
    return 20 * Math.log10(Math.max(linear, 1e-10));
  }

  // Convert dB to linear gain
  dbToLinear(db) {
    return Math.pow(10, db / 20);
  }

  // Soft knee compression curve
  getCompressionCurve(inputDb, threshold, ratio, knee) {
    const kneeStart = threshold - knee / 2;
    const kneeEnd = threshold + knee / 2;

    if (inputDb < kneeStart) {
      return inputDb; // No compression
    } else if (inputDb <= kneeEnd) {
      // Soft knee region
      const kneeRatio = (inputDb - kneeStart) / knee;
      const softRatio = 1 + (ratio - 1) * kneeRatio;
      return threshold + (inputDb - threshold) / softRatio;
    } else {
      // Hard compression
      return threshold + (inputDb - threshold) / ratio;
    }
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    const output = outputs[0];

    if (!input || !output) {
      return true;
    }

    // Get parameter values
    const threshold = parameters.threshold
      ? parameters.threshold[0]
      : this.threshold;
    const ratio = parameters.ratio ? parameters.ratio[0] : this.ratio;
    const attack = parameters.attack ? parameters.attack[0] : this.attack;
    const release = parameters.release ? parameters.release[0] : this.release;
    const knee = parameters.knee ? parameters.knee[0] : this.knee;
    const makeupGain = parameters.makeupGain
      ? parameters.makeupGain[0]
      : this.makeupGain;

    // Calculate attack and release coefficients
    const attackCoeff = Math.exp(-1 / (attack * sampleRate));
    const releaseCoeff = Math.exp(-1 / (release * sampleRate));

    // Process each channel
    for (let channel = 0; channel < input.length; channel++) {
      const inputChannel = input[channel];
      const outputChannel = output[channel];

      for (let i = 0; i < inputChannel.length; i++) {
        const inputSample = inputChannel[i];

        // Calculate input level in dB
        const inputLevel = Math.abs(inputSample);
        const inputDb = this.linearToDb(inputLevel);

        // Calculate compression curve
        const compressedDb = this.getCompressionCurve(
          inputDb,
          threshold,
          ratio,
          knee
        );

        // Calculate gain reduction
        const targetGainReduction = inputDb - compressedDb;

        // Apply attack/release to gain reduction
        if (targetGainReduction > this.gainReduction) {
          // Attack
          this.gainReduction =
            targetGainReduction +
            (this.gainReduction - targetGainReduction) * attackCoeff;
        } else {
          // Release
          this.gainReduction =
            targetGainReduction +
            (this.gainReduction - targetGainReduction) * releaseCoeff;
        }

        // Convert gain reduction to linear gain
        const gainReductionLinear = this.dbToLinear(-this.gainReduction);

        // Apply makeup gain
        const makeupGainLinear = this.dbToLinear(makeupGain);

        // Calculate final gain
        const finalGain = gainReductionLinear * makeupGainLinear;

        // Apply compression
        const outputSample = inputSample * finalGain;

        // Output the compressed signal
        outputChannel[i] = outputSample;
      }
    }

    return true; // Keep processor alive
  }

  static get parameterDescriptors() {
    return [
      {
        name: "threshold",
        defaultValue: -20,
        minValue: -60,
        maxValue: 0,
        automationRate: "a-rate",
      },
      {
        name: "ratio",
        defaultValue: 4,
        minValue: 1,
        maxValue: 20,
        automationRate: "a-rate",
      },
      {
        name: "attack",
        defaultValue: 0.003,
        minValue: 0.001,
        maxValue: 0.1,
        automationRate: "a-rate",
      },
      {
        name: "release",
        defaultValue: 0.1,
        minValue: 0.001,
        maxValue: 1.0,
        automationRate: "a-rate",
      },
      {
        name: "knee",
        defaultValue: 2,
        minValue: 0,
        maxValue: 10,
        automationRate: "a-rate",
      },
      {
        name: "makeupGain",
        defaultValue: 0,
        minValue: 0,
        maxValue: 20,
        automationRate: "a-rate",
      },
    ];
  }
}

registerProcessor("compressor-processor", CompressorProcessor);
