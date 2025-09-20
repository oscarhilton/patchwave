class DelayProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.delayTime = 0.1; // 100ms
    this.feedback = 0.3;
    this.wet = 0.5;
    this.dry = 0.5;
    this.maxDelayTime = 1.0; // 1 second max
    this.bufferSize = 0;
    this.buffer = null;
    this.writeIndex = 0;
    this.readIndex = 0;

    this.port.onmessage = event => {
      this.handleMessage(event.data);
    };
  }

  handleMessage(message) {
    switch (message.type) {
      case "parameter":
        if (message.parameter === "delayTime") {
          this.delayTime = Math.min(message.value, this.maxDelayTime);
        } else if (message.parameter === "feedback") {
          this.feedback = Math.max(0, Math.min(1, message.value));
        } else if (message.parameter === "wet") {
          this.wet = Math.max(0, Math.min(1, message.value));
        } else if (message.parameter === "dry") {
          this.dry = Math.max(0, Math.min(1, message.value));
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
    const delayTime = parameters.delayTime
      ? parameters.delayTime[0]
      : this.delayTime;
    const feedback = parameters.feedback
      ? parameters.feedback[0]
      : this.feedback;
    const wet = parameters.wet ? parameters.wet[0] : this.wet;
    const dry = parameters.dry ? parameters.dry[0] : this.dry;

    // Calculate buffer size needed
    const requiredBufferSize = Math.ceil(delayTime * sampleRate);

    // Initialize or resize buffer if needed
    if (!this.buffer || this.bufferSize !== requiredBufferSize) {
      this.bufferSize = requiredBufferSize;
      this.buffer = new Float32Array(this.bufferSize);
      this.writeIndex = 0;
      this.readIndex = 0;
    }

    // Process each channel
    for (let channel = 0; channel < input.length; channel++) {
      const inputChannel = input[channel];
      const outputChannel = output[channel];

      for (let i = 0; i < inputChannel.length; i++) {
        const inputSample = inputChannel[i];

        // Calculate read index with delay
        const delaySamples = Math.floor(delayTime * sampleRate);
        this.readIndex =
          (this.writeIndex - delaySamples + this.bufferSize) % this.bufferSize;

        // Get delayed sample
        const delayedSample = this.buffer[this.readIndex];

        // Mix dry and wet signals
        const outputSample = inputSample * dry + delayedSample * wet;

        // Store input + feedback for next iteration
        this.buffer[this.writeIndex] = inputSample + delayedSample * feedback;

        // Output the mixed signal
        outputChannel[i] = outputSample;

        // Update write index
        this.writeIndex = (this.writeIndex + 1) % this.bufferSize;
      }
    }

    return true; // Keep processor alive
  }

  static get parameterDescriptors() {
    return [
      {
        name: "delayTime",
        defaultValue: 0.1,
        minValue: 0.001,
        maxValue: 1.0,
        automationRate: "a-rate",
      },
      {
        name: "feedback",
        defaultValue: 0.3,
        minValue: 0,
        maxValue: 0.95,
        automationRate: "a-rate",
      },
      {
        name: "wet",
        defaultValue: 0.5,
        minValue: 0,
        maxValue: 1,
        automationRate: "a-rate",
      },
      {
        name: "dry",
        defaultValue: 0.5,
        minValue: 0,
        maxValue: 1,
        automationRate: "a-rate",
      },
    ];
  }
}

registerProcessor("delay-processor", DelayProcessor);
