import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AudioContextManager } from '../AudioContextManager';

// Mock Web Audio API
const mockAudioContext = {
  createGain: vi.fn(() => ({
    gain: { value: 1 },
    connect: vi.fn(),
    disconnect: vi.fn(),
  })),
  createOscillator: vi.fn(() => ({
    frequency: { value: 440 },
    type: 'sine',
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
  addModule: vi.fn(() => Promise.resolve()),
  get state() {
    return 'running';
  },
  suspend: vi.fn(() => Promise.resolve()),
  resume: vi.fn(() => Promise.resolve()),
  close: vi.fn(() => Promise.resolve()),
  sampleRate: 44100,
  currentTime: 0,
};

Object.defineProperty(window, 'AudioContext', {
  writable: true,
  value: vi.fn(() => mockAudioContext),
});

describe('AudioContextManager', () => {
  let audioContextManager: AudioContextManager;

  beforeEach(() => {
    vi.clearAllMocks();
    audioContextManager = AudioContextManager.getInstance();
  });

  describe('getInstance', () => {
    it('should return a singleton instance', () => {
      const instance1 = AudioContextManager.getInstance();
      const instance2 = AudioContextManager.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe('initialize', () => {
    it('should initialize the audio context', async () => {
      await audioContextManager.initialize();
      expect(mockAudioContext.addModule).toHaveBeenCalled();
    });

    it('should handle initialization errors', async () => {
      mockAudioContext.addModule.mockRejectedValueOnce(new Error('Module load failed'));
      
      await expect(audioContextManager.initialize()).rejects.toThrow('Module load failed');
    });
  });

  describe('getContext', () => {
    it('should return the audio context after initialization', async () => {
      await audioContextManager.initialize();
      const context = audioContextManager.getContext();
      expect(context).toBe(mockAudioContext);
    });

    it('should return null before initialization', () => {
      const context = audioContextManager.getContext();
      expect(context).toBeNull();
    });
  });

  describe('getSampleRate', () => {
    it('should return the sample rate after initialization', async () => {
      await audioContextManager.initialize();
      const sampleRate = audioContextManager.getSampleRate();
      expect(sampleRate).toBe(44100);
    });

    it('should return 0 before initialization', () => {
      const sampleRate = audioContextManager.getSampleRate();
      expect(sampleRate).toBe(0);
    });
  });

  describe('getCurrentTime', () => {
    it('should return the current time after initialization', async () => {
      await audioContextManager.initialize();
      const currentTime = audioContextManager.getCurrentTime();
      expect(currentTime).toBe(0);
    });

    it('should return 0 before initialization', () => {
      const currentTime = audioContextManager.getCurrentTime();
      expect(currentTime).toBe(0);
    });
  });

  describe('isSuspended', () => {
    it('should return false when context is running', async () => {
      await audioContextManager.initialize();
      const isSuspended = audioContextManager.isSuspended();
      expect(isSuspended).toBe(false);
    });

    it('should return true when context is suspended', async () => {
      Object.defineProperty(mockAudioContext, 'state', {
        get: () => 'suspended',
        configurable: true,
      });
      
      await audioContextManager.initialize();
      const isSuspended = audioContextManager.isSuspended();
      expect(isSuspended).toBe(true);
    });
  });

  describe('suspend', () => {
    it('should suspend the audio context', async () => {
      await audioContextManager.initialize();
      await audioContextManager.suspend();
      expect(mockAudioContext.suspend).toHaveBeenCalled();
    });
  });

  describe('resume', () => {
    it('should resume the audio context', async () => {
      await audioContextManager.initialize();
      await audioContextManager.resume();
      expect(mockAudioContext.resume).toHaveBeenCalled();
    });
  });

  describe('createAudioWorkletNode', () => {
    it('should create an audio worklet node', async () => {
      await audioContextManager.initialize();
      const workletNode = await audioContextManager.createAudioWorkletNode(
        'test-processor',
        { numberOfInputs: 1, numberOfOutputs: 1 }
      );
      
      expect(mockAudioContext.createWorkletNode).toHaveBeenCalledWith(
        'test-processor',
        { numberOfInputs: 1, numberOfOutputs: 1 }
      );
      expect(workletNode).toBeDefined();
    });

    it('should handle worklet node creation errors', async () => {
      await audioContextManager.initialize();
      mockAudioContext.createWorkletNode.mockRejectedValueOnce(new Error('Worklet creation failed'));
      
      await expect(
        audioContextManager.createAudioWorkletNode('test-processor', {})
      ).rejects.toThrow('Worklet creation failed');
    });
  });

  describe('destroy', () => {
    it('should close the audio context', async () => {
      await audioContextManager.initialize();
      audioContextManager.destroy();
      expect(mockAudioContext.close).toHaveBeenCalled();
    });
  });
});
