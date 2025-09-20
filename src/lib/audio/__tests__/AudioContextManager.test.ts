import { describe, it, expect, beforeEach, vi } from "vitest";
import { AudioContextManager } from "../AudioContextManager";

// Mock Web Audio API
const mockAudioContext = {
  createGain: vi.fn(() => ({
    gain: { value: 1 },
    connect: vi.fn(),
    disconnect: vi.fn(),
  })),
  createOscillator: vi.fn(() => ({
    frequency: { value: 440 },
    type: "sine",
    connect: vi.fn(),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  })),
  createAnalyser: vi.fn(() => ({
    frequencyBinCount: 1024,
    getByteFrequencyData: vi.fn(),
    getByteTimeDomainData: vi.fn(),
    connect: vi.fn(),
    disconnect: vi.fn(),
  })),
  createWorkletNode: vi.fn(() => ({
    connect: vi.fn(),
    disconnect: vi.fn(),
    port: {
      postMessage: vi.fn(),
      onmessage: null,
    },
  })),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  addModule: vi.fn(() => Promise.resolve()),
  audioWorklet: {
    addModule: vi.fn(() => Promise.resolve()),
  },
  get state() {
    return "running";
  },
  suspend: vi.fn(() => Promise.resolve()),
  resume: vi.fn(() => Promise.resolve()),
  close: vi.fn(() => Promise.resolve()),
  sampleRate: 44100,
  currentTime: 0,
};

const MockAudioContext = vi.fn(() => mockAudioContext);

Object.defineProperty(window, "AudioContext", {
  writable: true,
  value: MockAudioContext,
});

Object.defineProperty(window, "webkitAudioContext", {
  writable: true,
  value: MockAudioContext,
});

describe("AudioContextManager", () => {
  let audioContextManager: AudioContextManager;

  beforeEach(() => {
    vi.clearAllMocks();
    // Reset the singleton instance
    (AudioContextManager as any).instance = undefined;
    audioContextManager = AudioContextManager.getInstance();
  });

  describe("getInstance", () => {
    it("should return a singleton instance", () => {
      const instance1 = AudioContextManager.getInstance();
      const instance2 = AudioContextManager.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe("initialize", () => {
    it("should initialize the audio context", async () => {
      await audioContextManager.initialize();
      expect(mockAudioContext).toBeDefined();
      expect(audioContextManager.getContext()).toBe(mockAudioContext);
    });

    it("should handle initialization errors", async () => {
      // Mock AudioContext constructor to throw an error
      const originalAudioContext = window.AudioContext;
      (window as any).AudioContext = vi.fn(() => {
        throw new Error("AudioContext creation failed");
      });

      await expect(audioContextManager.initialize()).rejects.toThrow(
        "AudioContext initialization failed"
      );

      // Restore original AudioContext
      (window as any).AudioContext = originalAudioContext;
    });
  });

  describe("getContext", () => {
    it("should return the audio context after initialization", async () => {
      await audioContextManager.initialize();
      const context = audioContextManager.getContext();
      expect(context).toBe(mockAudioContext);
    });

    it("should throw error before initialization", () => {
      expect(() => audioContextManager.getContext()).toThrow(
        "AudioContext not initialized"
      );
    });
  });

  describe("getSampleRate", () => {
    it("should return the sample rate after initialization", async () => {
      await audioContextManager.initialize();
      const sampleRate = audioContextManager.getSampleRate();
      expect(sampleRate).toBe(44100);
    });

    it("should throw error before initialization", () => {
      expect(() => audioContextManager.getSampleRate()).toThrow(
        "AudioContext not initialized"
      );
    });
  });

  describe("getCurrentTime", () => {
    it("should return the current time after initialization", async () => {
      await audioContextManager.initialize();
      const currentTime = audioContextManager.getCurrentTime();
      expect(currentTime).toBe(0);
    });

    it("should throw error before initialization", () => {
      expect(() => audioContextManager.getCurrentTime()).toThrow(
        "AudioContext not initialized"
      );
    });
  });

  describe("isSuspended", () => {
    it("should return false when context is running", async () => {
      await audioContextManager.initialize();
      const isSuspended = audioContextManager.isContextSuspended();
      expect(isSuspended).toBe(false);
    });

    it("should return true when context is suspended", async () => {
      Object.defineProperty(mockAudioContext, "state", {
        get: () => "suspended",
        configurable: true,
      });

      await audioContextManager.initialize();
      const isSuspended = audioContextManager.isContextSuspended();
      expect(isSuspended).toBe(true);
    });
  });

  describe("suspend", () => {
    it("should suspend the audio context", async () => {
      await audioContextManager.initialize();
      await audioContextManager.suspend();
      expect(mockAudioContext.suspend).toHaveBeenCalled();
    });
  });

  describe("resume", () => {
    it("should resume the audio context", async () => {
      await audioContextManager.initialize();
      await audioContextManager.resume();
      expect(mockAudioContext.resume).toHaveBeenCalled();
    });
  });

  describe("createAudioWorklet", () => {
    it("should create an audio worklet node", async () => {
      await audioContextManager.initialize();
      const workletNode = await audioContextManager.createAudioWorklet(
        "/audio-worklets/oscillator-processor.js"
      );

      expect(mockAudioContext.audioWorklet.addModule).toHaveBeenCalledWith(
        "/audio-worklets/oscillator-processor.js"
      );
      expect(workletNode).toBeDefined();
    });

    it("should handle worklet node creation errors", async () => {
      await audioContextManager.initialize();
      mockAudioContext.audioWorklet.addModule.mockRejectedValueOnce(
        new Error("Worklet creation failed")
      );

      await expect(
        audioContextManager.createAudioWorklet(
          "/audio-worklets/oscillator-processor.js"
        )
      ).rejects.toThrow("Worklet creation failed");
    });
  });

  describe("destroy", () => {
    it("should close the audio context", async () => {
      await audioContextManager.initialize();
      audioContextManager.destroy();
      expect(mockAudioContext.close).toHaveBeenCalled();
    });
  });
});
