import { describe, it, expect, beforeEach, vi } from "vitest";
import { YjsProvider } from "../YjsProvider";

// Create mock objects
const mockDoc = {
  getArray: vi.fn(() => ({
    observe: vi.fn(),
    toArray: vi.fn(() => []),
    push: vi.fn(),
    delete: vi.fn(),
    insert: vi.fn(),
  })),
  getMap: vi.fn(() => ({
    observe: vi.fn(),
    toJSON: vi.fn(() => ({})),
    set: vi.fn(),
    get: vi.fn(),
  })),
  transact: vi.fn(fn => fn()),
  destroy: vi.fn(),
};

const mockWebsocketProvider = {
  on: vi.fn(),
  connect: vi.fn(),
  disconnect: vi.fn(),
  awareness: {
    on: vi.fn(),
    setLocalStateField: vi.fn(),
    getStates: vi.fn(() => new Map()),
    clientID: "test-client-id",
  },
  ws: {
    readyState: 1, // WebSocket.OPEN
  },
};

const mockIndexeddbPersistence = {
  whenSynced: Promise.resolve(),
  destroy: vi.fn(),
};

// Mock Yjs modules
vi.mock("yjs", () => ({
  Doc: vi.fn(() => mockDoc),
}));

vi.mock("y-websocket", () => ({
  WebsocketProvider: vi.fn(() => mockWebsocketProvider),
}));

vi.mock("y-indexeddb", () => ({
  IndexeddbPersistence: vi.fn(() => mockIndexeddbPersistence),
}));

describe("YjsProvider", () => {
  let yjsProvider: YjsProvider;

  beforeEach(() => {
    vi.clearAllMocks();
    // Reset the singleton instance
    (YjsProvider as any).instance = undefined;
    yjsProvider = YjsProvider.getInstance();

    // Reset the provider and awareness to null
    (yjsProvider as any).provider = null;
    (yjsProvider as any).awareness = null;
  });

  describe("getInstance", () => {
    it("should return a singleton instance", () => {
      const instance1 = YjsProvider.getInstance();
      const instance2 = YjsProvider.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe("initialize", () => {
    it("should initialize with valid config", async () => {
      const config = {
        roomId: "test-room",
        userId: "test-user",
        userName: "Test User",
        userColor: "#3b82f6",
        websocketUrl: "ws://localhost:1234",
        enableOffline: true,
      };

      await yjsProvider.initialize(config);

      expect(mockWebsocketProvider.on).toHaveBeenCalledWith(
        "status",
        expect.any(Function)
      );
      expect(mockWebsocketProvider.on).toHaveBeenCalledWith(
        "connection-error",
        expect.any(Function)
      );
      expect(mockWebsocketProvider.on).toHaveBeenCalledWith(
        "connection-close",
        expect.any(Function)
      );
      expect(mockWebsocketProvider.on).toHaveBeenCalledWith(
        "connection-open",
        expect.any(Function)
      );
    });

    it("should handle initialization errors", async () => {
      const config = {
        roomId: "test-room",
        userId: "test-user",
        userName: "Test User",
        userColor: "#3b82f6",
        websocketUrl: "ws://localhost:1234",
        enableOffline: true,
      };

      // Mock a connection error by making the provider creation throw
      const { WebsocketProvider } = await import("y-websocket");
      const originalWebsocketProvider = vi.mocked(WebsocketProvider);
      vi.mocked(WebsocketProvider).mockImplementationOnce(() => {
        throw new Error("Connection failed");
      });

      await expect(yjsProvider.initialize(config)).rejects.toThrow(
        "Connection failed"
      );

      // Restore the original mock
      vi.mocked(WebsocketProvider).mockImplementation(
        originalWebsocketProvider
      );
    });
  });

  describe("getDocument", () => {
    it("should return the Yjs document", () => {
      const doc = yjsProvider.getDocument();
      expect(doc).toBe(mockDoc);
    });
  });

  describe("getProvider", () => {
    it("should return the WebSocket provider after initialization", async () => {
      const config = {
        roomId: "test-room",
        userId: "test-user",
        userName: "Test User",
        userColor: "#3b82f6",
        websocketUrl: "ws://localhost:1234",
        enableOffline: true,
      };

      await yjsProvider.initialize(config);
      const provider = yjsProvider.getProvider();
      expect(provider).toBe(mockWebsocketProvider);
    });

    it("should return null before initialization", () => {
      const provider = yjsProvider.getProvider();
      expect(provider).toBeNull();
    });
  });

  describe("getAwareness", () => {
    it("should return the awareness object after initialization", async () => {
      const config = {
        roomId: "test-room",
        userId: "test-user",
        userName: "Test User",
        userColor: "#3b82f6",
        websocketUrl: "ws://localhost:1234",
        enableOffline: true,
      };

      await yjsProvider.initialize(config);
      const awareness = yjsProvider.getAwareness();
      expect(awareness).toBe(mockWebsocketProvider.awareness);
    });

    it("should return null before initialization", () => {
      const awareness = yjsProvider.getAwareness();
      expect(awareness).toBeNull();
    });
  });

  describe("isProviderConnected", () => {
    it("should return connection status", async () => {
      const config = {
        roomId: "test-room",
        userId: "test-user",
        userName: "Test User",
        userColor: "#3b82f6",
        websocketUrl: "ws://localhost:1234",
        enableOffline: true,
      };

      await yjsProvider.initialize(config);
      const isConnected = yjsProvider.isProviderConnected();
      expect(typeof isConnected).toBe("boolean");
    });
  });

  describe("setCursor", () => {
    it("should set cursor position", async () => {
      const config = {
        roomId: "test-room",
        userId: "test-user",
        userName: "Test User",
        userColor: "#3b82f6",
        websocketUrl: "ws://localhost:1234",
        enableOffline: true,
      };

      await yjsProvider.initialize(config);
      yjsProvider.setCursor(100, 200);

      expect(
        mockWebsocketProvider.awareness.setLocalStateField
      ).toHaveBeenCalledWith("cursor", { x: 100, y: 200 });
    });
  });

  describe("setSelection", () => {
    it("should set selection area", async () => {
      const config = {
        roomId: "test-room",
        userId: "test-user",
        userName: "Test User",
        userColor: "#3b82f6",
        websocketUrl: "ws://localhost:1234",
        enableOffline: true,
      };

      await yjsProvider.initialize(config);
      yjsProvider.setSelection({ x: 100, y: 100 }, { x: 200, y: 200 });

      expect(
        mockWebsocketProvider.awareness.setLocalStateField
      ).toHaveBeenCalledWith("selection", {
        start: { x: 100, y: 100 },
        end: { x: 200, y: 200 },
      });
    });
  });

  describe("clearSelection", () => {
    it("should clear selection", async () => {
      const config = {
        roomId: "test-room",
        userId: "test-user",
        userName: "Test User",
        userColor: "#3b82f6",
        websocketUrl: "ws://localhost:1234",
        enableOffline: true,
      };

      await yjsProvider.initialize(config);
      yjsProvider.clearSelection();

      expect(
        mockWebsocketProvider.awareness.setLocalStateField
      ).toHaveBeenCalledWith("selection", null);
    });
  });

  describe("onPresenceChange", () => {
    it("should register presence change callback", async () => {
      const config = {
        roomId: "test-room",
        userId: "test-user",
        userName: "Test User",
        userColor: "#3b82f6",
        websocketUrl: "ws://localhost:1234",
        enableOffline: true,
      };

      await yjsProvider.initialize(config);
      const callback = vi.fn();
      const unsubscribe = yjsProvider.onPresenceChange(callback);

      expect(typeof unsubscribe).toBe("function");
      expect(mockWebsocketProvider.awareness.on).toHaveBeenCalledWith(
        "change",
        expect.any(Function)
      );
    });
  });

  describe("getCurrentUsers", () => {
    it("should return current users", async () => {
      const config = {
        roomId: "test-room",
        userId: "test-user",
        userName: "Test User",
        userColor: "#3b82f6",
        websocketUrl: "ws://localhost:1234",
        enableOffline: true,
      };

      await yjsProvider.initialize(config);
      const users = yjsProvider.getCurrentUsers();

      expect(Array.isArray(users)).toBe(true);
      expect(mockWebsocketProvider.awareness.getStates).toHaveBeenCalled();
    });
  });

  describe("connect", () => {
    it("should connect to WebSocket", async () => {
      const config = {
        roomId: "test-room",
        userId: "test-user",
        userName: "Test User",
        userColor: "#3b82f6",
        websocketUrl: "ws://localhost:1234",
        enableOffline: true,
      };

      await yjsProvider.initialize(config);
      await yjsProvider.connect();

      expect(mockWebsocketProvider.connect).toHaveBeenCalled();
    });
  });

  describe("disconnect", () => {
    it("should disconnect from WebSocket", async () => {
      const config = {
        roomId: "test-room",
        userId: "test-user",
        userName: "Test User",
        userColor: "#3b82f6",
        websocketUrl: "ws://localhost:1234",
        enableOffline: true,
      };

      await yjsProvider.initialize(config);
      yjsProvider.disconnect();

      expect(mockWebsocketProvider.disconnect).toHaveBeenCalled();
    });
  });

  describe("destroy", () => {
    it("should destroy the provider and document", async () => {
      const config = {
        roomId: "test-room",
        userId: "test-user",
        userName: "Test User",
        userColor: "#3b82f6",
        websocketUrl: "ws://localhost:1234",
        enableOffline: true,
      };

      await yjsProvider.initialize(config);
      yjsProvider.destroy();

      expect(mockWebsocketProvider.disconnect).toHaveBeenCalled();
      expect(mockIndexeddbPersistence.destroy).toHaveBeenCalled();
      expect(mockDoc.destroy).toHaveBeenCalled();
    });
  });

  describe("getConnectionStatus", () => {
    it("should return connection status", async () => {
      const config = {
        roomId: "test-room",
        userId: "test-user",
        userName: "Test User",
        userColor: "#3b82f6",
        websocketUrl: "ws://localhost:1234",
        enableOffline: true,
      };

      await yjsProvider.initialize(config);
      const status = yjsProvider.getConnectionStatus();

      expect(["connecting", "connected", "disconnected", "error"]).toContain(
        status
      );
    });
  });
});
