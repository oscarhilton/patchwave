import * as THREE from "three";

export interface ShaderParameter {
  name: string;
  type:
    | "float"
    | "int"
    | "vec2"
    | "vec3"
    | "vec4"
    | "sampler2D"
    | "samplerCube";
  value: any;
  min?: number;
  max?: number;
  step?: number;
  description?: string;
}

export interface CustomShader {
  id: string;
  name: string;
  description: string;
  vertexShader: string;
  fragmentShader: string;
  parameters: Map<string, ShaderParameter>;
  uniforms: { [key: string]: THREE.IUniform };
  material?: THREE.ShaderMaterial;
  enabled: boolean;
}

export class ShaderSystem {
  private static instance: ShaderSystem;
  private shaders: Map<string, CustomShader> = new Map();
  private defaultShaders: Map<string, CustomShader> = new Map();

  private constructor() {
    this.initializeDefaultShaders();
  }

  public static getInstance(): ShaderSystem {
    if (!ShaderSystem.instance) {
      ShaderSystem.instance = new ShaderSystem();
    }
    return ShaderSystem.instance;
  }

  private initializeDefaultShaders(): void {
    // Audio Reactive Shader
    this.addDefaultShader({
      id: "audio-reactive",
      name: "Audio Reactive",
      description:
        "Shader that reacts to audio input with color and distortion",
      vertexShader: `
        uniform float u_time;
        uniform float u_audioLevel;
        uniform float u_frequency;
        
        varying vec2 vUv;
        varying float vAudioInfluence;
        
        void main() {
          vUv = uv;
          vAudioInfluence = u_audioLevel;
          
          vec4 modelPosition = modelMatrix * vec4(position, 1.0);
          
          // Audio-reactive vertex displacement
          float displacement = sin(modelPosition.x * u_frequency + u_time) * u_audioLevel * 0.5;
          modelPosition.z += displacement;
          
          vec4 viewPosition = viewMatrix * modelPosition;
          vec4 projectedPosition = projectionMatrix * viewPosition;
          
          gl_Position = projectedPosition;
        }
      `,
      fragmentShader: `
        uniform float u_time;
        uniform float u_audioLevel;
        uniform vec3 u_baseColor;
        uniform float u_saturation;
        uniform float u_brightness;
        
        varying vec2 vUv;
        varying float vAudioInfluence;
        
        void main() {
          vec2 uv = vUv;
          
          // Create noise pattern
          float noise = sin(uv.x * 10.0 + u_time) * sin(uv.y * 10.0 + u_time * 0.7);
          
          // Audio-reactive color shifts
          vec3 color = u_baseColor;
          color.r += sin(u_time * 2.0 + uv.x * 5.0) * u_audioLevel * 0.3;
          color.g += cos(u_time * 1.5 + uv.y * 5.0) * u_audioLevel * 0.3;
          color.b += sin(u_time * 1.8 + (uv.x + uv.y) * 3.0) * u_audioLevel * 0.3;
          
          // Apply saturation and brightness
          float gray = dot(color, vec3(0.299, 0.587, 0.114));
          color = mix(vec3(gray), color, u_saturation);
          color *= u_brightness;
          
          // Add noise for texture
          color += noise * u_audioLevel * 0.2;
          
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      parameters: new Map([
        [
          "audioLevel",
          {
            name: "audioLevel",
            type: "float",
            value: 0.5,
            min: 0,
            max: 1,
            description: "Audio input level",
          },
        ],
        [
          "frequency",
          {
            name: "frequency",
            type: "float",
            value: 1.0,
            min: 0.1,
            max: 5.0,
            description: "Frequency multiplier",
          },
        ],
        [
          "baseColor",
          {
            name: "baseColor",
            type: "vec3",
            value: new THREE.Vector3(0.5, 0.3, 0.8),
            description: "Base color",
          },
        ],
        [
          "saturation",
          {
            name: "saturation",
            type: "float",
            value: 1.0,
            min: 0,
            max: 2.0,
            description: "Color saturation",
          },
        ],
        [
          "brightness",
          {
            name: "brightness",
            type: "float",
            value: 1.0,
            min: 0,
            max: 2.0,
            description: "Brightness",
          },
        ],
      ]),
      uniforms: {},
      enabled: true,
    });

    // Fractal Shader
    this.addDefaultShader({
      id: "fractal",
      name: "Mandelbrot Fractal",
      description: "Real-time fractal generation with audio-reactive coloring",
      vertexShader: `
        varying vec2 vUv;
        
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float u_time;
        uniform float u_zoom;
        uniform vec2 u_offset;
        uniform int u_iterations;
        uniform float u_colorSpeed;
        uniform float u_audioData[32];
        
        varying vec2 vUv;
        
        vec2 complexMultiply(vec2 a, vec2 b) {
          return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);
        }
        
        void main() {
          vec2 c = (vUv - 0.5) * u_zoom + u_offset;
          vec2 z = vec2(0.0);
          
          int iterations = 0;
          for (int i = 0; i < 200; i++) {
            if (i >= u_iterations) break;
            
            z = complexMultiply(z, z) + c;
            
            if (dot(z, z) > 4.0) {
              iterations = i;
              break;
            }
          }
          
          // Color based on iterations and audio
          float t = float(iterations) / float(u_iterations);
          
          // Audio-reactive color variation
          int audioIndex = int(t * 31.0);
          audioIndex = clamp(audioIndex, 0, 31);
          float audioInfluence = u_audioData[audioIndex];
          
          vec3 color = vec3(0.0);
          if (iterations < u_iterations) {
            // Inside the set - use audio-reactive coloring
            color = vec3(
              0.5 + sin(t * 10.0 + u_time * u_colorSpeed) * 0.3,
              0.3 + cos(t * 8.0 + u_time * u_colorSpeed * 0.7) * 0.3,
              0.8 + sin(t * 6.0 + u_time * u_colorSpeed * 1.2) * 0.2
            );
            
            // Apply audio influence
            color += vec3(audioInfluence * 0.3);
          } else {
            // Outside the set - black
            color = vec3(0.0);
          }
          
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      parameters: new Map([
        [
          "zoom",
          {
            name: "zoom",
            type: "float",
            value: 2.0,
            min: 0.1,
            max: 10.0,
            description: "Zoom level",
          },
        ],
        [
          "offset",
          {
            name: "offset",
            type: "vec2",
            value: new THREE.Vector2(0.0, 0.0),
            description: "Offset position",
          },
        ],
        [
          "iterations",
          {
            name: "iterations",
            type: "int",
            value: 50,
            min: 10,
            max: 200,
            description: "Fractal iterations",
          },
        ],
        [
          "colorSpeed",
          {
            name: "colorSpeed",
            type: "float",
            value: 1.0,
            min: 0.1,
            max: 5.0,
            description: "Color animation speed",
          },
        ],
      ]),
      uniforms: {},
      enabled: true,
    });

    // Glitch Shader
    this.addDefaultShader({
      id: "glitch",
      name: "Digital Glitch",
      description: "Digital glitch effects with RGB separation and noise",
      vertexShader: `
        varying vec2 vUv;
        
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float u_time;
        uniform float u_intensity;
        uniform float u_speed;
        uniform float u_frequency;
        uniform float u_colorShift;
        uniform sampler2D u_texture;
        
        varying vec2 vUv;
        
        float random(vec2 st) {
          return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
        }
        
        void main() {
          vec2 uv = vUv;
          
          // Glitch timing
          float glitchTime = u_time * u_speed;
          float glitchTrigger = step(0.9, sin(glitchTime * u_frequency));
          
          // Random glitch offset
          vec2 glitchOffset = vec2(
            random(vec2(floor(glitchTime * 10.0), 0.0)) - 0.5,
            random(vec2(floor(glitchTime * 10.0), 1.0)) - 0.5
          ) * u_intensity * glitchTrigger;
          
          // RGB separation
          vec3 color;
          color.r = texture2D(u_texture, uv + glitchOffset).r;
          color.g = texture2D(u_texture, uv + glitchOffset * u_colorShift).g;
          color.b = texture2D(u_texture, uv - glitchOffset * u_colorShift).b;
          
          // Add noise
          float noise = random(uv + glitchTime) * u_intensity * glitchTrigger;
          color += noise * 0.3;
          
          // Scan lines
          float scanline = sin(uv.y * 1000.0) * 0.04 * u_intensity;
          color += scanline;
          
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      parameters: new Map([
        [
          "intensity",
          {
            name: "intensity",
            type: "float",
            value: 0.5,
            min: 0,
            max: 1,
            description: "Glitch intensity",
          },
        ],
        [
          "speed",
          {
            name: "speed",
            type: "float",
            value: 1.0,
            min: 0.1,
            max: 3.0,
            description: "Animation speed",
          },
        ],
        [
          "frequency",
          {
            name: "frequency",
            type: "float",
            value: 0.1,
            min: 0.01,
            max: 1.0,
            description: "Glitch frequency",
          },
        ],
        [
          "colorShift",
          {
            name: "colorShift",
            type: "float",
            value: 0.2,
            min: 0,
            max: 1.0,
            description: "RGB separation amount",
          },
        ],
      ]),
      uniforms: {},
      enabled: true,
    });

    // Voronoi Shader
    this.addDefaultShader({
      id: "voronoi",
      name: "Voronoi Pattern",
      description: "Voronoi cellular pattern with audio-reactive colors",
      vertexShader: `
        varying vec2 vUv;
        
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float u_time;
        uniform float u_scale;
        uniform float u_speed;
        uniform vec3 u_color1;
        uniform vec3 u_color2;
        uniform float u_audioData[16];
        
        varying vec2 vUv;
        
        vec2 random2(vec2 st) {
          st = vec2(dot(st, vec2(127.1, 311.7)), dot(st, vec2(269.5, 183.3)));
          return -1.0 + 2.0 * fract(sin(st) * 43758.5453123);
        }
        
        void main() {
          vec2 st = vUv * u_scale;
          
          // Scale
          st *= 3.0;
          
          // Tile the space
          vec2 i_st = floor(st);
          vec2 f_st = fract(st);
          
          float m_dist = 1.0;
          
          for (int y = -1; y <= 1; y++) {
            for (int x = -1; x <= 1; x++) {
              vec2 neighbor = vec2(float(x), float(y));
              vec2 point = random2(i_st + neighbor);
              
              // Animate the point
              point = 0.5 + 0.5 * sin(u_time * u_speed + 6.2831 * point);
              
              // Vector from the pixel to the point
              vec2 diff = neighbor + point - f_st;
              
              // Distance to the point
              float dist = length(diff);
              
              // Keep the closer distance
              m_dist = min(m_dist, dist);
            }
          }
          
          // Draw the min distance (distance field)
          float color = m_dist;
          
          // Audio-reactive coloring
          int audioIndex = int(color * 15.0);
          audioIndex = clamp(audioIndex, 0, 15);
          float audioInfluence = u_audioData[audioIndex];
          
          // Mix colors based on distance and audio
          vec3 finalColor = mix(u_color1, u_color2, color + audioInfluence * 0.3);
          
          // Add some glow
          finalColor += color * 0.5;
          
          gl_FragColor = vec4(finalColor, 1.0);
        }
      `,
      parameters: new Map([
        [
          "scale",
          {
            name: "scale",
            type: "float",
            value: 1.0,
            min: 0.1,
            max: 5.0,
            description: "Pattern scale",
          },
        ],
        [
          "speed",
          {
            name: "speed",
            type: "float",
            value: 1.0,
            min: 0.1,
            max: 3.0,
            description: "Animation speed",
          },
        ],
        [
          "color1",
          {
            name: "color1",
            type: "vec3",
            value: new THREE.Vector3(0.8, 0.2, 0.4),
            description: "Primary color",
          },
        ],
        [
          "color2",
          {
            name: "color2",
            type: "vec3",
            value: new THREE.Vector3(0.2, 0.8, 0.9),
            description: "Secondary color",
          },
        ],
      ]),
      uniforms: {},
      enabled: true,
    });
  }

  private addDefaultShader(shader: CustomShader): void {
    this.defaultShaders.set(shader.id, shader);
  }

  public createShader(shader: CustomShader): CustomShader {
    // Create uniforms from parameters
    const uniforms: { [key: string]: THREE.IUniform } = {
      u_time: { value: 0.0 },
    };

    shader.parameters.forEach((parameter, name) => {
      uniforms[`u_${name}`] = { value: parameter.value };
    });

    // Add audio data uniforms for reactive shaders
    if (shader.id.includes("audio") || shader.id.includes("reactive")) {
      uniforms.u_audioData = { value: new Float32Array(32) };
    }

    shader.uniforms = uniforms;

    // Create material
    try {
      shader.material = new THREE.ShaderMaterial({
        uniforms: shader.uniforms,
        vertexShader: shader.vertexShader,
        fragmentShader: shader.fragmentShader,
        transparent: true,
      });
    } catch (error) {
      console.error(`Failed to compile shader ${shader.name}:`, error);
      throw error;
    }

    this.shaders.set(shader.id, shader);
    return shader;
  }

  public getShader(shaderId: string): CustomShader | undefined {
    return this.shaders.get(shaderId) || this.defaultShaders.get(shaderId);
  }

  public getAllShaders(): CustomShader[] {
    return Array.from(this.shaders.values());
  }

  public getDefaultShaders(): CustomShader[] {
    return Array.from(this.defaultShaders.values());
  }

  public updateShaderParameter(
    shaderId: string,
    parameterName: string,
    value: any
  ): void {
    const shader = this.shaders.get(shaderId);
    if (!shader) return;

    const parameter = shader.parameters.get(parameterName);
    if (!parameter) return;

    parameter.value = value;

    // Update uniform
    const uniformName = `u_${parameterName}`;
    if (shader.uniforms[uniformName]) {
      shader.uniforms[uniformName].value = value;
    }
  }

  public updateShaderTime(shaderId: string, time: number): void {
    const shader = this.shaders.get(shaderId);
    if (!shader || !shader.uniforms.u_time) return;

    shader.uniforms.u_time.value = time;
  }

  public updateShaderAudioData(
    shaderId: string,
    audioData: Float32Array
  ): void {
    const shader = this.shaders.get(shaderId);
    if (!shader || !shader.uniforms.u_audioData) return;

    const uniform = shader.uniforms.u_audioData.value as Float32Array;
    for (let i = 0; i < Math.min(audioData.length, uniform.length); i++) {
      uniform[i] = audioData[i] / 255.0;
    }
  }

  public removeShader(shaderId: string): void {
    const shader = this.shaders.get(shaderId);
    if (shader && shader.material) {
      shader.material.dispose();
    }
    this.shaders.delete(shaderId);
  }

  public validateShader(
    vertexShader: string,
    fragmentShader: string
  ): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    try {
      // Try to create a temporary material to validate shaders
      const tempMaterial = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
      });

      // Clean up
      tempMaterial.dispose();

      return { valid: true, errors: [] };
    } catch (error) {
      errors.push(
        error instanceof Error
          ? error.message
          : "Unknown shader compilation error"
      );
      return { valid: false, errors };
    }
  }

  public getShaderParameterTypes(): { [key: string]: string[] } {
    return {
      float: ["float"],
      int: ["int"],
      vec2: ["vec2"],
      vec3: ["vec3"],
      vec4: ["vec4"],
      sampler2D: ["sampler2D"],
      samplerCube: ["samplerCube"],
    };
  }

  public dispose(): void {
    this.shaders.forEach(shader => {
      if (shader.material) {
        shader.material.dispose();
      }
    });
    this.shaders.clear();
  }
}
