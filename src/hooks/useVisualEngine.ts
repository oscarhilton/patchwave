import { useRef, useEffect, useState, useCallback } from "react";
import {
  VisualEngine,
  VisualEngineOptions,
  VisualNodeConfig,
} from "../lib/visual/VisualEngine";
import { VisualEffectsLibrary } from "../lib/visual/VisualEffects";
import { ShaderSystem } from "../lib/visual/ShaderSystem";

export interface VisualEngineState {
  isInitialized: boolean;
  isRendering: boolean;
  error: Error | null;
  performanceStats: {
    fps: number;
    frameTime: number;
    renderCalls: number;
    triangles: number;
    geometries: number;
    textures: number;
  };
}

export interface UseVisualEngineOptions {
  container?: HTMLElement;
  width?: number;
  height?: number;
  enableWebGL2?: boolean;
  enableAntialiasing?: boolean;
  enableShadows?: boolean;
  enablePostProcessing?: boolean;
  targetFPS?: number;
  autoInitialize?: boolean;
}

export function useVisualEngine(options: UseVisualEngineOptions = {}) {
  const {
    container,
    width = 800,
    height = 600,
    enableWebGL2 = true,
    enableAntialiasing = true,
    enableShadows = true,
    enablePostProcessing = false,
    targetFPS = 60,
    autoInitialize = true,
  } = options;

  const visualEngineRef = useRef<VisualEngine | null>(null);
  const effectsLibraryRef = useRef<VisualEffectsLibrary | null>(null);
  const shaderSystemRef = useRef<ShaderSystem | null>(null);
  const performanceMonitorRef = useRef<number | null>(null);

  const [state, setState] = useState<VisualEngineState>({
    isInitialized: false,
    isRendering: false,
    error: null,
    performanceStats: {
      fps: 0,
      frameTime: 0,
      renderCalls: 0,
      triangles: 0,
      geometries: 0,
      textures: 0,
    },
  });

  const initialize = useCallback(
    async (containerElement?: HTMLElement) => {
      const targetContainer = containerElement || container;
      if (!targetContainer || state.isInitialized) return;

      try {
        setState(prev => ({ ...prev, error: null }));

        // Create visual engine
        const engineOptions: VisualEngineOptions = {
          container: targetContainer,
          width,
          height,
          enableWebGL2,
          enableAntialiasing,
          enableShadows,
          enablePostProcessing,
          targetFPS,
        };

        const visualEngine = VisualEngine.getInstance(engineOptions);
        await visualEngine.initialize();

        // Initialize effects library
        const effectsLibrary = VisualEffectsLibrary.getInstance();

        // Initialize shader system
        const shaderSystem = ShaderSystem.getInstance();

        // Create default shaders
        const defaultShaders = shaderSystem.getDefaultShaders();
        defaultShaders.forEach(shader => {
          shaderSystem.createShader(shader);
        });

        visualEngineRef.current = visualEngine;
        effectsLibraryRef.current = effectsLibrary;
        shaderSystemRef.current = shaderSystem;

        setState(prev => ({ ...prev, isInitialized: true }));
      } catch (error) {
        const err =
          error instanceof Error
            ? error
            : new Error("Failed to initialize visual engine");
        setState(prev => ({ ...prev, error: err }));
        console.error("Visual engine initialization error:", err);
      }
    },
    [
      container,
      width,
      height,
      enableWebGL2,
      enableAntialiasing,
      enableShadows,
      enablePostProcessing,
      targetFPS,
      state.isInitialized,
    ]
  );

  const startRendering = useCallback(() => {
    if (!visualEngineRef.current || !state.isInitialized || state.isRendering)
      return;

    visualEngineRef.current.startRendering();
    setState(prev => ({ ...prev, isRendering: true }));

    // Start performance monitoring
    const monitorPerformance = () => {
      if (!visualEngineRef.current || !state.isRendering) return;

      const stats = visualEngineRef.current.getPerformanceStats();
      setState(prev => ({ ...prev, performanceStats: stats }));

      performanceMonitorRef.current = requestAnimationFrame(monitorPerformance);
    };

    monitorPerformance();
  }, [state.isInitialized, state.isRendering]);

  const stopRendering = useCallback(() => {
    if (!visualEngineRef.current || !state.isRendering) return;

    visualEngineRef.current.stopRendering();
    setState(prev => ({ ...prev, isRendering: false }));

    if (performanceMonitorRef.current) {
      cancelAnimationFrame(performanceMonitorRef.current);
      performanceMonitorRef.current = null;
    }
  }, [state.isRendering]);

  const addVisualNode = useCallback(
    (config: VisualNodeConfig) => {
      if (!visualEngineRef.current || !state.isInitialized) return;

      visualEngineRef.current.addVisualNode(config);
    },
    [state.isInitialized]
  );

  const removeVisualNode = useCallback(
    (nodeId: string) => {
      if (!visualEngineRef.current || !state.isInitialized) return;

      visualEngineRef.current.removeVisualNode(nodeId);
    },
    [state.isInitialized]
  );

  const updateVisualNode = useCallback(
    (nodeId: string, updates: Partial<VisualNodeConfig>) => {
      if (!visualEngineRef.current || !state.isInitialized) return;

      visualEngineRef.current.updateVisualNode(nodeId, updates);
    },
    [state.isInitialized]
  );

  const setVisualParameter = useCallback(
    (nodeId: string, parameterName: string, value: number) => {
      if (!visualEngineRef.current || !state.isInitialized) return;

      visualEngineRef.current.setParameter(nodeId, parameterName, value);
    },
    [state.isInitialized]
  );

  const setVisualParameterSmooth = useCallback(
    (
      nodeId: string,
      parameterName: string,
      targetValue: number,
      duration?: number
    ) => {
      if (!visualEngineRef.current || !state.isInitialized) return;

      visualEngineRef.current.setParameterSmooth(
        nodeId,
        parameterName,
        targetValue,
        duration
      );
    },
    [state.isInitialized]
  );

  const updateAudioData = useCallback(
    (audioData: Float32Array) => {
      if (!shaderSystemRef.current || !state.isInitialized) return;

      // Update audio data for all active shaders
      const activeShaders = shaderSystemRef.current
        .getAllShaders()
        .filter(shader => shader.enabled);
      activeShaders.forEach(shader => {
        shaderSystemRef.current!.updateShaderAudioData(shader.id, audioData);
      });
    },
    [state.isInitialized]
  );

  const createEffect = useCallback(
    (effectType: string, parameters?: Record<string, any>) => {
      if (!effectsLibraryRef.current) return null;

      const effects = effectsLibraryRef.current.getAllEffects();
      const baseEffect = effects.find(e => e.type === effectType);

      if (!baseEffect) return null;

      const newEffect = {
        ...baseEffect,
        id: `${effectType}-${Date.now()}`,
        parameters: new Map(baseEffect.parameters),
      };

      // Apply custom parameters
      if (parameters) {
        Object.entries(parameters).forEach(([name, value]) => {
          const param = newEffect.parameters.get(name);
          if (param) {
            param.value = value;
          }
        });
      }

      effectsLibraryRef.current.addEffect(newEffect);
      return newEffect;
    },
    []
  );

  const getEffect = useCallback((effectId: string) => {
    if (!effectsLibraryRef.current) return null;

    return effectsLibraryRef.current.getEffect(effectId);
  }, []);

  const updateEffectParameter = useCallback(
    (effectId: string, parameterName: string, value: number) => {
      if (!effectsLibraryRef.current) return;

      effectsLibraryRef.current.updateEffectParameter(
        effectId,
        parameterName,
        value
      );
    },
    []
  );

  const setEffectEnabled = useCallback((effectId: string, enabled: boolean) => {
    if (!effectsLibraryRef.current) return;

    effectsLibraryRef.current.setEffectEnabled(effectId, enabled);
  }, []);

  const setEffectIntensity = useCallback(
    (effectId: string, intensity: number) => {
      if (!effectsLibraryRef.current) return;

      effectsLibraryRef.current.setEffectIntensity(effectId, intensity);
    },
    []
  );

  const getShader = useCallback((shaderId: string) => {
    if (!shaderSystemRef.current) return null;

    return shaderSystemRef.current.getShader(shaderId);
  }, []);

  const createShader = useCallback((shader: any) => {
    if (!shaderSystemRef.current) return null;

    return shaderSystemRef.current.createShader(shader);
  }, []);

  const updateShaderParameter = useCallback(
    (shaderId: string, parameterName: string, value: any) => {
      if (!shaderSystemRef.current) return;

      shaderSystemRef.current.updateShaderParameter(
        shaderId,
        parameterName,
        value
      );
    },
    []
  );

  const dispose = useCallback(() => {
    stopRendering();

    if (visualEngineRef.current) {
      visualEngineRef.current.dispose();
      visualEngineRef.current = null;
    }

    if (shaderSystemRef.current) {
      shaderSystemRef.current.dispose();
      shaderSystemRef.current = null;
    }

    setState({
      isInitialized: false,
      isRendering: false,
      error: null,
      performanceStats: {
        fps: 0,
        frameTime: 0,
        renderCalls: 0,
        triangles: 0,
        geometries: 0,
        textures: 0,
      },
    });
  }, [stopRendering]);

  // Auto-initialize if requested
  useEffect(() => {
    if (autoInitialize && container && !state.isInitialized && !state.error) {
      initialize();
    }
  }, [autoInitialize, container, initialize, state.isInitialized, state.error]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      dispose();
    };
  }, [dispose]);

  return {
    // State
    ...state,

    // Engine references
    visualEngine: visualEngineRef.current,
    effectsLibrary: effectsLibraryRef.current,
    shaderSystem: shaderSystemRef.current,

    // Core methods
    initialize,
    startRendering,
    stopRendering,
    dispose,

    // Visual node methods
    addVisualNode,
    removeVisualNode,
    updateVisualNode,
    setVisualParameter,
    setVisualParameterSmooth,

    // Audio integration
    updateAudioData,

    // Effect methods
    createEffect,
    getEffect,
    updateEffectParameter,
    setEffectEnabled,
    setEffectIntensity,

    // Shader methods
    getShader,
    createShader,
    updateShaderParameter,
  };
}

export default useVisualEngine;
