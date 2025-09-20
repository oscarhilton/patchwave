import { useState, useEffect, useCallback, useRef } from "react";
import {
  TransportManager,
  TransportState,
  TransportEvent,
  TransportConfig,
} from "../lib/audio/TransportManager";

export interface UseTransportOptions {
  autoInitialize?: boolean;
  onTransportChange?: (state: TransportState) => void;
  onTransportEvent?: (event: TransportEvent) => void;
}

export interface UseTransportReturn {
  // State
  state: TransportState;
  isInitialized: boolean;
  error: string | null;

  // Transport Manager
  transportManager: TransportManager;

  // Transport Controls
  play: () => void;
  pause: () => void;
  stop: () => void;
  record: () => void;
  stopRecording: () => void;

  // BPM Control
  setBPM: (bpm: number) => void;
  getBPM: () => number;

  // Time Signature Control
  setTimeSignature: (numerator: number, denominator: number) => void;
  getTimeSignature: () => [number, number];

  // Loop Control
  setLoopPoints: (start: number, end: number) => void;
  toggleLoop: () => void;
  setLoopEnabled: (enabled: boolean) => void;

  // Metronome Control
  toggleMetronome: () => void;
  setMetronomeEnabled: (enabled: boolean) => void;
  setMetronomeVolume: (volume: number) => void;
  setMetronomeSound: (sound: "click" | "beep" | "tick") => void;

  // Time Control
  setCurrentTime: (time: number) => void;
  getCurrentTime: () => number;
  getCurrentTimeFormatted: () => string;
  getCurrentBeat: () => number;
  getCurrentBar: () => number;

  // Configuration
  configure: (config: Partial<TransportConfig>) => void;

  // Event System
  addEventListener: (
    type: TransportEvent["type"],
    listener: (event: TransportEvent) => void
  ) => void;
  removeEventListener: (
    type: TransportEvent["type"],
    listener: (event: TransportEvent) => void
  ) => void;

  // Cleanup
  dispose: () => void;
}

export function useTransport(
  options: UseTransportOptions = {}
): UseTransportReturn {
  const {
    autoInitialize = true,
    onTransportChange,
    onTransportEvent,
  } = options;

  const transportManagerRef = useRef<TransportManager | null>(null);
  const [state, setState] = useState<TransportState>({
    isPlaying: false,
    isRecording: false,
    isLooping: false,
    bpm: 120,
    timeSignature: [4, 4],
    currentTime: 0,
    loopStart: 0,
    loopEnd: 8,
    metronomeEnabled: false,
    metronomeVolume: 0.5,
    metronomeSound: "click",
  });
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize transport manager
  const initialize = useCallback(async () => {
    if (transportManagerRef.current || isInitialized) return;

    try {
      const manager = TransportManager.getInstance();
      await manager.initialize();

      transportManagerRef.current = manager;
      setState(manager.getState());
      setIsInitialized(true);
      setError(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to initialize transport";
      setError(errorMessage);
      console.error("Transport initialization error:", err);
    }
  }, [isInitialized]);

  // Auto-initialize if requested
  useEffect(() => {
    if (autoInitialize && !isInitialized && !error) {
      initialize();
    }
  }, [autoInitialize, initialize, isInitialized, error]);

  // Set up event listeners
  useEffect(() => {
    const manager = transportManagerRef.current;
    if (!manager || !isInitialized) return;

    const handleTransportEvent = (event: TransportEvent) => {
      setState(manager.getState());
      onTransportChange?.(manager.getState());
      onTransportEvent?.(event);
    };

    // Add event listeners for all transport events
    const eventTypes: TransportEvent["type"][] = [
      "play",
      "pause",
      "stop",
      "record",
      "loop",
      "bpm-change",
      "time-signature-change",
      "loop-points-change",
      "metronome-toggle",
    ];

    eventTypes.forEach(type => {
      manager.addEventListener(type, handleTransportEvent);
    });

    return () => {
      eventTypes.forEach(type => {
        manager.removeEventListener(type, handleTransportEvent);
      });
    };
  }, [isInitialized, onTransportChange, onTransportEvent]);

  // Update state periodically for time display
  useEffect(() => {
    if (!isInitialized || !state.isPlaying) return;

    const interval = setInterval(() => {
      if (transportManagerRef.current) {
        setState(transportManagerRef.current.getState());
      }
    }, 100); // Update every 100ms for smooth time display

    return () => clearInterval(interval);
  }, [isInitialized, state.isPlaying]);

  // Transport Controls
  const play = useCallback(() => {
    if (!transportManagerRef.current || !isInitialized) return;
    transportManagerRef.current.play();
  }, [isInitialized]);

  const pause = useCallback(() => {
    if (!transportManagerRef.current || !isInitialized) return;
    transportManagerRef.current.pause();
  }, [isInitialized]);

  const stop = useCallback(() => {
    if (!transportManagerRef.current || !isInitialized) return;
    transportManagerRef.current.stop();
  }, [isInitialized]);

  const record = useCallback(() => {
    if (!transportManagerRef.current || !isInitialized) return;
    transportManagerRef.current.record();
  }, [isInitialized]);

  const stopRecording = useCallback(() => {
    if (!transportManagerRef.current || !isInitialized) return;
    transportManagerRef.current.stopRecording();
  }, [isInitialized]);

  // BPM Control
  const setBPM = useCallback(
    (bpm: number) => {
      if (!transportManagerRef.current || !isInitialized) return;
      transportManagerRef.current.setBPM(bpm);
    },
    [isInitialized]
  );

  const getBPM = useCallback(() => {
    if (!transportManagerRef.current) return 120;
    return transportManagerRef.current.getBPM();
  }, []);

  // Time Signature Control
  const setTimeSignature = useCallback(
    (numerator: number, denominator: number) => {
      if (!transportManagerRef.current || !isInitialized) return;
      transportManagerRef.current.setTimeSignature(numerator, denominator);
    },
    [isInitialized]
  );

  const getTimeSignature = useCallback(() => {
    if (!transportManagerRef.current) return [4, 4] as [number, number];
    return transportManagerRef.current.getTimeSignature();
  }, []);

  // Loop Control
  const setLoopPoints = useCallback(
    (start: number, end: number) => {
      if (!transportManagerRef.current || !isInitialized) return;
      transportManagerRef.current.setLoopPoints(start, end);
    },
    [isInitialized]
  );

  const toggleLoop = useCallback(() => {
    if (!transportManagerRef.current || !isInitialized) return;
    transportManagerRef.current.toggleLoop();
  }, [isInitialized]);

  const setLoopEnabled = useCallback(
    (enabled: boolean) => {
      if (!transportManagerRef.current || !isInitialized) return;
      transportManagerRef.current.setLoopEnabled(enabled);
    },
    [isInitialized]
  );

  // Metronome Control
  const toggleMetronome = useCallback(() => {
    if (!transportManagerRef.current || !isInitialized) return;
    transportManagerRef.current.toggleMetronome();
  }, [isInitialized]);

  const setMetronomeEnabled = useCallback(
    (enabled: boolean) => {
      if (!transportManagerRef.current || !isInitialized) return;
      transportManagerRef.current.setMetronomeEnabled(enabled);
    },
    [isInitialized]
  );

  const setMetronomeVolume = useCallback(
    (volume: number) => {
      if (!transportManagerRef.current || !isInitialized) return;
      transportManagerRef.current.setMetronomeVolume(volume);
    },
    [isInitialized]
  );

  const setMetronomeSound = useCallback(
    (sound: "click" | "beep" | "tick") => {
      if (!transportManagerRef.current || !isInitialized) return;
      transportManagerRef.current.setMetronomeSound(sound);
    },
    [isInitialized]
  );

  // Time Control
  const setCurrentTime = useCallback(
    (time: number) => {
      if (!transportManagerRef.current || !isInitialized) return;
      transportManagerRef.current.setCurrentTime(time);
    },
    [isInitialized]
  );

  const getCurrentTime = useCallback(() => {
    if (!transportManagerRef.current) return 0;
    return transportManagerRef.current.getCurrentTime();
  }, []);

  const getCurrentTimeFormatted = useCallback(() => {
    if (!transportManagerRef.current) return "00:00.000";
    return transportManagerRef.current.getCurrentTimeFormatted();
  }, []);

  const getCurrentBeat = useCallback(() => {
    if (!transportManagerRef.current) return 0;
    return transportManagerRef.current.getCurrentBeat();
  }, []);

  const getCurrentBar = useCallback(() => {
    if (!transportManagerRef.current) return 0;
    return transportManagerRef.current.getCurrentBar();
  }, []);

  // Configuration
  const configure = useCallback(
    (config: Partial<TransportConfig>) => {
      if (!transportManagerRef.current || !isInitialized) return;
      transportManagerRef.current.configure(config);
    },
    [isInitialized]
  );

  // Event System
  const addEventListener = useCallback(
    (
      type: TransportEvent["type"],
      listener: (event: TransportEvent) => void
    ) => {
      if (!transportManagerRef.current) return;
      transportManagerRef.current.addEventListener(type, listener);
    },
    []
  );

  const removeEventListener = useCallback(
    (
      type: TransportEvent["type"],
      listener: (event: TransportEvent) => void
    ) => {
      if (!transportManagerRef.current) return;
      transportManagerRef.current.removeEventListener(type, listener);
    },
    []
  );

  // Cleanup
  const dispose = useCallback(() => {
    if (transportManagerRef.current) {
      transportManagerRef.current.dispose();
      transportManagerRef.current = null;
    }
    setIsInitialized(false);
    setError(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      dispose();
    };
  }, [dispose]);

  return {
    // State
    state,
    isInitialized,
    error,

    // Transport Manager
    transportManager: transportManagerRef.current!,

    // Transport Controls
    play,
    pause,
    stop,
    record,
    stopRecording,

    // BPM Control
    setBPM,
    getBPM,

    // Time Signature Control
    setTimeSignature,
    getTimeSignature,

    // Loop Control
    setLoopPoints,
    toggleLoop,
    setLoopEnabled,

    // Metronome Control
    toggleMetronome,
    setMetronomeEnabled,
    setMetronomeVolume,
    setMetronomeSound,

    // Time Control
    setCurrentTime,
    getCurrentTime,
    getCurrentTimeFormatted,
    getCurrentBeat,
    getCurrentBar,

    // Configuration
    configure,

    // Event System
    addEventListener,
    removeEventListener,

    // Cleanup
    dispose,
  };
}

export default useTransport;
