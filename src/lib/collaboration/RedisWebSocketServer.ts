import { WebSocketServer } from "ws";
import { IncomingMessage } from "http";
import { URL } from "url";
import Redis from "ioredis";

export interface RedisWebSocketServerConfig {
  port: number;
  host?: string;
  enableCors?: boolean;
  maxConnections?: number;
  redisUrl?: string;
  redisOptions?: any;
}

export interface ConnectionInfo {
  id: string;
  roomId: string;
  userId: string;
  userName: string;
  userColor: string;
  lastSeen: number;
  instanceId: string;
}

export interface RoomInfo {
  roomId: string;
  connections: Set<string>;
  instanceId: string;
  lastActivity: number;
}

export class RedisWebSocketServer {
  private static instance: RedisWebSocketServer;
  private server: WebSocketServer | null = null;
  private redis: Redis | null = null;
  private connections: Map<string, ConnectionInfo> = new Map();
  private rooms: Map<string, Set<string>> = new Map();
  private config: RedisWebSocketServerConfig | null = null;
  private instanceId: string;
  private isConnected = false;

  private constructor() {
    this.instanceId = `instance-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  public static getInstance(): RedisWebSocketServer {
    if (!RedisWebSocketServer.instance) {
      RedisWebSocketServer.instance = new RedisWebSocketServer();
    }
    return RedisWebSocketServer.instance;
  }

  public async start(config: RedisWebSocketServerConfig): Promise<void> {
    if (this.server) {
      throw new Error("Server already started");
    }

    this.config = config;

    try {
      // Initialize Redis connection
      await this.initializeRedis();

      // Create WebSocket server
      this.server = new WebSocketServer({
        port: config.port,
        host: config.host || "localhost",
        verifyClient: (info: {
          origin: string;
          secure: boolean;
          req: IncomingMessage;
        }) => {
          if (config.enableCors) {
            return true;
          }
          return true;
        },
      });

      // Set up event handlers
      this.setupEventHandlers();

      // Set up Redis pub/sub
      this.setupRedisPubSub();

      console.log(
        `Redis WebSocket server started on ${config.host || "localhost"}:${config.port}`
      );
      console.log(`Instance ID: ${this.instanceId}`);
    } catch (error) {
      console.error("Failed to start Redis WebSocket server:", error);
      throw error;
    }
  }

  private async initializeRedis(): Promise<void> {
    if (!this.config) return;

    this.redis = new Redis(this.config.redisUrl || "redis://localhost:6379", {
      retryDelayOnFailover: 100,
      enableReadyCheck: false,
      maxRetriesPerRequest: null,
      ...this.config.redisOptions,
    });

    this.redis.on("connect", () => {
      console.log("Redis connected");
      this.isConnected = true;
    });

    this.redis.on("error", error => {
      console.error("Redis error:", error);
      this.isConnected = false;
    });

    this.redis.on("close", () => {
      console.log("Redis connection closed");
      this.isConnected = false;
    });

    // Wait for Redis to be ready
    await this.redis.ping();
  }

  private setupEventHandlers(): void {
    if (!this.server) return;

    this.server.on("connection", (ws, req) => {
      this.handleConnection(ws, req);
    });

    this.server.on("error", error => {
      console.error("WebSocket server error:", error);
    });
  }

  private setupRedisPubSub(): void {
    if (!this.redis) return;

    // Subscribe to room channels
    this.redis.psubscribe("room:*");

    this.redis.on("pmessage", (pattern, channel, message) => {
      this.handleRedisMessage(channel, message);
    });
  }

  private handleConnection(ws: any, req: IncomingMessage): void {
    const url = new URL(req.url || "", `http://${req.headers.host}`);
    const roomId = url.searchParams.get("room") || "default";
    const userId = url.searchParams.get("userId") || this.generateUserId();
    const userName = url.searchParams.get("userName") || "Anonymous";
    const userColor = url.searchParams.get("userColor") || "#3b82f6";

    const connectionId = this.generateConnectionId();

    const connectionInfo: ConnectionInfo = {
      id: connectionId,
      roomId,
      userId,
      userName,
      userColor,
      lastSeen: Date.now(),
      instanceId: this.instanceId,
    };

    this.connections.set(connectionId, connectionInfo);
    this.addToRoom(roomId, connectionId);

    // Set up message handling
    ws.on("message", (data: Buffer) => {
      this.handleMessage(connectionId, data);
    });

    ws.on("close", () => {
      this.handleDisconnection(connectionId);
    });

    ws.on("error", (error: Error) => {
      console.error(`Connection error for ${connectionId}:`, error);
      this.handleDisconnection(connectionId);
    });

    // Send welcome message
    ws.send(
      JSON.stringify({
        type: "welcome",
        connectionId,
        roomId,
        userId,
        instanceId: this.instanceId,
      })
    );

    // Notify other instances about new connection
    this.notifyRoomUpdate(roomId, "user_joined", {
      userId,
      userName,
      userColor,
      instanceId: this.instanceId,
    });

    console.log(
      `Client connected: ${userName} (${userId}) to room ${roomId} on instance ${this.instanceId}`
    );
  }

  private handleMessage(connectionId: string, data: Buffer): void {
    try {
      const message = JSON.parse(data.toString());
      const connection = this.connections.get(connectionId);

      if (!connection) return;

      // Update last seen
      connection.lastSeen = Date.now();

      // Handle different message types
      switch (message.type) {
        case "yjs-update":
          this.broadcastToRoom(connection.roomId, data, connectionId);
          break;
        case "awareness-update":
          this.broadcastToRoom(connection.roomId, data, connectionId);
          break;
        case "ping":
          this.sendToConnection(connectionId, { type: "pong" });
          break;
        default:
          console.log("Unknown message type:", message.type);
      }
    } catch (error) {
      console.error("Error handling message:", error);
    }
  }

  private handleDisconnection(connectionId: string): void {
    const connection = this.connections.get(connectionId);

    if (connection) {
      this.removeFromRoom(connection.roomId, connectionId);
      this.connections.delete(connectionId);

      // Notify other instances about disconnection
      this.notifyRoomUpdate(connection.roomId, "user_left", {
        userId: connection.userId,
        userName: connection.userName,
        instanceId: this.instanceId,
      });

      console.log(
        `Client disconnected: ${connection.userName} (${connection.userId}) from room ${connection.roomId}`
      );
    }
  }

  private handleRedisMessage(channel: string, message: string): void {
    try {
      const data = JSON.parse(message);
      const roomId = channel.replace("room:", "");

      // Don't process messages from our own instance
      if (data.instanceId === this.instanceId) return;

      switch (data.type) {
        case "user_joined":
          console.log(
            `User ${data.userName} joined room ${roomId} on instance ${data.instanceId}`
          );
          break;
        case "user_left":
          console.log(
            `User ${data.userName} left room ${roomId} on instance ${data.instanceId}`
          );
          break;
        case "broadcast":
          this.broadcastToLocalRoom(
            roomId,
            Buffer.from(data.data),
            data.excludeConnectionId
          );
          break;
        default:
          console.log("Unknown Redis message type:", data.type);
      }
    } catch (error) {
      console.error("Error handling Redis message:", error);
    }
  }

  private broadcastToRoom(
    roomId: string,
    data: Buffer,
    excludeConnectionId?: string
  ): void {
    // Broadcast to local connections
    this.broadcastToLocalRoom(roomId, data, excludeConnectionId);

    // Broadcast to other instances via Redis
    this.broadcastToRedis(roomId, data, excludeConnectionId);
  }

  private broadcastToLocalRoom(
    roomId: string,
    data: Buffer,
    excludeConnectionId?: string
  ): void {
    const roomConnections = this.rooms.get(roomId);

    if (!roomConnections) return;

    roomConnections.forEach(connectionId => {
      if (connectionId !== excludeConnectionId) {
        const connection = this.connections.get(connectionId);
        if (connection && connection.ws && connection.ws.readyState === 1) {
          connection.ws.send(data);
        }
      }
    });
  }

  private broadcastToRedis(
    roomId: string,
    data: Buffer,
    excludeConnectionId?: string
  ): void {
    if (!this.redis || !this.isConnected) return;

    this.redis.publish(
      `room:${roomId}`,
      JSON.stringify({
        type: "broadcast",
        data: data.toString("base64"),
        excludeConnectionId,
        instanceId: this.instanceId,
      })
    );
  }

  private notifyRoomUpdate(roomId: string, type: string, data: any): void {
    if (!this.redis || !this.isConnected) return;

    this.redis.publish(
      `room:${roomId}`,
      JSON.stringify({
        type,
        ...data,
        instanceId: this.instanceId,
      })
    );
  }

  private addToRoom(roomId: string, connectionId: string): void {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, new Set());
    }
    this.rooms.get(roomId)!.add(connectionId);

    // Update Redis room info
    this.updateRedisRoomInfo(roomId);
  }

  private removeFromRoom(roomId: string, connectionId: string): void {
    const roomConnections = this.rooms.get(roomId);
    if (roomConnections) {
      roomConnections.delete(connectionId);
      if (roomConnections.size === 0) {
        this.rooms.delete(roomId);
      }
    }

    // Update Redis room info
    this.updateRedisRoomInfo(roomId);
  }

  private async updateRedisRoomInfo(roomId: string): Promise<void> {
    if (!this.redis || !this.isConnected) return;

    const roomConnections = this.rooms.get(roomId);
    const roomInfo: RoomInfo = {
      roomId,
      connections: roomConnections || new Set(),
      instanceId: this.instanceId,
      lastActivity: Date.now(),
    };

    await this.redis.hset(
      `room:${roomId}`,
      this.instanceId,
      JSON.stringify(roomInfo)
    );
  }

  private sendToConnection(connectionId: string, message: any): void {
    const connection = this.connections.get(connectionId);
    if (connection && connection.ws && connection.ws.readyState === 1) {
      connection.ws.send(JSON.stringify(message));
    }
  }

  private generateConnectionId(): string {
    return `conn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateUserId(): string {
    return `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  public async stop(): Promise<void> {
    if (this.server) {
      this.server.close();
      this.server = null;
    }

    if (this.redis) {
      await this.redis.quit();
      this.redis = null;
    }

    this.connections.clear();
    this.rooms.clear();
    this.isConnected = false;

    console.log("Redis WebSocket server stopped");
  }

  public getConnectionCount(): number {
    return this.connections.size;
  }

  public getRoomCount(): number {
    return this.rooms.size;
  }

  public getConnectionsInRoom(roomId: string): ConnectionInfo[] {
    const roomConnections = this.rooms.get(roomId);
    if (!roomConnections) return [];

    return Array.from(roomConnections)
      .map(connectionId => this.connections.get(connectionId))
      .filter(
        (connection): connection is ConnectionInfo => connection !== undefined
      );
  }

  public getAllConnections(): ConnectionInfo[] {
    return Array.from(this.connections.values());
  }

  public isRedisConnected(): boolean {
    return this.isConnected;
  }

  public getInstanceId(): string {
    return this.instanceId;
  }
}
