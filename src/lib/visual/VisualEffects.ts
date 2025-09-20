import * as THREE from "three";

export interface EffectParameter {
  name: string;
  value: number;
  min: number;
  max: number;
  defaultValue: number;
  step?: number;
}

export interface VisualEffect {
  id: string;
  name: string;
  type: string;
  parameters: Map<string, EffectParameter>;
  enabled: boolean;
  intensity: number;
}

export class VisualEffectsLibrary {
  private static instance: VisualEffectsLibrary;
  private effects: Map<string, VisualEffect> = new Map();

  private constructor() {
    this.initializeDefaultEffects();
  }

  public static getInstance(): VisualEffectsLibrary {
    if (!VisualEffectsLibrary.instance) {
      VisualEffectsLibrary.instance = new VisualEffectsLibrary();
    }
    return VisualEffectsLibrary.instance;
  }

  private initializeDefaultEffects(): void {
    // Particle System Effect
    this.addEffect({
      id: "particles",
      name: "Particle System",
      type: "particle",
      parameters: new Map([
        [
          "count",
          {
            name: "count",
            value: 1000,
            min: 100,
            max: 10000,
            defaultValue: 1000,
          },
        ],
        [
          "speed",
          { name: "speed", value: 1.0, min: 0.1, max: 5.0, defaultValue: 1.0 },
        ],
        [
          "size",
          { name: "size", value: 0.1, min: 0.01, max: 1.0, defaultValue: 0.1 },
        ],
        [
          "color",
          {
            name: "color",
            value: 0xff6b35,
            min: 0x000000,
            max: 0xffffff,
            defaultValue: 0xff6b35,
          },
        ],
        [
          "opacity",
          {
            name: "opacity",
            value: 0.8,
            min: 0.1,
            max: 1.0,
            defaultValue: 0.8,
          },
        ],
      ]),
      enabled: true,
      intensity: 1.0,
    });

    // Wave Effect
    this.addEffect({
      id: "waves",
      name: "Audio Waves",
      type: "wave",
      parameters: new Map([
        [
          "amplitude",
          {
            name: "amplitude",
            value: 2.0,
            min: 0.1,
            max: 10.0,
            defaultValue: 2.0,
          },
        ],
        [
          "frequency",
          {
            name: "frequency",
            value: 1.0,
            min: 0.1,
            max: 5.0,
            defaultValue: 1.0,
          },
        ],
        [
          "speed",
          { name: "speed", value: 1.0, min: 0.1, max: 3.0, defaultValue: 1.0 },
        ],
        [
          "color",
          {
            name: "color",
            value: 0x00ff88,
            min: 0x000000,
            max: 0xffffff,
            defaultValue: 0x00ff88,
          },
        ],
      ]),
      enabled: true,
      intensity: 1.0,
    });

    // Kaleidoscope Effect
    this.addEffect({
      id: "kaleidoscope",
      name: "Kaleidoscope",
      type: "kaleidoscope",
      parameters: new Map([
        [
          "segments",
          { name: "segments", value: 6, min: 3, max: 12, defaultValue: 6 },
        ],
        [
          "rotation",
          {
            name: "rotation",
            value: 0.0,
            min: 0,
            max: Math.PI * 2,
            defaultValue: 0.0,
          },
        ],
        [
          "scale",
          { name: "scale", value: 1.0, min: 0.1, max: 3.0, defaultValue: 1.0 },
        ],
        [
          "symmetry",
          {
            name: "symmetry",
            value: 0.5,
            min: 0.0,
            max: 1.0,
            defaultValue: 0.5,
          },
        ],
      ]),
      enabled: false,
      intensity: 1.0,
    });

    // Fractal Effect
    this.addEffect({
      id: "fractal",
      name: "Fractal Generator",
      type: "fractal",
      parameters: new Map([
        [
          "iterations",
          {
            name: "iterations",
            value: 50,
            min: 10,
            max: 200,
            defaultValue: 50,
          },
        ],
        [
          "zoom",
          { name: "zoom", value: 1.0, min: 0.1, max: 10.0, defaultValue: 1.0 },
        ],
        [
          "offset",
          {
            name: "offset",
            value: 0.0,
            min: -2.0,
            max: 2.0,
            defaultValue: 0.0,
          },
        ],
        [
          "colorSpeed",
          {
            name: "colorSpeed",
            value: 1.0,
            min: 0.1,
            max: 5.0,
            defaultValue: 1.0,
          },
        ],
      ]),
      enabled: false,
      intensity: 1.0,
    });

    // Glitch Effect
    this.addEffect({
      id: "glitch",
      name: "Digital Glitch",
      type: "glitch",
      parameters: new Map([
        [
          "intensity",
          {
            name: "intensity",
            value: 0.5,
            min: 0.0,
            max: 1.0,
            defaultValue: 0.5,
          },
        ],
        [
          "speed",
          { name: "speed", value: 1.0, min: 0.1, max: 3.0, defaultValue: 1.0 },
        ],
        [
          "frequency",
          {
            name: "frequency",
            value: 0.1,
            min: 0.01,
            max: 1.0,
            defaultValue: 0.1,
          },
        ],
        [
          "colorShift",
          {
            name: "colorShift",
            value: 0.2,
            min: 0.0,
            max: 1.0,
            defaultValue: 0.2,
          },
        ],
      ]),
      enabled: false,
      intensity: 1.0,
    });
  }

  public addEffect(effect: VisualEffect): void {
    this.effects.set(effect.id, effect);
  }

  public removeEffect(effectId: string): void {
    this.effects.delete(effectId);
  }

  public getEffect(effectId: string): VisualEffect | undefined {
    return this.effects.get(effectId);
  }

  public getAllEffects(): VisualEffect[] {
    return Array.from(this.effects.values());
  }

  public getEnabledEffects(): VisualEffect[] {
    return this.getAllEffects().filter(effect => effect.enabled);
  }

  public updateEffectParameter(
    effectId: string,
    parameterName: string,
    value: number
  ): void {
    const effect = this.effects.get(effectId);
    if (!effect) return;

    const parameter = effect.parameters.get(parameterName);
    if (!parameter) return;

    parameter.value = Math.max(parameter.min, Math.min(parameter.max, value));
  }

  public setEffectEnabled(effectId: string, enabled: boolean): void {
    const effect = this.effects.get(effectId);
    if (effect) {
      effect.enabled = enabled;
    }
  }

  public setEffectIntensity(effectId: string, intensity: number): void {
    const effect = this.effects.get(effectId);
    if (effect) {
      effect.intensity = Math.max(0, Math.min(1, intensity));
    }
  }
}

export class ParticleSystemEffect {
  private particles: THREE.Points;
  private geometry: THREE.BufferGeometry;
  private material: THREE.PointsMaterial;
  private positions: Float32Array;
  private velocities: Float32Array;
  private colors: Float32Array;
  private sizes: Float32Array;
  private effect: VisualEffect;

  constructor(effect: VisualEffect) {
    this.effect = effect;
    this.initialize();
  }

  private initialize(): void {
    const count = this.effect.parameters.get("count")?.value || 1000;

    this.positions = new Float32Array(count * 3);
    this.velocities = new Float32Array(count * 3);
    this.colors = new Float32Array(count * 3);
    this.sizes = new Float32Array(count);

    // Initialize particle positions and velocities
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;

      // Random positions in a sphere
      const radius = Math.random() * 5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      this.positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      this.positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      this.positions[i3 + 2] = radius * Math.cos(phi);

      // Random velocities
      this.velocities[i3] = (Math.random() - 0.5) * 0.02;
      this.velocities[i3 + 1] = (Math.random() - 0.5) * 0.02;
      this.velocities[i3 + 2] = (Math.random() - 0.5) * 0.02;

      // Random colors
      const color = new THREE.Color();
      color.setHSL(Math.random(), 0.8, 0.6);
      this.colors[i3] = color.r;
      this.colors[i3 + 1] = color.g;
      this.colors[i3 + 2] = color.b;

      // Random sizes
      this.sizes[i] = Math.random() * 0.1 + 0.05;
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(this.positions, 3)
    );
    this.geometry.setAttribute(
      "color",
      new THREE.BufferAttribute(this.colors, 3)
    );
    this.geometry.setAttribute(
      "size",
      new THREE.BufferAttribute(this.sizes, 1)
    );

    this.material = new THREE.PointsMaterial({
      size: this.effect.parameters.get("size")?.value || 0.1,
      vertexColors: true,
      transparent: true,
      opacity: this.effect.parameters.get("opacity")?.value || 0.8,
      sizeAttenuation: true,
    });

    this.particles = new THREE.Points(this.geometry, this.material);
  }

  public update(deltaTime: number, audioData?: Float32Array): void {
    const speed = this.effect.parameters.get("speed")?.value || 1.0;
    const count = this.positions.length / 3;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;

      // Update positions
      this.positions[i3] += this.velocities[i3] * speed * deltaTime;
      this.positions[i3 + 1] += this.velocities[i3 + 1] * speed * deltaTime;
      this.positions[i3 + 2] += this.velocities[i3 + 2] * speed * deltaTime;

      // Reset particles that go too far
      const distance = Math.sqrt(
        this.positions[i3] ** 2 +
          this.positions[i3 + 1] ** 2 +
          this.positions[i3 + 2] ** 2
      );

      if (distance > 10) {
        // Reset to center
        this.positions[i3] = 0;
        this.positions[i3 + 1] = 0;
        this.positions[i3 + 2] = 0;

        // New random velocity
        this.velocities[i3] = (Math.random() - 0.5) * 0.02;
        this.velocities[i3 + 1] = (Math.random() - 0.5) * 0.02;
        this.velocities[i3 + 2] = (Math.random() - 0.5) * 0.02;
      }

      // Audio-reactive size changes
      if (audioData && i < audioData.length) {
        const audioInfluence = audioData[i] / 255;
        this.sizes[i] =
          (this.effect.parameters.get("size")?.value || 0.1) *
          (1 + audioInfluence * 2);
      }
    }

    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.size.needsUpdate = true;
  }

  public getObject(): THREE.Points {
    return this.particles;
  }

  public dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}

export class WaveEffect {
  private mesh: THREE.Mesh;
  private geometry: THREE.PlaneGeometry;
  private material: THREE.ShaderMaterial;
  private uniforms: { [key: string]: THREE.IUniform };
  private effect: VisualEffect;

  constructor(effect: VisualEffect) {
    this.effect = effect;
    this.initialize();
  }

  private initialize(): void {
    this.geometry = new THREE.PlaneGeometry(10, 10, 64, 64);

    this.uniforms = {
      u_time: { value: 0.0 },
      u_amplitude: {
        value: this.effect.parameters.get("amplitude")?.value || 2.0,
      },
      u_frequency: {
        value: this.effect.parameters.get("frequency")?.value || 1.0,
      },
      u_speed: { value: this.effect.parameters.get("speed")?.value || 1.0 },
      u_color: {
        value: new THREE.Color(
          this.effect.parameters.get("color")?.value || 0x00ff88
        ),
      },
      u_audioData: { value: new Float32Array(64) },
    };

    this.material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: `
        uniform float u_time;
        uniform float u_amplitude;
        uniform float u_frequency;
        uniform float u_speed;
        uniform float u_audioData[64];
        
        varying vec2 vUv;
        varying float vElevation;
        
        void main() {
          vUv = uv;
          
          vec4 modelPosition = modelMatrix * vec4(position, 1.0);
          
          float elevation = sin(modelPosition.x * u_frequency + u_time * u_speed) * u_amplitude;
          elevation += sin(modelPosition.y * u_frequency * 0.5 + u_time * u_speed * 0.7) * u_amplitude * 0.5;
          
          // Audio-reactive elevation
          int audioIndex = int((position.x + 5.0) / 10.0 * 63.0);
          audioIndex = clamp(audioIndex, 0, 63);
          elevation += u_audioData[audioIndex] * u_amplitude * 2.0;
          
          modelPosition.z += elevation;
          
          vElevation = elevation;
          
          vec4 viewPosition = viewMatrix * modelPosition;
          vec4 projectedPosition = projectionMatrix * viewPosition;
          
          gl_Position = projectedPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 u_color;
        
        varying vec2 vUv;
        varying float vElevation;
        
        void main() {
          vec3 color = u_color;
          
          // Color variation based on elevation
          color += vec3(vElevation * 0.1);
          
          // Add some transparency
          float alpha = 0.8 + vElevation * 0.1;
          
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide,
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.rotation.x = -Math.PI / 2;
  }

  public update(deltaTime: number, audioData?: Float32Array): void {
    this.uniforms.u_time.value += deltaTime * 0.001;
    this.uniforms.u_amplitude.value =
      this.effect.parameters.get("amplitude")?.value || 2.0;
    this.uniforms.u_frequency.value =
      this.effect.parameters.get("frequency")?.value || 1.0;
    this.uniforms.u_speed.value =
      this.effect.parameters.get("speed")?.value || 1.0;

    const colorValue = this.effect.parameters.get("color")?.value || 0x00ff88;
    this.uniforms.u_color.value.setHex(colorValue);

    if (audioData) {
      // Update audio data for shader
      const audioUniform = this.uniforms.u_audioData.value;
      for (
        let i = 0;
        i < Math.min(audioData.length, audioUniform.length);
        i++
      ) {
        audioUniform[i] = audioData[i] / 255.0;
      }
    }
  }

  public getObject(): THREE.Mesh {
    return this.mesh;
  }

  public dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}

export class KaleidoscopeEffect {
  private mesh: THREE.Mesh;
  private geometry: THREE.PlaneGeometry;
  private material: THREE.ShaderMaterial;
  private uniforms: { [key: string]: THREE.IUniform };
  private effect: VisualEffect;

  constructor(effect: VisualEffect) {
    this.effect = effect;
    this.initialize();
  }

  private initialize(): void {
    this.geometry = new THREE.PlaneGeometry(2, 2);

    this.uniforms = {
      u_time: { value: 0.0 },
      u_segments: { value: this.effect.parameters.get("segments")?.value || 6 },
      u_rotation: {
        value: this.effect.parameters.get("rotation")?.value || 0.0,
      },
      u_scale: { value: this.effect.parameters.get("scale")?.value || 1.0 },
      u_symmetry: {
        value: this.effect.parameters.get("symmetry")?.value || 0.5,
      },
      u_audioData: { value: new Float32Array(32) },
    };

    this.material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: `
        varying vec2 vUv;
        
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float u_time;
        uniform float u_segments;
        uniform float u_rotation;
        uniform float u_scale;
        uniform float u_symmetry;
        uniform float u_audioData[32];
        
        varying vec2 vUv;
        
        void main() {
          vec2 uv = vUv - 0.5;
          uv *= u_scale;
          
          // Rotate
          float angle = u_rotation + u_time * 0.1;
          float c = cos(angle);
          float s = sin(angle);
          uv = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);
          
          // Create kaleidoscope effect
          float segmentAngle = 2.0 * 3.14159 / u_segments;
          float angleFromCenter = atan(uv.y, uv.x);
          float normalizedAngle = mod(angleFromCenter, segmentAngle);
          if (normalizedAngle > segmentAngle * 0.5) {
            normalizedAngle = segmentAngle - normalizedAngle;
          }
          
          vec2 kaleidUv = vec2(cos(normalizedAngle), sin(normalizedAngle)) * length(uv);
          
          // Create pattern
          vec3 color = vec3(0.0);
          
          // Radial pattern
          float radial = sin(length(kaleidUv) * 10.0 + u_time * 2.0);
          
          // Angular pattern
          float angular = sin(normalizedAngle * u_segments * 2.0 + u_time * 1.5);
          
          // Combine patterns
          float pattern = radial * angular;
          
          // Audio-reactive color
          int audioIndex = int((normalizedAngle / segmentAngle) * 31.0);
          audioIndex = clamp(audioIndex, 0, 31);
          float audioInfluence = u_audioData[audioIndex];
          
          color = vec3(0.5 + pattern * 0.3, 0.3 + audioInfluence, 0.7 + pattern * 0.2);
          
          gl_FragColor = vec4(color, 1.0);
        }
      `,
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
  }

  public update(deltaTime: number, audioData?: Float32Array): void {
    this.uniforms.u_time.value += deltaTime * 0.001;
    this.uniforms.u_segments.value =
      this.effect.parameters.get("segments")?.value || 6;
    this.uniforms.u_rotation.value =
      this.effect.parameters.get("rotation")?.value || 0.0;
    this.uniforms.u_scale.value =
      this.effect.parameters.get("scale")?.value || 1.0;
    this.uniforms.u_symmetry.value =
      this.effect.parameters.get("symmetry")?.value || 0.5;

    if (audioData) {
      const audioUniform = this.uniforms.u_audioData.value;
      for (
        let i = 0;
        i < Math.min(audioData.length, audioUniform.length);
        i++
      ) {
        audioUniform[i] = audioData[i] / 255.0;
      }
    }
  }

  public getObject(): THREE.Mesh {
    return this.mesh;
  }

  public dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
