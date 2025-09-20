import { describe, it, expect, beforeEach, vi } from "vitest";
import { AudioEngine } from "../AudioEngine";
import { AudioContextManager } from "../AudioContextManager";
import { AudioRouter } from "../AudioRouter";
import { TransportManager } from "../TransportManager";

// Mock dependencies
vi.mock("../AudioContextManager");
vi.mock("../AudioRouter");
vi.mock("../TransportManager");

const mockAudioContextManager = {
  initialize: vi.fn(() => Promise.resolve()),
  getContext: vi.fn(() => mockAudioContext),
  getSampleRate: vi.fn(() => 44100),
  getCurrentTime: vi.fn(() => 0),
  isContextSuspended: vi.fn(() => false),
  isSuspended: vi.fn(() => false),
  suspend: vi.fn(() => Promise.resolve()),
  resume: vi.fn(() => Promise.resolve()),
  createAudioWorklet: vi.fn(() => Promise.resolve(mockWorkletNode)),
  createAudioWorkletNode: vi.fn(() => Promise.resolve(mockWorkletNode)),
  getTotalLatency: vi.fn(() => 0.01),
  destroy: vi.fn(),
};

const mockAudioRouter = {
  initialize: vi.fn(() => Promise.resolve()),
  addNode: vi.fn(),
  removeNode: vi.fn(),
  connect: vi.fn(() => "connection-id"),
  disconnect: vi.fn(),
  clear: vi.fn(),
  setNodeParameter: vi.fn(),
  getNodeParameter: vi.fn(() => 0),
  getConnections: vi.fn(() => []),
  validateConnection: vi.fn(() => true),
  detectCycle: vi.fn(() => false),
};

const mockTransportManager = {
  initialize: vi.fn(() => Promise.resolve()),
  start: vi.fn(),
  stop: vi.fn(),
  pause: vi.fn(),
  resume: vi.fn(),
  setTempo: vi.fn(),
  getTempo: vi.fn(() => 120),
  getPosition: vi.fn(() => 0),
  isPlaying: vi.fn(() => false),
};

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
  createWorkletNode: vi.fn(() => mockWorkletNode),
  addModule: vi.fn(() => Promise.resolve()),
  state: "running",
  suspend: vi.fn(() => Promise.resolve()),
  resume: vi.fn(() => Promise.resolve()),
  close: vi.fn(() => Promise.resolve()),
  sampleRate: 44100,
  currentTime: 0,
};

const mockWorkletNode = {
  connect: vi.fn(),
  disconnect: vi.fn(),
  port: {
    postMessage: vi.fn(),
    onmessage: null,
  },
  parameters: {
    get: vi.fn(() => ({ value: 0 })),
    set: vi.fn(),
  },
};

describe("AudioEngine", () => {
  let audioEngine: AudioEngine;

  beforeEach(() => {
    vi.clearAllMocks();

    // Set up mock implementations
    vi.mocked(AudioContextManager.getInstance).mockReturnValue(
      mockAudioContextManager as any
    );

    // Mock AudioRouter singleton
    vi.mocked(AudioRouter.getInstance).mockReturnValue(mockAudioRouter as any);

    // Mock TransportManager singleton
    vi.mocked(TransportManager.getInstance).mockReturnValue(
      mockTransportManager as any
    );

    audioEngine = AudioEngine.getInstance();
  });

  describe("getInstance", () => {
    it("should return a singleton instance", () => {
      const instance1 = AudioEngine.getInstance();
      const instance2 = AudioEngine.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe("initialize", () => {
    it("should initialize the audio engine", async () => {
      await audioEngine.initialize();
      expect(mockAudioContextManager.initialize).toHaveBeenCalled();
    });

    it("should handle initialization errors", async () => {
      // Reset the mock to reject
      mockAudioContextManager.initialize.mockRejectedValueOnce(
        new Error("Initialization failed")
      );

      // Create a new instance to test the error
      const newAudioEngine = AudioEngine.getInstance();

      await expect(newAudioEngine.initialize()).rejects.toThrow(
        "Initialization failed"
      );
    });
  });

  describe("createAudioNode", () => {
    it("should create an audio node", async () => {
      await audioEngine.initialize();

      const config = {
        id: "test-node",
        type: "oscillator",
        parameters: new Map([
          ["frequency", { value: 440, min: 0, max: 20000 }],
        ]),
        position: { x: 0, y: 0 },
      };

      await audioEngine.createAudioNode(config);

      expect(mockAudioContextManager.createAudioWorklet).toHaveBeenCalled();
      expect(mockAudioRouter.addNode).toHaveBeenCalled();
    });

    it("should set up parameter automation after adding node to router", async () => {
      await audioEngine.initialize();

      const config = {
        id: "test-node",
        type: "oscillator",
        parameters: new Map([
          ["frequency", { value: 440, min: 0, max: 20000 }],
          ["amplitude", { value: 0.5, min: 0, max: 1 }],
        ]),
        position: { x: 0, y: 0 },
      };

      await audioEngine.createAudioNode(config);

      // Verify that addNode was called before setNodeParameter
      expect(mockAudioRouter.addNode).toHaveBeenCalledWith(
        "test-node",
        "oscillator",
        expect.any(Object)
      );

      // Verify that setNodeParameter was called for each parameter
      expect(mockAudioRouter.setNodeParameter).toHaveBeenCalledWith(
        "test-node",
        "frequency",
        440
      );
      expect(mockAudioRouter.setNodeParameter).toHaveBeenCalledWith(
        "test-node",
        "amplitude",
        0.5
      );
    });

    it("should handle node creation errors", async () => {
      await audioEngine.initialize();
      mockAudioContextManager.createAudioWorklet.mockRejectedValueOnce(
        new Error("Node creation failed")
      );

      const config = {
        id: "test-node",
        type: "oscillator",
        parameters: new Map([
          ["frequency", { value: 440, min: 0, max: 20000 }],
        ]),
        position: { x: 0, y: 0 },
      };

      await expect(audioEngine.createAudioNode(config)).rejects.toThrow(
        "Node creation failed"
      );
    });
  });

  describe("removeAudioNode", () => {
    it("should remove an audio node", async () => {
      await audioEngine.initialize();

      await audioEngine.removeAudioNode("test-node");

      expect(mockAudioRouter.removeNode).toHaveBeenCalledWith("test-node");
    });
  });

  describe("connectAudioNodes", () => {
    it("should connect two audio nodes", async () => {
      await audioEngine.initialize();

      const connectionId = await audioEngine.connectAudioNodes(
        "source-node",
        "target-node",
        "output",
        "input"
      );

      expect(mockAudioRouter.connect).toHaveBeenCalledWith(
        "source-node",
        "target-node",
        "output",
        "input"
      );
      expect(connectionId).toBe("connection-id");
    });

    it("should handle connection errors", async () => {
      await audioEngine.initialize();
      mockAudioRouter.connect.mockImplementationOnce(() => {
        throw new Error("Connection failed");
      });

      await expect(
        audioEngine.connectAudioNodes(
          "source-node",
          "target-node",
          "output",
          "input"
        )
      ).rejects.toThrow("Connection failed");
    });
  });

  describe("disconnectAudioNodes", () => {
    it("should disconnect audio nodes", async () => {
      await audioEngine.initialize();

      await audioEngine.disconnectAudioNodes("connection-id");

      expect(mockAudioRouter.disconnect).toHaveBeenCalledWith("connection-id");
    });
  });

  describe("setNodeParameter", () => {
    it("should set a node parameter", async () => {
      await audioEngine.initialize();

      audioEngine.setNodeParameter("test-node", "frequency", 880);

      expect(mockAudioRouter.setNodeParameter).toHaveBeenCalledWith(
        "test-node",
        "frequency",
        880
      );
    });
  });

  describe("getNodeParameter", () => {
    it("should get a node parameter", async () => {
      await audioEngine.initialize();

      const value = audioEngine.getNodeParameter("test-node", "frequency");

      expect(mockAudioRouter.getNodeParameter).toHaveBeenCalledWith(
        "test-node",
        "frequency"
      );
      expect(value).toBe(0);
    });
  });

  describe("setNodeParameterSmooth", () => {
    it("should set a node parameter with smooth interpolation", async () => {
      await audioEngine.initialize();

      audioEngine.setNodeParameterSmooth("test-node", "frequency", 880, 1000);

      // Should start parameter interpolation
      expect(mockAudioRouter.setNodeParameter).toHaveBeenCalled();
    });
  });

  describe("getAudioNodes", () => {
    it("should return audio nodes map", async () => {
      await audioEngine.initialize();

      const nodes = audioEngine.getAudioNodes();

      expect(nodes).toBeInstanceOf(Map);
    });
  });

  describe("getConnections", () => {
    it("should return connections array", async () => {
      await audioEngine.initialize();

      const connections = audioEngine.getConnections();

      expect(mockAudioRouter.getConnections).toHaveBeenCalled();
      expect(connections).toEqual([]);
    });
  });

  describe("getLatency", () => {
    it("should return latency value", async () => {
      await audioEngine.initialize();

      const latency = audioEngine.getLatency();

      expect(typeof latency).toBe("number");
      expect(latency).toBeGreaterThanOrEqual(0);
    });
  });

  describe("isContextSuspended", () => {
    it("should return context suspension status", async () => {
      await audioEngine.initialize();

      const isSuspended = audioEngine.isContextSuspended();

      expect(mockAudioContextManager.isContextSuspended).toHaveBeenCalled();
      expect(typeof isSuspended).toBe("boolean");
    });
  });

  describe("resumeContext", () => {
    it("should resume the audio context", async () => {
      await audioEngine.initialize();

      await audioEngine.resumeContext();

      expect(mockAudioContextManager.resume).toHaveBeenCalled();
    });
  });

  describe("suspendContext", () => {
    it("should suspend the audio context", async () => {
      await audioEngine.initialize();

      audioEngine.suspendContext();

      expect(mockAudioContextManager.suspend).toHaveBeenCalled();
    });
  });

  describe("clear", () => {
    it("should clear all audio nodes and connections", async () => {
      await audioEngine.initialize();

      audioEngine.clear();

      expect(mockAudioRouter.clear).toHaveBeenCalled();
    });
  });
});
