#!/usr/bin/env node

const { WebSocketServer } = require("ws");
const http = require("http");
const { URL } = require("url");
const Redis = require("ioredis");

const PORT = process.env.PORT || 1234;
const HOST = process.env.HOST || "localhost";
const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

// Performance monitoring
class PerformanceMonitor {
  constructor() {
    this.metrics = {
      syncLatency: 0,
      messageCount: 0,
      connectionCount: 0,
      roomCount: 0,
      memoryUsage: 0,
      errorCount: 0,
      lastUpdate: Date.now(),
    };
    this.history = [];
    this.updateInterval = null;
  }

  start() {
    this.updateInterval = setInterval(() => {
      this.updateMetrics();
    }, 1000);
  }

  stop() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
  }

  updateMetrics() {
    if (typeof process !== "undefined" && process.memoryUsage) {
      const memUsage = process.memoryUsage();
      this.metrics.memoryUsage = memUsage.heapUsed / 1024 / 1024; // MB
    }
    this.metrics.lastUpdate = Date.now();
    this.history.push({ ...this.metrics });

    if (this.history.length > 100) {
      this.history = this.history.slice(-100);
    }
  }

  recordSyncLatency(latency) {
    this.metrics.syncLatency = latency;
  }

  recordMessage() {
    this.metrics.messageCount++;
  }

  recordConnection(connected) {
    if (connected) {
      this.metrics.connectionCount++;
    } else {
      this.metrics.connectionCount = Math.max(
        0,
        this.metrics.connectionCount - 1
      );
    }
  }

  recordRoom(added) {
    if (added) {
      this.metrics.roomCount++;
    } else {
      this.metrics.roomCount = Math.max(0, this.metrics.roomCount - 1);
    }
  }

  recordError() {
    this.metrics.errorCount++;
  }

  getMetrics() {
    return { ...this.metrics };
  }
}

// Create HTTP server
const server = http.createServer();

// Create WebSocket server
const wss = new WebSocketServer({
  server,
  port: PORT,
  host: HOST,
  verifyClient: info => {
    return true;
  },
});

// Initialize Redis
const redis = new Redis(REDIS_URL, {
  retryDelayOnFailover: 100,
  enableReadyCheck: false,
  maxRetriesPerRequest: null,
});

// Performance monitor
const performanceMonitor = new PerformanceMonitor();
performanceMonitor.start();

// Store connections by room
const rooms = new Map();
const connections = new Map();
const instanceId = `instance-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Redis pub/sub setup
redis.psubscribe("room:*");

redis.on("pmessage", (pattern, channel, message) => {
  try {
    const data = JSON.parse(message);
    const roomId = channel.replace("room:", "");

    // Don't process messages from our own instance
    if (data.instanceId === instanceId) return;

    switch (data.type) {
      case "broadcast":
        broadcastToLocalRoom(
          roomId,
          Buffer.from(data.data, "base64"),
          data.excludeConnectionId
        );
        break;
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
    }
  } catch (error) {
    console.error("Error handling Redis message:", error);
    performanceMonitor.recordError();
  }
});

wss.on("connection", (ws, req) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const roomId = url.searchParams.get("room") || "default";
  const userId = url.searchParams.get("userId") || `user-${Date.now()}`;
  const userName = url.searchParams.get("userName") || "Anonymous";
  const userColor = url.searchParams.get("userColor") || "#3b82f6";

  const connectionId = `conn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const connectionInfo = {
    id: connectionId,
    roomId,
    userId,
    userName,
    userColor,
    ws,
    lastSeen: Date.now(),
    instanceId,
  };

  // Store connection
  connections.set(connectionId, connectionInfo);
  addToRoom(roomId, connectionId);
  performanceMonitor.recordConnection(true);

  console.log(
    `Client connected: ${userName} (${userId}) to room ${roomId} on instance ${instanceId}`
  );

  // Send welcome message
  ws.send(
    JSON.stringify({
      type: "welcome",
      connectionId,
      roomId,
      userId,
      instanceId,
    })
  );

  // Notify other instances
  notifyRoomUpdate(roomId, "user_joined", {
    userId,
    userName,
    userColor,
    instanceId,
  });

  // Handle messages
  ws.on("message", data => {
    try {
      const message = JSON.parse(data.toString());
      connectionInfo.lastSeen = Date.now();

      // Record performance
      performanceMonitor.recordMessage();

      // Handle different message types
      switch (message.type) {
        case "yjs-update":
          broadcastToRoom(roomId, data, connectionId);
          break;
        case "awareness-update":
          broadcastToRoom(roomId, data, connectionId);
          break;
        case "ping":
          ws.send(JSON.stringify({ type: "pong" }));
          break;
        default:
          console.log("Unknown message type:", message.type);
      }
    } catch (error) {
      console.error("Error handling message:", error);
      performanceMonitor.recordError();
    }
  });

  // Handle disconnection
  ws.on("close", () => {
    console.log(
      `Client disconnected: ${userName} (${userId}) from room ${roomId}`
    );

    removeFromRoom(roomId, connectionId);
    connections.delete(connectionId);
    performanceMonitor.recordConnection(false);

    // Notify other instances
    notifyRoomUpdate(roomId, "user_left", {
      userId,
      userName,
      instanceId,
    });
  });

  // Handle errors
  ws.on("error", error => {
    console.error(`Connection error for ${connectionId}:`, error);
    performanceMonitor.recordError();
  });
});

// Broadcast message to all connections in a room
function broadcastToRoom(roomId, data, excludeConnectionId) {
  // Broadcast to local connections
  broadcastToLocalRoom(roomId, data, excludeConnectionId);

  // Broadcast to other instances via Redis
  broadcastToRedis(roomId, data, excludeConnectionId);
}

function broadcastToLocalRoom(roomId, data, excludeConnectionId) {
  const roomConnections = rooms.get(roomId);

  if (!roomConnections) return;

  roomConnections.forEach(connectionId => {
    if (connectionId !== excludeConnectionId) {
      const connection = connections.get(connectionId);
      if (connection && connection.ws.readyState === 1) {
        connection.ws.send(data);
      }
    }
  });
}

function broadcastToRedis(roomId, data, excludeConnectionId) {
  redis.publish(
    `room:${roomId}`,
    JSON.stringify({
      type: "broadcast",
      data: data.toString("base64"),
      excludeConnectionId,
      instanceId,
    })
  );
}

function notifyRoomUpdate(roomId, type, data) {
  redis.publish(
    `room:${roomId}`,
    JSON.stringify({
      type,
      ...data,
      instanceId,
    })
  );
}

function addToRoom(roomId, connectionId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Set());
    performanceMonitor.recordRoom(true);
  }
  rooms.get(roomId).add(connectionId);
}

function removeFromRoom(roomId, connectionId) {
  const roomConnections = rooms.get(roomId);
  if (roomConnections) {
    roomConnections.delete(connectionId);
    if (roomConnections.size === 0) {
      rooms.delete(roomId);
      performanceMonitor.recordRoom(false);
    }
  }
}

// Start server
server.listen(PORT, HOST, () => {
  console.log(
    `Enhanced Collaboration WebSocket server running on ${HOST}:${PORT}`
  );
  console.log(`WebSocket URL: ws://${HOST}:${PORT}`);
  console.log(`Instance ID: ${instanceId}`);
  console.log(`Redis URL: ${REDIS_URL}`);
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\nShutting down enhanced collaboration server...");

  // Stop performance monitor
  performanceMonitor.stop();

  // Close all connections
  connections.forEach(connection => {
    if (connection.ws.readyState === 1) {
      connection.ws.close();
    }
  });

  // Close Redis connection
  redis.quit();

  // Close server
  server.close(() => {
    console.log("Enhanced collaboration server stopped");
    process.exit(0);
  });
});

// Health check endpoint with performance metrics
server.on("request", (req, res) => {
  if (req.url === "/health") {
    const metrics = performanceMonitor.getMetrics();
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        status: "healthy",
        instanceId,
        connections: connections.size,
        rooms: rooms.size,
        uptime: process.uptime(),
        performance: metrics,
      })
    );
  } else if (req.url === "/metrics") {
    const metrics = performanceMonitor.getMetrics();
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(metrics, null, 2));
  } else {
    res.writeHead(404);
    res.end("Not found");
  }
});
