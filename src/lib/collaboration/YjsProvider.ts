import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import { IndexeddbPersistence } from "y-indexeddb";

// Throttle WebSocket connection error logging
let lastConnectionErrorLog = 0;
const CONNECTION_ERROR_THROTTLE_MS = 5000; // 5 seconds

export interface CollaborationConfig {
  roomId: string;
  userId: string;
  userName: string;
  userColor: string;
  websocketUrl: string;
  enableOffline: boolean;
}

export interface UserPresence {
  userId: string;
  userName: string;
  userColor: string;
  cursor?: {
    x: number;
    y: number;
  };
  selection?: {
    start: { x: number; y: number };
    end: { x: number; y: number };
  };
  lastSeen: number;
}

export class YjsProvider {
  private static instance: YjsProvider;
  private doc: Y.Doc;
  private provider: WebsocketProvider | null = null;
  private persistence: IndexeddbPersistence | null = null;
  private config: CollaborationConfig | null = null;
  private isConnected = false;
  private awareness: any = null;
  private presenceCallbacks: ((users: UserPresence[]) => void)[] = [];

  private constructor() {
    this.doc = new Y.Doc();
  }

  public static getInstance(): YjsProvider {
    if (!YjsProvider.instance) {
      YjsProvider.instance = new YjsProvider();
    }
    return YjsProvider.instance;
  }

  public async initialize(config: CollaborationConfig): Promise<void> {
    this.config = config;

    try {
      // Set up offline persistence
      if (config.enableOffline) {
        this.persistence = new IndexeddbPersistence(
          `patchwave-${config.roomId}`,
          this.doc
        );
        await this.persistence.whenSynced;
      }

      // Set up WebSocket provider
      this.provider = new WebsocketProvider(
        config.websocketUrl,
        config.roomId,
        this.doc,
        {
          connect: true,
        }
      );

      // Set up awareness
      this.awareness = this.provider.awareness;

      // Verify awareness is available
      if (!this.awareness) {
        console.warn(
          "Provider awareness is not available immediately after initialization"
        );
      }

      // Set up connection event handlers
      this.setupConnectionHandlers();

      // Set up awareness event handlers with a small delay to ensure provider is ready
      setTimeout(() => {
        this.setupAwarenessHandlers();
      }, 100);

      // Set user information in awareness
      if (
        this.awareness &&
        typeof this.awareness.setLocalStateField === "function"
      ) {
        this.awareness.setLocalStateField("user", {
          name: config.userName,
          color: config.userColor,
        });
      }

      // Retry awareness setup if not successful initially
      setTimeout(() => {
        if (!this.awareness || typeof this.awareness.on !== "function") {
          console.log("Retrying awareness setup...");
          this.awareness = this.provider.awareness;
          this.setupAwarenessHandlers();
        }
      }, 1000);

      console.log("YjsProvider initialized successfully");
    } catch (error) {
      console.error("Failed to initialize YjsProvider:", error);
      throw error;
    }
  }

  private setupConnectionHandlers(): void {
    if (!this.provider) return;

    this.provider.on("status", (event: any) => {
      const wasConnected = this.isConnected;
      this.isConnected = event.status === "connected";

      // Only log status changes, not every status update
      if (wasConnected !== this.isConnected) {
        console.log("Connection status:", event.status);
      }
    });

    this.provider.on("connection-error", (error: any) => {
      // Only log connection errors in development mode and throttle the logging
      if (process.env.NODE_ENV === "development") {
        const now = Date.now();
        if (now - lastConnectionErrorLog > CONNECTION_ERROR_THROTTLE_MS) {
          console.warn(
            "WebSocket connection error (server may not be running):",
            error
          );
          lastConnectionErrorLog = now;
        }
      }
    });

    this.provider.on("connection-close", (event: any) => {
      console.log("Connection closed:", event);
      this.isConnected = false;
    });

    this.provider.on("connection-open", () => {
      console.log("Connection opened");
      this.isConnected = true;
    });
  }

  private setupAwarenessHandlers(): void {
    if (!this.awareness) {
      console.warn(
        "Awareness not available, skipping awareness handlers setup"
      );
      return;
    }

    // Check if awareness has the 'on' method
    if (typeof this.awareness.on !== "function") {
      console.warn(
        "Awareness object does not have 'on' method, skipping awareness handlers setup"
      );
      return;
    }

    this.awareness.on("change", () => {
      this.notifyPresenceCallbacks();
    });
  }

  private notifyPresenceCallbacks(): void {
    if (!this.awareness) return;

    const users: UserPresence[] = [];
    this.awareness.getStates().forEach((state: any, userId: string) => {
      if (userId !== this.awareness.clientID) {
        users.push({
          userId,
          userName: state.user?.name || "Anonymous",
          userColor: state.user?.color || "#3b82f6",
          cursor: state.cursor,
          selection: state.selection,
          lastSeen: Date.now(),
        });
      }
    });

    this.presenceCallbacks.forEach(callback => callback(users));
  }

  public getDocument(): Y.Doc {
    return this.doc;
  }

  public getProvider(): WebsocketProvider | null {
    return this.provider;
  }

  public getAwareness(): any {
    return this.awareness;
  }

  public isProviderConnected(): boolean {
    return this.isConnected;
  }

  public getRoomId(): string | null {
    return this.config?.roomId || null;
  }

  public getUserId(): string | null {
    return this.config?.userId || null;
  }

  public getUserName(): string | null {
    return this.config?.userName || null;
  }

  public getUserColor(): string | null {
    return this.config?.userColor || null;
  }

  public setCursor(x: number, y: number): void {
    if (!this.awareness) {
      console.warn("Awareness not available, cannot set cursor");
      return;
    }

    if (typeof this.awareness.setLocalStateField !== "function") {
      console.warn("Awareness does not have setLocalStateField method");
      return;
    }

    this.awareness.setLocalStateField("cursor", { x, y });
  }

  public setSelection(
    start: { x: number; y: number },
    end: { x: number; y: number }
  ): void {
    if (!this.awareness) {
      console.warn("Awareness not available, cannot set selection");
      return;
    }

    if (typeof this.awareness.setLocalStateField !== "function") {
      console.warn("Awareness does not have setLocalStateField method");
      return;
    }

    this.awareness.setLocalStateField("selection", { start, end });
  }

  public clearSelection(): void {
    if (!this.awareness) {
      console.warn("Awareness not available, cannot clear selection");
      return;
    }

    if (typeof this.awareness.setLocalStateField !== "function") {
      console.warn("Awareness does not have setLocalStateField method");
      return;
    }

    this.awareness.setLocalStateField("selection", null);
  }

  public onPresenceChange(
    callback: (users: UserPresence[]) => void
  ): () => void {
    this.presenceCallbacks.push(callback);

    // Return unsubscribe function
    return () => {
      const index = this.presenceCallbacks.indexOf(callback);
      if (index > -1) {
        this.presenceCallbacks.splice(index, 1);
      }
    };
  }

  public getCurrentUsers(): UserPresence[] {
    if (!this.awareness) return [];

    const users: UserPresence[] = [];
    this.awareness.getStates().forEach((state: any, userId: string) => {
      if (userId !== this.awareness.clientID) {
        users.push({
          userId,
          userName: state.user?.name || "Anonymous",
          userColor: state.user?.color || "#3b82f6",
          cursor: state.cursor,
          selection: state.selection,
          lastSeen: Date.now(),
        });
      }
    });

    return users;
  }

  public async connect(): Promise<void> {
    if (this.provider) {
      this.provider.connect();
    }
  }

  public disconnect(): void {
    if (this.provider) {
      this.provider.disconnect();
    }
  }

  public destroy(): void {
    this.disconnect();

    if (this.persistence) {
      this.persistence.destroy();
    }

    this.doc.destroy();
    this.presenceCallbacks = [];
    this.isConnected = false;
  }

  public async waitForConnection(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.provider) {
        reject(new Error("Provider not initialized"));
        return;
      }

      if (this.isConnected) {
        resolve();
        return;
      }

      const timeout = setTimeout(() => {
        reject(new Error("Connection timeout"));
      }, 10000);

      this.provider.on("connection-open", () => {
        clearTimeout(timeout);
        resolve();
      });

      this.provider.on("connection-error", (error: any) => {
        clearTimeout(timeout);
        reject(error);
      });
    });
  }

  public getConnectionStatus():
    | "connecting"
    | "connected"
    | "disconnected"
    | "error" {
    if (!this.provider) return "disconnected";

    if (this.isConnected) return "connected";

    // Check if there's an active connection attempt
    if (
      this.provider.ws &&
      this.provider.ws.readyState === WebSocket.CONNECTING
    ) {
      return "connecting";
    }

    return "disconnected";
  }
}
