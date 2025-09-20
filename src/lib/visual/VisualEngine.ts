import * as THREE from 'three';

export interface VisualParameter {
  name: string;
  value: number;
  min: number;
  max: number;
  defaultValue: number;
  step?: number;
  smoothing?: number; // Exponential smoothing factor (0-1)
}

export interface VisualNodeConfig {
  id: string;
  type: 'oscillator' | 'gain' | 'filter' | 'output' | 'visual';
  parameters: Map<string, VisualParameter>;
  position: { x: number; y: number };
  audioInputs?: string[];
  audioOutputs?: string[];
  visualInputs?: string[];
  visualOutputs?: string[];
}

export interface VisualConnectionConfig {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  sourceOutput: number;
  targetInput: number;
  connectionType: 'audio' | 'visual' | 'parameter';
}

export interface VisualEngineOptions {
  container: HTMLDivElement;
  width?: number;
  height?: number;
  enableWebGL2?: boolean;
  enableAntialiasing?: boolean;
  enableShadows?: boolean;
  enablePostProcessing?: boolean;
  targetFPS?: number;
}

export class VisualEngine {
  private static instance: VisualEngine;
  
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private clock: THREE.Clock;
  
  private visualNodes: Map<string, VisualNodeConfig> = new Map();
  private visualConnections: Map<string, VisualConnectionConfig> = new Map();
  private visualObjects: Map<string, THREE.Object3D> = new Map();
  
  private parameters: Map<string, VisualParameter> = new Map();
  private parameterInterpolation: Map<string, {
    startValue: number;
    endValue: number;
    startTime: number;
    duration: number;
  }> = new Map();
  
  private isInitialized = false;
  private isRendering = false;
  private animationId: number | null = null;
  
  private targetFPS = 60;
  private frameInterval = 1000 / this.targetFPS;
  private lastFrameTime = 0;
  
  private options: VisualEngineOptions;
  
  private constructor(options: VisualEngineOptions) {
    this.options = options;
    this.clock = new THREE.Clock();
  }
  
  public static getInstance(options?: VisualEngineOptions): VisualEngine {
    if (!VisualEngine.instance && options) {
      VisualEngine.instance = new VisualEngine(options);
    }
    return VisualEngine.instance;
  }
  
  public async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }
    
    try {
      // Create scene
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x0a0a0a);
      
      // Create camera
      const aspect = this.options.width! / this.options.height!;
      this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
      this.camera.position.set(0, 0, 10);
      
      // Create renderer with WebGL2 support
      this.renderer = new THREE.WebGLRenderer({
        antialias: this.options.enableAntialiasing ?? true,
        alpha: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
        failIfMajorPerformanceCaveat: false,
      });
      
      // Configure renderer
      this.renderer.setSize(this.options.width!, this.options.height!);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.shadowMap.enabled = this.options.enableShadows ?? true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.0;
      
      // Add renderer to container
      this.options.container.appendChild(this.renderer.domElement);
      
      // Add basic lighting
      this.setupLighting();
      
      // Setup resize handler
      this.setupResizeHandler();
      
      this.isInitialized = true;
      console.log('Visual Engine initialized successfully');
      
    } catch (error) {
      console.error('Failed to initialize Visual Engine:', error);
      throw error;
    }
  }
  
  private setupLighting(): void {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    this.scene.add(ambientLight);
    
    // Directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -10;
    directionalLight.shadow.camera.right = 10;
    directionalLight.shadow.camera.top = 10;
    directionalLight.shadow.camera.bottom = -10;
    this.scene.add(directionalLight);
    
    // Point light for dynamic effects
    const pointLight = new THREE.PointLight(0x00ff88, 1, 100);
    pointLight.position.set(0, 0, 5);
    pointLight.castShadow = true;
    this.scene.add(pointLight);
  }
  
  private setupResizeHandler(): void {
    const handleResize = () => {
      const width = this.options.container.clientWidth;
      const height = this.options.container.clientHeight;
      
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      
      this.renderer.setSize(width, height);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };
    
    window.addEventListener('resize', handleResize);
    handleResize(); // Initial resize
  }
  
  public startRendering(): void {
    if (!this.isInitialized) {
      throw new Error('Visual Engine must be initialized before starting rendering');
    }
    
    if (this.isRendering) {
      return;
    }
    
    this.isRendering = true;
    this.render();
  }
  
  public stopRendering(): void {
    this.isRendering = false;
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }
  
  private render = (): void => {
    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastFrameTime;
    
    // Frame rate limiting
    if (deltaTime >= this.frameInterval) {
      // Update parameters with interpolation
      this.updateParameterInterpolation();
      
      // Update visual nodes
      this.updateVisualNodes();
      
      // Render scene
      this.renderer.render(this.scene, this.camera);
      
      this.lastFrameTime = currentTime - (deltaTime % this.frameInterval);
    }
    
    if (this.isRendering) {
      this.animationId = requestAnimationFrame(this.render);
    }
  };
  
  public addVisualNode(config: VisualNodeConfig): void {
    this.visualNodes.set(config.id, config);
    this.createVisualObject(config);
  }
  
  public removeVisualNode(nodeId: string): void {
    const visualObject = this.visualObjects.get(nodeId);
    if (visualObject) {
      this.scene.remove(visualObject);
      this.visualObjects.delete(nodeId);
    }
    this.visualNodes.delete(nodeId);
  }
  
  public updateVisualNode(nodeId: string, updates: Partial<VisualNodeConfig>): void {
    const node = this.visualNodes.get(nodeId);
    if (!node) {
      throw new Error(`Visual node ${nodeId} not found`);
    }
    
    Object.assign(node, updates);
    this.updateVisualObject(node);
  }
  
  private createVisualObject(config: VisualNodeConfig): void {
    let visualObject: THREE.Object3D;
    
    switch (config.type) {
      case 'oscillator':
        visualObject = this.createOscillatorVisual(config);
        break;
      case 'gain':
        visualObject = this.createGainVisual(config);
        break;
      case 'filter':
        visualObject = this.createFilterVisual(config);
        break;
      case 'output':
        visualObject = this.createOutputVisual(config);
        break;
      case 'visual':
        visualObject = this.createCustomVisual(config);
        break;
      default:
        visualObject = this.createDefaultVisual(config);
    }
    
    visualObject.position.set(config.position.x, config.position.y, 0);
    visualObject.userData = { nodeId: config.id, nodeType: config.type };
    
    this.visualObjects.set(config.id, visualObject);
    this.scene.add(visualObject);
  }
  
  private updateVisualObject(config: VisualNodeConfig): void {
    const visualObject = this.visualObjects.get(config.id);
    if (!visualObject) return;
    
    // Update position
    visualObject.position.set(config.position.x, config.position.y, 0);
    
    // Update visual properties based on parameters
    this.updateVisualProperties(visualObject, config);
  }
  
  private createOscillatorVisual(config: VisualNodeConfig): THREE.Object3D {
    const group = new THREE.Group();
    
    // Main oscillator sphere
    const geometry = new THREE.SphereGeometry(0.5, 32, 32);
    const material = new THREE.MeshStandardMaterial({
      color: 0xff6b35,
      metalness: 0.3,
      roughness: 0.4,
      emissive: 0x220000,
    });
    const sphere = new THREE.Mesh(geometry, material);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    group.add(sphere);
    
    // Frequency visualization ring
    const ringGeometry = new THREE.RingGeometry(0.8, 1.0, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ff88,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
    
    return group;
  }
  
  private createGainVisual(config: VisualNodeConfig): THREE.Object3D {
    const group = new THREE.Group();
    
    // Gain cube
    const geometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
    const material = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      metalness: 0.2,
      roughness: 0.6,
    });
    const cube = new THREE.Mesh(geometry, material);
    cube.castShadow = true;
    cube.receiveShadow = true;
    group.add(cube);
    
    return group;
  }
  
  private createFilterVisual(config: VisualNodeConfig): THREE.Object3D {
    const group = new THREE.Group();
    
    // Filter cone
    const geometry = new THREE.ConeGeometry(0.4, 1.2, 16);
    const material = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      metalness: 0.4,
      roughness: 0.3,
    });
    const cone = new THREE.Mesh(geometry, material);
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);
    
    return group;
  }
  
  private createOutputVisual(config: VisualNodeConfig): THREE.Object3D {
    const group = new THREE.Group();
    
    // Output cylinder
    const geometry = new THREE.CylinderGeometry(0.6, 0.6, 1.0, 16);
    const material = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      metalness: 0.5,
      roughness: 0.2,
      emissive: 0x220000,
    });
    const cylinder = new THREE.Mesh(geometry, material);
    cylinder.castShadow = true;
    cylinder.receiveShadow = true;
    group.add(cylinder);
    
    return group;
  }
  
  private createCustomVisual(config: VisualNodeConfig): THREE.Object3D {
    const group = new THREE.Group();
    
    // Custom visual placeholder
    const geometry = new THREE.OctahedronGeometry(0.5);
    const material = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      metalness: 0.3,
      roughness: 0.5,
    });
    const octahedron = new THREE.Mesh(geometry, material);
    octahedron.castShadow = true;
    octahedron.receiveShadow = true;
    group.add(octahedron);
    
    return group;
  }
  
  private createDefaultVisual(config: VisualNodeConfig): THREE.Object3D {
    const group = new THREE.Group();
    
    // Default sphere
    const geometry = new THREE.SphereGeometry(0.3, 16, 16);
    const material = new THREE.MeshStandardMaterial({
      color: 0x6b7280,
      metalness: 0.1,
      roughness: 0.8,
    });
    const sphere = new THREE.Mesh(geometry, material);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    group.add(sphere);
    
    return group;
  }
  
  private updateVisualProperties(object: THREE.Object3D, config: VisualNodeConfig): void {
    // Update visual properties based on audio parameters
    config.parameters.forEach((parameter, name) => {
      switch (name) {
        case 'frequency':
          // Rotate based on frequency
          object.rotation.y = parameter.value * 0.01;
          break;
        case 'gain':
          // Scale based on gain
          const scale = 0.5 + (parameter.value * 0.5);
          object.scale.setScalar(scale);
          break;
        case 'filterFrequency':
          // Color based on filter frequency
          const color = new THREE.Color();
          color.setHSL((parameter.value - parameter.min) / (parameter.max - parameter.min), 0.8, 0.6);
          if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial) {
            object.material.color = color;
          }
          break;
      }
    });
  }
  
  private updateVisualNodes(): void {
    this.visualNodes.forEach((config, nodeId) => {
      const visualObject = this.visualObjects.get(nodeId);
      if (visualObject) {
        // Update animations based on audio data
        visualObject.rotation.x += 0.01;
        visualObject.rotation.y += 0.005;
      }
    });
  }
  
  public setParameter(nodeId: string, parameterName: string, value: number): void {
    const node = this.visualNodes.get(nodeId);
    if (!node) return;
    
    const parameter = node.parameters.get(parameterName);
    if (!parameter) return;
    
    parameter.value = Math.max(parameter.min, Math.min(parameter.max, value));
    
    // Update visual object if it exists
    const visualObject = this.visualObjects.get(nodeId);
    if (visualObject) {
      this.updateVisualProperties(visualObject, node);
    }
  }
  
  public setParameterSmooth(
    nodeId: string,
    parameterName: string,
    targetValue: number,
    duration: number = 0.1
  ): void {
    const node = this.visualNodes.get(nodeId);
    if (!node) return;
    
    const parameter = node.parameters.get(parameterName);
    if (!parameter) return;
    
    const startValue = parameter.value;
    const endValue = Math.max(parameter.min, Math.min(parameter.max, targetValue));
    const startTime = this.clock.getElapsedTime();
    
    this.parameterInterpolation.set(`${nodeId}_${parameterName}`, {
      startValue,
      endValue,
      startTime,
      duration,
    });
  }
  
  private updateParameterInterpolation(): void {
    const currentTime = this.clock.getElapsedTime();
    
    this.parameterInterpolation.forEach((interpolation, key) => {
      const elapsed = currentTime - interpolation.startTime;
      const progress = Math.min(elapsed / interpolation.duration, 1);
      
      // Use exponential interpolation for smoother parameter changes
      const currentValue = this.exponentialInterpolation(
        interpolation.startValue,
        interpolation.endValue,
        progress
      );
      
      // Apply parameter update
      const [nodeId, parameterName] = key.split('_', 2);
      this.setParameter(nodeId, parameterName, currentValue);
      
      if (progress >= 1) {
        this.parameterInterpolation.delete(key);
      }
    });
  }
  
  private exponentialInterpolation(startValue: number, endValue: number, t: number): number {
    // Exponential interpolation for smoother audio parameter changes
    const expT = t * t * (3 - 2 * t); // Smooth step
    return startValue + (endValue - startValue) * expT;
  }
  
  public getPerformanceStats(): {
    fps: number;
    frameTime: number;
    renderCalls: number;
    triangles: number;
    geometries: number;
    textures: number;
  } {
    const info = this.renderer.info;
    return {
      fps: 1000 / this.frameInterval,
      frameTime: this.frameInterval,
      renderCalls: info.render.calls,
      triangles: info.render.triangles,
      geometries: info.memory.geometries,
      textures: info.memory.textures,
    };
  }
  
  public dispose(): void {
    this.stopRendering();
    
    // Dispose of all visual objects
    this.visualObjects.forEach((object) => {
      this.scene.remove(object);
      this.disposeObject(object);
    });
    
    this.visualObjects.clear();
    this.visualNodes.clear();
    this.visualConnections.clear();
    this.parameters.clear();
    this.parameterInterpolation.clear();
    
    // Dispose of renderer and scene
    if (this.renderer) {
      this.renderer.dispose();
    }
    
    if (this.scene) {
      this.scene.clear();
    }
    
    this.isInitialized = false;
  }
  
  private disposeObject(object: THREE.Object3D): void {
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach((material) => material.dispose());
          } else {
            child.material.dispose();
          }
        }
      }
    });
  }
}
