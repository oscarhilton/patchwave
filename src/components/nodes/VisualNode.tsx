"use client";

import React, { useRef, useEffect, useState } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { cn } from "../../lib/utils";
import { VisualEngine } from "../../lib/visual/VisualEngine";
import { VisualEffectsLibrary } from "../../lib/visual/VisualEffects";
import { ShaderSystem } from "../../lib/visual/ShaderSystem";

export interface VisualNodeData {
  type: "visual";
  label: string;
  parameters?: Record<string, any>;
  effectType?: string;
  shaderId?: string;
  enabled?: boolean;
  intensity?: number;
}

export function VisualNode({ data, selected }: NodeProps<VisualNodeData>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visualEngine, setVisualEngine] = useState<VisualEngine | null>(null);
  const [effectsLibrary, setEffectsLibrary] =
    useState<VisualEffectsLibrary | null>(null);
  const [shaderSystem, setShaderSystem] = useState<ShaderSystem | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [currentEffect, setCurrentEffect] = useState<any>(null);

  const effectType = data.effectType || "particles";
  const shaderId = data.shaderId;
  const enabled = data.enabled !== false;
  const intensity = data.intensity || 1.0;

  useEffect(() => {
    const init = async () => {
      if (!containerRef.current || isInitialized) return;

      try {
        // Initialize visual engine services
        const effects = VisualEffectsLibrary.getInstance();
        const shaders = ShaderSystem.getInstance();

        setEffectsLibrary(effects);
        setShaderSystem(shaders);

        // Get or create effect
        let effect = effects.getEffect(effectType);
        if (!effect) {
          // Create default particle effect if none exists
          effect = {
            id: effectType,
            name: "Custom Effect",
            type: effectType,
            parameters: new Map(),
            enabled: true,
            intensity: 1.0,
          };
          effects.addEffect(effect);
        }

        setCurrentEffect(effect);
        setIsInitialized(true);
      } catch (error) {
        console.error("Failed to initialize visual node:", error);
      }
    };

    init();
  }, [effectType, isInitialized]);

  const updateEffectParameter = (parameterName: string, value: number) => {
    if (!effectsLibrary || !currentEffect) return;

    effectsLibrary.updateEffectParameter(
      currentEffect.id,
      parameterName,
      value
    );

    // Update node data
    data.parameters = {
      ...data.parameters,
      [parameterName]: value,
    };
  };

  const toggleEffect = () => {
    if (!effectsLibrary || !currentEffect) return;

    const newEnabled = !currentEffect.enabled;
    effectsLibrary.setEffectEnabled(currentEffect.id, newEnabled);
    data.enabled = newEnabled;
  };

  const updateIntensity = (newIntensity: number) => {
    if (!effectsLibrary || !currentEffect) return;

    effectsLibrary.setEffectIntensity(currentEffect.id, newIntensity);
    data.intensity = newIntensity;
  };

  const renderEffectControls = () => {
    if (!currentEffect || !effectsLibrary) return null;

    const effect = effectsLibrary.getEffect(currentEffect.id);
    if (!effect) return null;

    return (
      <div className="space-y-2">
        {/* Enable/Disable Toggle */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-600">Enabled</span>
          <button
            onClick={toggleEffect}
            className={cn(
              "w-8 h-4 rounded-full transition-colors",
              effect.enabled ? "bg-green-500" : "bg-gray-300"
            )}
          >
            <div
              className={cn(
                "w-3 h-3 bg-white rounded-full transition-transform",
                effect.enabled ? "translate-x-4" : "translate-x-0.5"
              )}
            />
          </button>
        </div>

        {/* Intensity Control */}
        <div>
          <label className="text-xs text-gray-600">Intensity</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={intensity}
            onChange={e => updateIntensity(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Effect Parameters */}
        {Array.from(effect.parameters.entries()).map(([name, parameter]) => (
          <div key={name}>
            <label className="text-xs text-gray-600 capitalize">
              {name.replace(/([A-Z])/g, " $1").trim()}
            </label>
            <input
              type="range"
              min={parameter.min}
              max={parameter.max}
              step={parameter.step || (parameter.max - parameter.min) / 100}
              value={parameter.value}
              onChange={e =>
                updateEffectParameter(name, parseFloat(e.target.value))
              }
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="text-xs text-gray-500 text-right">
              {parameter.value.toFixed(2)}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderShaderControls = () => {
    if (!shaderId || !shaderSystem) return null;

    const shader = shaderSystem.getShader(shaderId);
    if (!shader) return null;

    return (
      <div className="space-y-2">
        <div className="text-xs font-medium text-blue-600 mb-2">
          Shader: {shader.name}
        </div>
        {Array.from(shader.parameters.entries()).map(([name, parameter]) => (
          <div key={name}>
            <label className="text-xs text-gray-600 capitalize">
              {name.replace(/([A-Z])/g, " $1").trim()}
            </label>
            <input
              type="range"
              min={parameter.min}
              max={parameter.max}
              step={parameter.step || (parameter.max - parameter.min) / 100}
              value={parameter.value}
              onChange={e =>
                shaderSystem.updateShaderParameter(
                  shaderId,
                  name,
                  parseFloat(e.target.value)
                )
              }
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="text-xs text-gray-500 text-right">
              {parameter.value.toFixed(2)}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      className={cn(
        "bg-white border-2 rounded-lg shadow-lg min-w-[200px]",
        selected ? "border-blue-500" : "border-gray-300"
      )}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-3 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-white rounded-full" />
            <span className="font-medium text-sm">{data.label}</span>
          </div>
          <div className="text-xs opacity-75">Visual</div>
        </div>
      </div>

      {/* Content */}
      <div className="p-3 space-y-3">
        {/* Visual Preview */}
        <div
          ref={containerRef}
          className="w-full h-24 bg-gray-900 rounded border flex items-center justify-center"
        >
          {isInitialized ? (
            <div className="text-xs text-gray-400 text-center">
              <div className="w-8 h-8 bg-purple-500 rounded-full mx-auto mb-1 animate-pulse" />
              <div>{effectType}</div>
            </div>
          ) : (
            <div className="text-xs text-gray-500">Loading...</div>
          )}
        </div>

        {/* Effect Controls */}
        {renderEffectControls()}

        {/* Shader Controls */}
        {renderShaderControls()}

        {/* Info */}
        <div className="text-xs text-gray-500 border-t pt-2">
          <div>Type: {effectType}</div>
          {shaderId && <div>Shader: {shaderId}</div>}
        </div>
      </div>

      {/* Connection Handles */}
      <Handle
        type="target"
        position={Position.Left}
        id="audio-input"
        className="w-3 h-3 bg-green-500"
        style={{ top: "50%" }}
      />
      <Handle
        type="source"
        position={Position.Right}
        id="visual-output"
        className="w-3 h-3 bg-purple-500"
        style={{ top: "50%" }}
      />
      <Handle
        type="target"
        position={Position.Top}
        id="parameter-input"
        className="w-3 h-3 bg-blue-500"
        style={{ left: "50%" }}
      />
    </div>
  );
}

// Visual Node Types Registry
export const visualNodeTypes = {
  particles: {
    name: "Particle System",
    description: "Animated particle effects",
    defaultParameters: {
      count: 1000,
      speed: 1.0,
      size: 0.1,
      color: 0xff6b35,
      opacity: 0.8,
    },
  },
  waves: {
    name: "Audio Waves",
    description: "Waveform visualization",
    defaultParameters: {
      amplitude: 2.0,
      frequency: 1.0,
      speed: 1.0,
      color: 0x00ff88,
    },
  },
  kaleidoscope: {
    name: "Kaleidoscope",
    description: "Symmetrical pattern effects",
    defaultParameters: {
      segments: 6,
      rotation: 0.0,
      scale: 1.0,
      symmetry: 0.5,
    },
  },
  fractal: {
    name: "Fractal",
    description: "Mathematical fractal patterns",
    defaultParameters: {
      iterations: 50,
      zoom: 1.0,
      offset: 0.0,
      colorSpeed: 1.0,
    },
  },
  glitch: {
    name: "Digital Glitch",
    description: "Digital distortion effects",
    defaultParameters: {
      intensity: 0.5,
      speed: 1.0,
      frequency: 0.1,
      colorShift: 0.2,
    },
  },
};

export default VisualNode;
