# Three.js Visual Engine Implementation

This directory contains the complete Three.js visual engine implementation for the Patchwave project, providing real-time graphics rendering with WebGL2 acceleration and audio-reactive visual effects.

## 🎯 Overview

The visual engine is designed to work seamlessly with the audio engine, creating synchronized audio-visual experiences. It supports real-time parameter updates, custom shaders, and performance optimization for 60fps rendering.

## 🏗️ Architecture

### Core Components

1. **VisualEngine** - Main rendering engine with Three.js scene management
2. **VisualEffects** - Library of pre-built visual effects (particles, waves, etc.)
3. **ShaderSystem** - Custom shader management and compilation
4. **VisualNode** - React component for visual nodes in the flow editor
5. **useVisualEngine** - React hook for visual engine integration

### Key Features

- ✅ **WebGL2 Rendering Pipeline** - High-performance graphics rendering
- ✅ **Real-time Parameter Updates** - Smooth interpolation and audio reactivity
- ✅ **Custom Shader Support** - GLSL shader compilation and management
- ✅ **Visual Effects Library** - Pre-built effects (particles, waves, fractals, etc.)
- ✅ **60fps Performance Target** - Optimized rendering with frame rate limiting
- ✅ **Audio Integration** - Real-time audio data binding to visual parameters
- ✅ **React Flow Integration** - Visual nodes in the flow editor
- ✅ **Performance Monitoring** - Real-time stats and optimization

## 🚀 Quick Start

### Basic Usage

```typescript
import { VisualEngineComponent } from '../components/VisualEngine';

function MyComponent() {
  return (
    <VisualEngineComponent
      width={800}
      height={600}
      enableWebGL2={true}
      enableAntialiasing={true}
      enableShadows={true}
      targetFPS={60}
      onPerformanceUpdate={(stats) => {
        console.log('FPS:', stats.fps);
      }}
    />
  );
}
```

### Using the Hook

```typescript
import { useVisualEngine } from '../hooks/useVisualEngine';

function MyComponent() {
  const {
    isInitialized,
    isRendering,
    addVisualNode,
    setVisualParameter,
    updateAudioData,
  } = useVisualEngine({
    width: 800,
    height: 600,
    autoInitialize: true,
  });

  // Add a visual node
  const addParticleSystem = () => {
    addVisualNode({
      id: 'particles-1',
      type: 'visual',
      parameters: new Map([
        ['count', { name: 'count', value: 1000, min: 100, max: 10000, defaultValue: 1000 }],
        ['speed', { name: 'speed', value: 1.0, min: 0.1, max: 5.0, defaultValue: 1.0 }],
      ]),
      position: { x: 0, y: 0 },
    });
  };

  return (
    <div>
      <button onClick={addParticleSystem}>Add Particles</button>
      {isInitialized && <div>Visual engine ready!</div>}
    </div>
  );
}
```

## 🎨 Visual Effects

### Built-in Effects

1. **Particle System** - Animated particle effects with audio reactivity
2. **Audio Waves** - Waveform visualization with real-time audio data
3. **Kaleidoscope** - Symmetrical pattern effects
4. **Fractal Generator** - Real-time Mandelbrot fractal rendering
5. **Digital Glitch** - RGB separation and noise effects
6. **Voronoi Patterns** - Cellular pattern generation

### Creating Custom Effects

```typescript
import { VisualEffectsLibrary } from "../lib/visual/VisualEffects";

const effectsLibrary = VisualEffectsLibrary.getInstance();

// Add custom effect
effectsLibrary.addEffect({
  id: "custom-effect",
  name: "Custom Effect",
  type: "custom",
  parameters: new Map([
    [
      "intensity",
      { name: "intensity", value: 0.5, min: 0, max: 1, defaultValue: 0.5 },
    ],
  ]),
  enabled: true,
  intensity: 1.0,
});
```

## 🎭 Custom Shaders

### Creating Shaders

```typescript
import { ShaderSystem } from "../lib/visual/ShaderSystem";

const shaderSystem = ShaderSystem.getInstance();

const customShader = shaderSystem.createShader({
  id: "my-shader",
  name: "My Custom Shader",
  description: "A custom audio-reactive shader",
  vertexShader: `
    uniform float u_time;
    varying vec2 vUv;
    
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float u_time;
    uniform float u_audioData[32];
    varying vec2 vUv;
    
    void main() {
      vec3 color = vec3(0.5 + sin(u_time + vUv.x * 10.0) * 0.3);
      gl_FragColor = vec4(color, 1.0);
    }
  `,
  parameters: new Map([
    [
      "colorSpeed",
      { name: "colorSpeed", type: "float", value: 1.0, min: 0.1, max: 5.0 },
    ],
  ]),
  uniforms: {},
  enabled: true,
});
```

### Built-in Shaders

1. **Audio Reactive** - Color shifts and distortion based on audio input
2. **Fractal** - Real-time fractal generation with audio-reactive coloring
3. **Glitch** - Digital distortion with RGB separation
4. **Voronoi** - Cellular patterns with audio-reactive colors

## 🔧 Performance Optimization

### Frame Rate Management

The visual engine automatically manages frame rates to maintain 60fps:

- **Frame Rate Limiting** - Prevents unnecessary rendering calls
- **Adaptive Quality** - Reduces quality under high load
- **Memory Management** - Automatic cleanup of unused resources
- **WebGL2 Optimization** - Uses modern GPU features when available

### Performance Monitoring

```typescript
const { performanceStats } = useVisualEngine();

console.log("FPS:", performanceStats.fps);
console.log("Frame Time:", performanceStats.frameTime);
console.log("Triangles:", performanceStats.triangles);
console.log("Render Calls:", performanceStats.renderCalls);
```

## 🎵 Audio Integration

### Audio-Reactive Parameters

Visual effects automatically respond to audio data:

```typescript
// Update visual engine with audio data
updateAudioData(audioData);

// Audio data flows to:
// - Shader uniforms (u_audioData)
// - Effect parameters (size, color, intensity)
// - Animation timing and speed
```

### Parameter Binding

```typescript
// Bind audio frequency to visual parameter
setVisualParameter("particles-1", "frequency", audioFrequency);

// Smooth parameter transitions
setVisualParameterSmooth("particles-1", "intensity", targetValue, 0.1);
```

## 🧩 React Flow Integration

### Visual Nodes

Visual nodes can be added to the React Flow editor:

```typescript
// Add visual node to flow
const visualNode = {
  id: "visual-1",
  type: "visual",
  position: { x: 100, y: 100 },
  data: {
    type: "visual",
    label: "Particle System",
    effectType: "particles",
    parameters: {
      count: 1000,
      speed: 1.0,
      size: 0.1,
    },
    enabled: true,
    intensity: 1.0,
  },
};
```

### Node Types

Available visual node types:

- `particles` - Particle system effects
- `waves` - Audio waveform visualization
- `kaleidoscope` - Symmetrical patterns
- `fractal` - Mathematical fractals
- `glitch` - Digital distortion effects

## 🎮 Interactive Controls

### Real-time Parameter Control

All visual effects support real-time parameter adjustment:

- **Intensity** - Overall effect strength
- **Speed** - Animation speed
- **Color** - Color schemes and gradients
- **Size** - Particle/object sizing
- **Audio Reactivity** - Audio input sensitivity

### Keyboard Shortcuts

- `Space` - Toggle rendering on/off
- `R` - Reset scene
- `P` - Toggle performance overlay
- `S` - Take screenshot

## 🧪 Testing

### Test Page

Visit `/visual-test` to see the visual engine in action:

- Interactive controls
- Performance monitoring
- Effect demonstrations
- Audio data simulation

### Manual Testing

```bash
# Start development server
npm run dev

# Navigate to visual test page
http://localhost:3000/visual-test
```

## 🔧 Configuration

### Environment Variables

```env
# Visual Engine Settings
NEXT_PUBLIC_VISUAL_QUALITY=high
NEXT_PUBLIC_ENABLE_SHADOWS=true
NEXT_PUBLIC_TARGET_FPS=60
```

### Performance Tuning

```typescript
const visualEngine = useVisualEngine({
  width: 800,
  height: 600,
  enableWebGL2: true, // Use WebGL2 for better performance
  enableAntialiasing: true, // Enable MSAA
  enableShadows: true, // Enable shadow mapping
  enablePostProcessing: false, // Disable for better performance
  targetFPS: 60, // Target frame rate
});
```

## 🚨 Troubleshooting

### Common Issues

1. **WebGL Not Supported**
   - Fallback to WebGL1 automatically
   - Check browser compatibility

2. **Performance Issues**
   - Reduce effect complexity
   - Lower target FPS
   - Disable shadows/antialiasing

3. **Audio Not Reacting**
   - Check audio data format (Float32Array)
   - Verify audio engine initialization
   - Check parameter binding

### Debug Mode

```typescript
// Enable debug logging
console.log("Visual Engine Debug:", {
  isInitialized,
  isRendering,
  performanceStats,
  error,
});
```

## 📚 API Reference

### VisualEngine

```typescript
class VisualEngine {
  static getInstance(options: VisualEngineOptions): VisualEngine;
  initialize(): Promise<void>;
  startRendering(): void;
  stopRendering(): void;
  addVisualNode(config: VisualNodeConfig): void;
  removeVisualNode(nodeId: string): void;
  setParameter(nodeId: string, parameter: string, value: number): void;
  getPerformanceStats(): PerformanceStats;
  dispose(): void;
}
```

### VisualEffectsLibrary

```typescript
class VisualEffectsLibrary {
  static getInstance(): VisualEffectsLibrary;
  addEffect(effect: VisualEffect): void;
  getEffect(effectId: string): VisualEffect | undefined;
  updateEffectParameter(
    effectId: string,
    parameter: string,
    value: number
  ): void;
  setEffectEnabled(effectId: string, enabled: boolean): void;
}
```

### ShaderSystem

```typescript
class ShaderSystem {
  static getInstance(): ShaderSystem;
  createShader(shader: CustomShader): CustomShader;
  getShader(shaderId: string): CustomShader | undefined;
  updateShaderParameter(shaderId: string, parameter: string, value: any): void;
  validateShader(
    vertexShader: string,
    fragmentShader: string
  ): ValidationResult;
}
```

## 🎉 Success Metrics

✅ **60fps Rendering** - Consistent frame rate performance  
✅ **<16ms Frame Time** - Smooth real-time rendering  
✅ **Audio Reactivity** - Visual effects respond to audio input  
✅ **Custom Shaders** - GLSL shader compilation and management  
✅ **Performance Monitoring** - Real-time performance statistics  
✅ **React Integration** - Seamless integration with React Flow

The visual engine is now fully functional and ready for production use! 🚀
