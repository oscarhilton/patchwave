"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { cn } from "../lib/utils";
import { VisualEngine, VisualEngineOptions } from "../lib/visual/VisualEngine";
import { VisualEffectsLibrary } from "../lib/visual/VisualEffects";
import { ShaderSystem } from "../lib/visual/ShaderSystem";

export interface VisualEngineProps {
  className?: string;
  width?: number;
  height?: number;
  enableWebGL2?: boolean;
  enableAntialiasing?: boolean;
  enableShadows?: boolean;
  enablePostProcessing?: boolean;
  targetFPS?: number;
  audioData?: Float32Array;
  onPerformanceUpdate?: (stats: {
    fps: number;
    frameTime: number;
    renderCalls: number;
    triangles: number;
    geometries: number;
    textures: number;
  }) => void;
  onError?: (error: Error) => void;
}

export const VisualEngineComponent = React.forwardRef<
  {
    addVisualNode: (config: any) => void;
    removeVisualNode: (id: string) => void;
    updateVisualNode: (id: string, config: any) => void;
    setVisualParameter: (id: string, parameter: string, value: number) => void;
    setVisualParameterSmooth: (
      id: string,
      parameter: string,
      value: number,
      duration: number
    ) => void;
    isInitialized: boolean;
    isRendering: boolean;
    performanceStats: any;
  },
  VisualEngineProps
>(
  (
    {
      className,
      width = 800,
      height = 600,
      enableWebGL2 = true,
      enableAntialiasing = true,
      enableShadows = true,
      enablePostProcessing = false,
      targetFPS = 60,
      audioData,
      onPerformanceUpdate,
      onError,
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const visualEngineRef = useRef<VisualEngine | null>(null);
    const effectsLibraryRef = useRef<VisualEffectsLibrary | null>(null);
    const shaderSystemRef = useRef<ShaderSystem | null>(null);

    const [isInitialized, setIsInitialized] = useState(false);
    const [isRendering, setIsRendering] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [performanceStats, setPerformanceStats] = useState({
      fps: 0,
      frameTime: 0,
      renderCalls: 0,
      triangles: 0,
      geometries: 0,
      textures: 0,
    });

    const initializeVisualEngine = useCallback(async () => {
      if (!containerRef.current || isInitialized) return;

      try {
        // Create visual engine
        const options: VisualEngineOptions = {
          container: containerRef.current,
          width,
          height,
          enableWebGL2,
          enableAntialiasing,
          enableShadows,
          enablePostProcessing,
          targetFPS,
        };

        const visualEngine = VisualEngine.getInstance(options);
        await visualEngine.initialize();

        // Initialize effects library
        const effectsLibrary = VisualEffectsLibrary.getInstance();

        // Initialize shader system
        const shaderSystem = ShaderSystem.getInstance();

        // Create default shaders
        const audioReactiveShader = shaderSystem.getShader("audio-reactive");
        if (audioReactiveShader) {
          shaderSystem.createShader(audioReactiveShader);
        }

        const fractalShader = shaderSystem.getShader("fractal");
        if (fractalShader) {
          shaderSystem.createShader(fractalShader);
        }

        visualEngineRef.current = visualEngine;
        effectsLibraryRef.current = effectsLibrary;
        shaderSystemRef.current = shaderSystem;

        setIsInitialized(true);

        // Start rendering
        visualEngine.startRendering();
        setIsRendering(true);
      } catch (err) {
        const error =
          err instanceof Error
            ? err
            : new Error("Failed to initialize visual engine");
        setError(error);
        onError?.(error);
      }
    }, [
      width,
      height,
      enableWebGL2,
      enableAntialiasing,
      enableShadows,
      enablePostProcessing,
      targetFPS,
      isInitialized,
      onError,
    ]);

    const updatePerformanceStats = useCallback(() => {
      if (!visualEngineRef.current || !isRendering) return;

      const stats = visualEngineRef.current.getPerformanceStats();
      setPerformanceStats(stats);
      onPerformanceUpdate?.(stats);
    }, [isRendering, onPerformanceUpdate]);

    const addVisualNode = useCallback(
      (nodeConfig: any) => {
        if (!visualEngineRef.current || !isInitialized) return;

        visualEngineRef.current.addVisualNode(nodeConfig);
      },
      [isInitialized]
    );

    const removeVisualNode = useCallback(
      (nodeId: string) => {
        if (!visualEngineRef.current || !isInitialized) return;

        visualEngineRef.current.removeVisualNode(nodeId);
      },
      [isInitialized]
    );

    const updateVisualNode = useCallback(
      (nodeId: string, updates: any) => {
        if (!visualEngineRef.current || !isInitialized) return;

        visualEngineRef.current.updateVisualNode(nodeId, updates);
      },
      [isInitialized]
    );

    const setVisualParameter = useCallback(
      (nodeId: string, parameterName: string, value: number) => {
        if (!visualEngineRef.current || !isInitialized) return;

        visualEngineRef.current.setParameter(nodeId, parameterName, value);
      },
      [isInitialized]
    );

    const setVisualParameterSmooth = useCallback(
      (
        nodeId: string,
        parameterName: string,
        targetValue: number,
        duration?: number
      ) => {
        if (!visualEngineRef.current || !isInitialized) return;

        visualEngineRef.current.setParameterSmooth(
          nodeId,
          parameterName,
          targetValue,
          duration
        );
      },
      [isInitialized]
    );

    // Initialize on mount
    useEffect(() => {
      initializeVisualEngine();
    }, [initializeVisualEngine]);

    // Update shader time and audio data
    useEffect(() => {
      if (!shaderSystemRef.current || !isRendering) return;

      const updateShaders = () => {
        const time = performance.now() * 0.001;

        // Update all active shaders
        shaderSystemRef.current!.getAllShaders().forEach(shader => {
          if (shader.enabled && shader.material) {
            shaderSystemRef.current!.updateShaderTime(shader.id, time);

            if (audioData) {
              shaderSystemRef.current!.updateShaderAudioData(
                shader.id,
                audioData
              );
            }
          }
        });

        if (isRendering) {
          requestAnimationFrame(updateShaders);
        }
      };

      updateShaders();
    }, [isRendering, audioData]);

    // Performance monitoring
    useEffect(() => {
      if (!isRendering) return;

      const interval = setInterval(updatePerformanceStats, 1000);
      return () => clearInterval(interval);
    }, [isRendering, updatePerformanceStats]);

    // Cleanup on unmount
    useEffect(() => {
      return () => {
        if (visualEngineRef.current) {
          visualEngineRef.current.stopRendering();
          visualEngineRef.current.dispose();
        }

        if (shaderSystemRef.current) {
          shaderSystemRef.current.dispose();
        }
      };
    }, []);

    // Expose methods via ref
    React.useImperativeHandle(ref, () => ({
      addVisualNode,
      removeVisualNode,
      updateVisualNode,
      setVisualParameter,
      setVisualParameterSmooth,
      isInitialized,
      isRendering,
      performanceStats,
    }));

    if (error) {
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-red-50 border border-red-200 rounded-lg",
            className
          )}
        >
          <div className="text-center p-4">
            <h3 className="text-lg font-medium text-red-800 mb-2">
              Visual Engine Error
            </h3>
            <p className="text-sm text-red-600 mb-4">{error.message}</p>
            <button
              onClick={() => {
                setError(null);
                setIsInitialized(false);
                initializeVisualEngine();
              }}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className={cn("relative", className)}>
        {/* Visual Engine Container */}
        <div
          ref={containerRef}
          className="w-full h-full bg-black rounded-lg overflow-hidden"
          style={{ width, height }}
        />

        {/* Performance Overlay */}
        {isInitialized && (
          <div className="absolute top-2 right-2 bg-black bg-opacity-75 text-white text-xs p-2 rounded">
            <div>FPS: {performanceStats.fps.toFixed(1)}</div>
            <div>Frame Time: {performanceStats.frameTime.toFixed(2)}ms</div>
            <div>Triangles: {performanceStats.triangles.toLocaleString()}</div>
            <div>Render Calls: {performanceStats.renderCalls}</div>
          </div>
        )}

        {/* Status Indicator */}
        <div className="absolute top-2 left-2 flex items-center gap-2">
          <div
            className={cn(
              "w-2 h-2 rounded-full",
              isInitialized && isRendering ? "bg-green-500" : "bg-yellow-500"
            )}
          />
          <span className="text-xs text-white bg-black bg-opacity-75 px-2 py-1 rounded">
            {isInitialized && isRendering ? "Rendering" : "Initializing..."}
          </span>
        </div>

        {/* Loading State */}
        {!isInitialized && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <div className="text-center text-white">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2" />
              <p className="text-sm">Loading Visual Engine...</p>
            </div>
          </div>
        )}
      </div>
    );
  }
);

VisualEngineComponent.displayName = "VisualEngineComponent";

// Hook for using the visual engine
export function useVisualEngine() {
  const [visualEngine, setVisualEngine] = useState<VisualEngine | null>(null);
  const [effectsLibrary, setEffectsLibrary] =
    useState<VisualEffectsLibrary | null>(null);
  const [shaderSystem, setShaderSystem] = useState<ShaderSystem | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const effects = VisualEffectsLibrary.getInstance();
        const shaders = ShaderSystem.getInstance();

        setEffectsLibrary(effects);
        setShaderSystem(shaders);
        setIsReady(true);
      } catch (error) {
        console.error("Failed to initialize visual engine services:", error);
      }
    };

    init();
  }, []);

  return {
    visualEngine,
    effectsLibrary,
    shaderSystem,
    isReady,
  };
}

export default VisualEngineComponent;
