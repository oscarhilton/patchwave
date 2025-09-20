# WebAudio Engine Implementation

This directory contains the complete WebAudio engine implementation for the Patchwave project, providing low-latency audio processing with AudioWorklets and real-time parameter control.

## Architecture

### Core Components

1. **AudioContextManager** - Manages the WebAudio context lifecycle
2. **AudioRouter** - Handles audio node connections and routing
3. **AudioEngine** - Main orchestrator that integrates all components
4. **AudioVisualizer** - Provides real-time audio visualization
5. **BaseAudioProcessor** - Base class for audio parameter management

### AudioWorklets

- **oscillator-processor.js** - Generates waveforms (sine, square, sawtooth, triangle)
- **gain-processor.js** - Controls volume and mute functionality
- **filter-processor.js** - Implements biquad filters (lowpass, highpass, bandpass, notch)
- **delay-processor.js** - Adds delay effects with feedback
- **reverb-processor.js** - Implements reverb using allpass and comb filters
- **compressor-processor.js** - Dynamic range compression

## Features

### ✅ Implemented

- **WebAudio Context Management**
  - Automatic context initialization
  - Suspension/resumption handling
  - Error handling and recovery

- **AudioWorklet System**
  - Custom DSP processors
  - Real-time parameter updates
  - Message passing between main thread and worklets

- **Audio Node Types**
  - Oscillator (frequency, waveform, detune, amplitude)
  - Gain (volume control, mute)
  - Filter (frequency, Q, type selection)
  - Output (master output)

- **Audio Routing**
  - Node-to-node connections
  - Connection validation
  - Cycle detection
  - Automatic cleanup

- **Real-time Parameter Updates**
  - Smooth parameter interpolation
  - Exponential smoothing for audio parameters
  - Parameter automation support

- **Audio Visualization**
  - Waveform display
  - Frequency spectrum
  - Real-time audio analysis
  - Configurable update rates

- **Audio Effects**
  - Delay with feedback
  - Reverb with room simulation
  - Compressor with soft knee

### 🔄 In Progress

- **Low Latency Optimization**
  - Buffer size optimization
  - SharedArrayBuffer support
  - Performance monitoring

- **Advanced Features**
  - MIDI input support
  - Audio recording
  - Export functionality

## Usage

### Basic Setup

```typescript
import { AudioEngine } from "./lib/audio/AudioEngine";

// Initialize the audio engine
const audioEngine = AudioEngine.getInstance();
await audioEngine.initialize();
```

### Creating Audio Nodes

```typescript
// Create an oscillator
const oscillatorConfig = {
  id: "osc1",
  type: "oscillator",
  parameters: new Map([
    ["frequency", { value: 440, min: 20, max: 20000, step: 1, unit: "Hz" }],
    ["waveform", { value: 0, min: 0, max: 3, step: 1, unit: "" }],
    ["amplitude", { value: 0.5, min: 0, max: 1, step: 0.01, unit: "" }],
  ]),
  position: { x: 0, y: 0 },
};

await audioEngine.createAudioNode(oscillatorConfig);
```

### Connecting Nodes

```typescript
// Connect oscillator to gain
const connectionId = await audioEngine.connectAudioNodes("osc1", "gain1");
```

### Parameter Control

```typescript
// Update parameter immediately
audioEngine.setNodeParameter("osc1", "frequency", 880);

// Update parameter with smooth interpolation
audioEngine.setNodeParameterSmooth("osc1", "frequency", 880, 0.1); // 100ms transition
```

### Visualization

```typescript
import { AudioVisualizer } from "./lib/audio/AudioVisualizer";

const canvas = document.getElementById("visualizer") as HTMLCanvasElement;
const visualizer = AudioVisualizer.getInstance();

await visualizer.initialize({
  canvas,
  width: 400,
  height: 200,
  type: "both", // 'waveform', 'spectrum', or 'both'
  updateRate: 60,
});

// Connect to audio node
visualizer.connectToNode(audioNode);
visualizer.startVisualization();
```

## React Integration

### useAudioEngine Hook

```typescript
import { useAudioEngine } from "./hooks/useAudioEngine";

function MyComponent() {
  const {
    isInitialized,
    isContextSuspended,
    latency,
    createAudioNode,
    connectAudioNodes,
    updateNodeParameter,
    syncNodes,
    syncEdges,
  } = useAudioEngine({
    autoInitialize: true,
  });

  // Sync with React Flow nodes
  useEffect(() => {
    if (isInitialized) {
      syncNodes(reactFlowNodes);
      syncEdges(reactFlowEdges);
    }
  }, [reactFlowNodes, reactFlowEdges, isInitialized, syncNodes, syncEdges]);
}
```

## Performance Considerations

### Latency Optimization

- **Target Latency**: < 10ms
- **Sample Rate**: 48kHz for high quality
- **Buffer Size**: Optimized for low latency
- **AudioWorklets**: Run on separate thread for minimal main thread blocking

### Memory Management

- Automatic cleanup of disconnected nodes
- Efficient parameter interpolation
- Minimal memory allocation in audio processing

### Error Handling

- Graceful degradation on WebAudio API failures
- Context suspension handling
- Parameter validation and clamping

## Browser Compatibility

- **Chrome/Edge**: Full support
- **Firefox**: Full support
- **Safari**: Full support (iOS 14.5+)
- **Mobile**: Limited support (iOS Safari, Android Chrome)

## Testing

Run the audio test page to verify functionality:

```bash
npm run dev
# Navigate to /audio-test
```

## Future Enhancements

1. **MIDI Support** - Real-time MIDI input/output
2. **Audio Recording** - Capture and export audio
3. **Advanced Effects** - Chorus, flanger, distortion
4. **Spectral Processing** - FFT-based effects
5. **Collaborative Features** - Real-time audio sharing
6. **Mobile Optimization** - Touch-friendly controls
7. **Performance Monitoring** - Real-time latency/CPU usage

## Troubleshooting

### Common Issues

1. **Context Suspended**: User interaction required to resume
2. **AudioWorklet Loading**: Ensure worklet files are accessible
3. **Parameter Updates**: Use smooth interpolation for audio parameters
4. **Memory Leaks**: Always clean up nodes and connections

### Debug Mode

Enable debug logging:

```typescript
// Set debug flag
window.AUDIO_DEBUG = true;
```

This will log detailed information about audio processing and parameter updates.
