#!/usr/bin/env node

const { WebSocketServer } = require("ws");
const http = require("http");
const { URL } = require("url");

const PORT = process.env.PORT || 1234;
const HOST = process.env.HOST || "localhost";

// Create HTTP server
const server = http.createServer();

// Create WebSocket server
const wss = new WebSocketServer({
  server,
  port: PORT,
  host: HOST,
  verifyClient: info => {
    // Allow all connections in development
    return true;
  },
});

// Store connections by room
const rooms = new Map();
const connections = new Map();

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
  };

  // Store connection
  connections.set(connectionId, connectionInfo);

  // Add to room
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Set());
  }
  rooms.get(roomId).add(connectionId);

  console.log(`Client connected: ${userName} (${userId}) to room ${roomId}`);

  // Send welcome message
  ws.send(
    JSON.stringify({
      type: "welcome",
      connectionId,
      roomId,
      userId,
    })
  );

  // Handle messages
  ws.on("message", data => {
    try {
      const message = JSON.parse(data.toString());

      // Update last seen
      connectionInfo.lastSeen = Date.now();

      // Handle different message types
      switch (message.type) {
        case "yjs-update":
          // Broadcast to other users in the same room
          broadcastToRoom(roomId, data, connectionId);
          break;
        case "awareness-update":
          // Broadcast awareness updates
          broadcastToRoom(roomId, data, connectionId);
          break;
        case "ping":
          // Respond to ping
          ws.send(JSON.stringify({ type: "pong" }));
          break;
        default:
          console.log("Unknown message type:", message.type);
      }
    } catch (error) {
      console.error("Error handling message:", error);
    }
  });

  // Handle disconnection
  ws.on("close", () => {
    console.log(
      `Client disconnected: ${userName} (${userId}) from room ${roomId}`
    );

    // Remove from room
    const roomConnections = rooms.get(roomId);
    if (roomConnections) {
      roomConnections.delete(connectionId);
      if (roomConnections.size === 0) {
        rooms.delete(roomId);
      }
    }

    // Remove connection
    connections.delete(connectionId);
  });

  // Handle errors
  ws.on("error", error => {
    console.error(`Connection error for ${connectionId}:`, error);
  });
});

// Broadcast message to all connections in a room
function broadcastToRoom(roomId, data, excludeConnectionId) {
  const roomConnections = rooms.get(roomId);

  if (!roomConnections) return;

  roomConnections.forEach(connectionId => {
    if (connectionId !== excludeConnectionId) {
      const connection = connections.get(connectionId);
      if (connection && connection.ws.readyState === 1) {
        // WebSocket.OPEN
        connection.ws.send(data);
      }
    }
  });
}

// Start server
server.listen(PORT, HOST, () => {
  console.log(`Collaboration WebSocket server running on ${HOST}:${PORT}`);
  console.log(`WebSocket URL: ws://${HOST}:${PORT}`);
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\nShutting down collaboration server...");

  // Close all connections
  connections.forEach(connection => {
    if (connection.ws.readyState === 1) {
      connection.ws.close();
    }
  });

  // Close server
  server.close(() => {
    console.log("Collaboration server stopped");
    process.exit(0);
  });
});

// Health check endpoint
server.on("request", (req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        status: "healthy",
        connections: connections.size,
        rooms: rooms.size,
        uptime: process.uptime(),
      })
    );
  } else {
    res.writeHead(404);
    res.end("Not found");
  }
});
