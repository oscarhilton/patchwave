import { WebSocketServer } from "ws";
import { IncomingMessage } from "http";
import { URL } from "url";

export interface WebSocketServerConfig {
  port: number;
  host?: string;
  enableCors?: boolean;
  maxConnections?: number;
}

export interface ConnectionInfo {
  id: string;
  roomId: string;
  userId: string;
  userName: string;
  userColor: string;
  lastSeen: number;
}

export class CollaborationWebSocketServer {
  private static instance: CollaborationWebSocketServer;
  private server: WebSocketServer | null = null;
  private connections: Map<string, ConnectionInfo> = new Map();
  private rooms: Map<string, Set<string>> = new Map();
  private config: WebSocketServerConfig | null = null;

  private constructor() {}

  public static getInstance(): CollaborationWebSocketServer {
    if (!CollaborationWebSocketServer.instance) {
      CollaborationWebSocketServer.instance =
        new CollaborationWebSocketServer();
    }
    return CollaborationWebSocketServer.instance;
  }

  public async start(config: WebSocketServerConfig): Promise<void> {
    if (this.server) {
      throw new Error("Server already started");
    }

    this.config = config;

    this.server = new WebSocketServer({
      port: config.port,
      host: config.host || "localhost",
      verifyClient: (info: {
        origin: string;
        secure: boolean;
        req: IncomingMessage;
      }) => {
        // Basic CORS verification
        if (config.enableCors) {
          return true; // Allow all origins in development
        }
        return true;
      },
    });

    this.server.on("connection", (ws, req) => {
      this.handleConnection(ws, req);
    });

    this.server.on("error", error => {
      console.error("WebSocket server error:", error);
    });

    console.log(
      `Collaboration WebSocket server started on ${config.host || "localhost"}:${config.port}`
    );
  }

  public async stop(): Promise<void> {
    if (this.server) {
      this.server.close();
      this.server = null;
      this.connections.clear();
      this.rooms.clear();
      console.log("Collaboration WebSocket server stopped");
    }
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
    this.sendToConnection(ws, {
      type: "welcome",
      connectionId,
      roomId,
      userId,
    });

    console.log(`Client connected: ${userName} (${userId}) to room ${roomId}`);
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

      console.log(
        `Client disconnected: ${connection.userName} (${connection.userId}) from room ${connection.roomId}`
      );
    }
  }

  private broadcastToRoom(
    roomId: string,
    data: Buffer,
    excludeConnectionId?: string
  ): void {
    const roomConnections = this.rooms.get(roomId);

    if (!roomConnections) return;

    roomConnections.forEach(connectionId => {
      if (connectionId !== excludeConnectionId) {
        const connection = this.connections.get(connectionId);
        if (connection) {
          // In a real implementation, you'd send the data to the WebSocket
          // For now, we'll just log it
          console.log(
            `Broadcasting to ${connection.userName} in room ${roomId}`
          );
        }
      }
    });
  }

  private sendToConnection(connectionId: string, message: any): void {
    const connection = this.connections.get(connectionId);
    if (connection) {
      // In a real implementation, you'd send the message to the WebSocket
      console.log(`Sending message to ${connection.userName}:`, message);
    }
  }

  private addToRoom(roomId: string, connectionId: string): void {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, new Set());
    }
    this.rooms.get(roomId)!.add(connectionId);
  }

  private removeFromRoom(roomId: string, connectionId: string): void {
    const roomConnections = this.rooms.get(roomId);
    if (roomConnections) {
      roomConnections.delete(connectionId);
      if (roomConnections.size === 0) {
        this.rooms.delete(roomId);
      }
    }
  }

  private generateConnectionId(): string {
    return `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateUserId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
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
}
