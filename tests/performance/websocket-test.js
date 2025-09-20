// WebSocket Performance Testing
import {
  BASE_URL,
  API_BASE,
  makeAuthenticatedRequest,
  defaultHeaders,
} from "./k6-config.js";
import { check, sleep } from "k6";
import http from "k6/http";

export let options = {
  vus: 25, // 25 virtual users
  duration: "15m", // 15 minutes
  thresholds: {
    http_req_duration: ["p(95)<500"],
    http_req_failed: ["rate<0.1"],
  },
};

// WebSocket test scenarios
const wsTestScenarios = [
  { type: "connection_test", weight: 0.3 },
  { type: "message_exchange", weight: 0.25 },
  { type: "broadcast_test", weight: 0.2 },
  { type: "reconnection_test", weight: 0.15 },
  { type: "load_test", weight: 0.1 },
];

let authTokens = [];
let wsSessions = [];

export function setup() {
  console.log("Setting up WebSocket performance test...");

  // Create test users
  for (let i = 0; i < 10; i++) {
    const userData = {
      email: `ws_test_${i}@example.com`,
      password: "password123",
    };

    const loginResponse = http.post(
      `${API_BASE}/auth/login`,
      JSON.stringify(userData),
      {
        headers: defaultHeaders,
      }
    );

    if (loginResponse.status === 200) {
      const token = JSON.parse(loginResponse.body).token;
      authTokens.push(token);
    }
  }

  console.log(`Setup ${authTokens.length} users for WebSocket testing`);
  return { tokens: authTokens };
}

export default function (data) {
  const token = data.tokens[Math.floor(Math.random() * data.tokens.length)];

  // Test WebSocket operations
  testWebSocketOperations(token);
  testConnectionPerformance(token);
  testMessagePerformance(token);
  testCollaborationPerformance(token);

  sleep(Math.random() * 1 + 0.5); // Sleep between 0.5-1.5 seconds
}

function testWebSocketOperations(token) {
  // Select test scenario based on weight
  const random = Math.random();
  let cumulativeWeight = 0;
  let selectedScenario = wsTestScenarios[0];

  for (const scenario of wsTestScenarios) {
    cumulativeWeight += scenario.weight;
    if (random <= cumulativeWeight) {
      selectedScenario = scenario;
      break;
    }
  }

  switch (selectedScenario.type) {
    case "connection_test":
      testWebSocketConnection(token);
      break;
    case "message_exchange":
      testMessageExchange(token);
      break;
    case "broadcast_test":
      testBroadcastPerformance(token);
      break;
    case "reconnection_test":
      testReconnectionPerformance(token);
      break;
    case "load_test":
      testWebSocketLoad(token);
      break;
  }
}

function testWebSocketConnection(token) {
  // Test WebSocket connection establishment
  const connectionData = {
    type: "connection_test",
    timestamp: Date.now(),
    userId: `ws_user_${Date.now()}`,
    sessionId: `ws_session_${Date.now()}`,
  };

  const response = makeAuthenticatedRequest(
    `${API_BASE}/collaboration/ws-handshake`,
    connectionData,
    token
  );

  check(response, {
    "WebSocket handshake succeeds": r => r.status === 200,
    "WebSocket handshake response time < 200ms": r => r.timings.duration < 200,
    "WebSocket handshake returns session info": r => {
      try {
        const data = JSON.parse(r.body);
        return data.sessionId && data.wsUrl;
      } catch {
        return false;
      }
    },
  });

  // Store session info for later tests
  if (response.status === 200) {
    const sessionData = JSON.parse(response.body);
    wsSessions.push({
      sessionId: sessionData.sessionId,
      wsUrl: sessionData.wsUrl,
      token: token,
      connected: false,
    });
  }
}

function testMessageExchange(token) {
  // Test WebSocket message exchange performance
  const messageData = {
    type: "message_exchange_test",
    sessionId: `test_session_${Date.now()}`,
    messages: Array.from({ length: 10 }, (_, i) => ({
      id: `msg_${i}`,
      type: "audio_data",
      data: {
        frequency: 440 + i * 10,
        amplitude: Math.random(),
        timestamp: Date.now(),
      },
      timestamp: Date.now(),
    })),
  };

  const response = makeAuthenticatedRequest(
    `${API_BASE}/collaboration/ws-message-test`,
    messageData,
    token
  );

  check(response, {
    "WebSocket message exchange succeeds": r => r.status === 200,
    "WebSocket message exchange response time < 500ms": r =>
      r.timings.duration < 500,
  });
}

function testBroadcastPerformance(token) {
  // Test WebSocket broadcast performance
  const broadcastData = {
    type: "broadcast_test",
    sessionId: `broadcast_session_${Date.now()}`,
    message: {
      type: "system_broadcast",
      content: "This is a broadcast message for performance testing",
      timestamp: Date.now(),
    },
    targetUsers: Array.from({ length: 50 }, (_, i) => `user_${i}`),
  };

  const response = makeAuthenticatedRequest(
    `${API_BASE}/collaboration/ws-broadcast-test`,
    broadcastData,
    token
  );

  check(response, {
    "WebSocket broadcast succeeds": r => r.status === 200,
    "WebSocket broadcast response time < 800ms": r => r.timings.duration < 800,
  });
}

function testReconnectionPerformance(token) {
  // Test WebSocket reconnection performance
  if (Math.random() < 0.2) {
    // 20% chance
    const reconnectionData = {
      type: "reconnection_test",
      sessionId: `reconnect_session_${Date.now()}`,
      userId: `reconnect_user_${Date.now()}`,
      reconnectAttempts: 3,
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/collaboration/ws-reconnect-test`,
      reconnectionData,
      token
    );

    check(response, {
      "WebSocket reconnection succeeds": r => r.status === 200,
      "WebSocket reconnection response time < 1000ms": r =>
        r.timings.duration < 1000,
    });
  }
}

function testWebSocketLoad(token) {
  // Test WebSocket under load
  if (Math.random() < 0.1) {
    // 10% chance
    const loadData = {
      type: "load_test",
      sessionId: `load_session_${Date.now()}`,
      concurrentConnections: 100,
      messagesPerSecond: 50,
      testDuration: 30000, // 30 seconds
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/collaboration/ws-load-test`,
      loadData,
      token
    );

    check(response, {
      "WebSocket load test succeeds": r => r.status === 200,
      "WebSocket load test response time < 2000ms": r =>
        r.timings.duration < 2000,
    });
  }
}

function testConnectionPerformance(token) {
  // Test connection establishment performance
  if (Math.random() < 0.3) {
    // 30% chance
    const connectionTests = [
      {
        endpoint: "/collaboration/ws-ping",
        payload: { type: "ping", timestamp: Date.now() },
        description: "WebSocket ping",
      },
      {
        endpoint: "/collaboration/ws-status",
        payload: { sessionId: `status_session_${Date.now()}` },
        description: "WebSocket status check",
      },
      {
        endpoint: "/collaboration/ws-heartbeat",
        payload: {
          sessionId: `heartbeat_session_${Date.now()}`,
          timestamp: Date.now(),
        },
        description: "WebSocket heartbeat",
      },
    ];

    const test =
      connectionTests[Math.floor(Math.random() * connectionTests.length)];
    const response = makeAuthenticatedRequest(
      `${API_BASE}${test.endpoint}`,
      test.payload,
      token
    );

    check(response, {
      [`WebSocket connection test - ${test.description}`]: r =>
        r.status === 200,
      [`WebSocket connection response time < 100ms - ${test.description}`]: r =>
        r.timings.duration < 100,
    });
  }
}

function testMessagePerformance(token) {
  // Test message sending performance
  if (Math.random() < 0.2) {
    // 20% chance
    const messageTypes = [
      {
        type: "audio_data",
        data: {
          frequency: 440,
          amplitude: Math.random(),
          waveform: "sine",
          timestamp: Date.now(),
        },
      },
      {
        type: "visual_data",
        data: {
          x: Math.random() * 1920,
          y: Math.random() * 1080,
          color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
          timestamp: Date.now(),
        },
      },
      {
        type: "collaboration_event",
        data: {
          action: "user_joined",
          userId: `user_${Date.now()}`,
          timestamp: Date.now(),
        },
      },
    ];

    const messageType =
      messageTypes[Math.floor(Math.random() * messageTypes.length)];
    const messageData = {
      sessionId: `message_session_${Date.now()}`,
      message: messageType,
      timestamp: Date.now(),
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/collaboration/ws-send-message`,
      messageData,
      token
    );

    check(response, {
      [`WebSocket message send - ${messageType.type}`]: r => r.status === 200,
      [`WebSocket message send response time < 200ms - ${messageType.type}`]:
        r => r.timings.duration < 200,
    });
  }
}

function testCollaborationPerformance(token) {
  // Test collaboration-specific WebSocket performance
  if (Math.random() < 0.15) {
    // 15% chance
    const collaborationTests = [
      {
        endpoint: "/collaboration/ws-sync",
        payload: {
          sessionId: `sync_session_${Date.now()}`,
          data: {
            audioState: {
              playing: true,
              position: Math.random() * 100,
              tempo: 120,
            },
            visualState: {
              zoom: Math.random() * 2,
              panX: Math.random() * 100,
              panY: Math.random() * 100,
            },
          },
          timestamp: Date.now(),
        },
        description: "collaboration sync",
      },
      {
        endpoint: "/collaboration/ws-cursor",
        payload: {
          sessionId: `cursor_session_${Date.now()}`,
          userId: `user_${Date.now()}`,
          cursor: {
            x: Math.random() * 1920,
            y: Math.random() * 1080,
            timestamp: Date.now(),
          },
        },
        description: "cursor synchronization",
      },
      {
        endpoint: "/collaboration/ws-presence",
        payload: {
          sessionId: `presence_session_${Date.now()}`,
          userId: `user_${Date.now()}`,
          status: "active",
          timestamp: Date.now(),
        },
        description: "user presence",
      },
    ];

    const test =
      collaborationTests[Math.floor(Math.random() * collaborationTests.length)];
    const response = makeAuthenticatedRequest(
      `${API_BASE}${test.endpoint}`,
      test.payload,
      token
    );

    check(response, {
      [`WebSocket collaboration test - ${test.description}`]: r =>
        r.status === 200,
      [`WebSocket collaboration response time < 300ms - ${test.description}`]:
        r => r.timings.duration < 300,
    });
  }
}

// Additional WebSocket testing functions
export function testWebSocketLatency(token) {
  // Test WebSocket message latency
  if (Math.random() < 0.05) {
    // 5% chance
    const latencyTestData = {
      type: "latency_test",
      sessionId: `latency_session_${Date.now()}`,
      testMessages: Array.from({ length: 20 }, (_, i) => ({
        id: `latency_msg_${i}`,
        timestamp: Date.now(),
        data: `Latency test message ${i}`,
      })),
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/collaboration/ws-latency-test`,
      latencyTestData,
      token
    );

    check(response, {
      "WebSocket latency test succeeds": r => r.status === 200,
      "WebSocket latency test response time < 1000ms": r =>
        r.timings.duration < 1000,
    });
  }
}

export function testWebSocketBandwidth(token) {
  // Test WebSocket bandwidth usage
  if (Math.random() < 0.03) {
    // 3% chance
    const bandwidthTestData = {
      type: "bandwidth_test",
      sessionId: `bandwidth_session_${Date.now()}`,
      dataSize: 1024 * 100, // 100KB
      iterations: 10,
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/collaboration/ws-bandwidth-test`,
      bandwidthTestData,
      token
    );

    check(response, {
      "WebSocket bandwidth test succeeds": r => r.status === 200,
      "WebSocket bandwidth test response time < 5000ms": r =>
        r.timings.duration < 5000,
    });
  }
}

export function teardown(data) {
  console.log("WebSocket performance test completed");
  console.log(`WebSocket tested with ${data.tokens.length} users`);
  console.log(`WebSocket sessions created: ${wsSessions.length}`);
}
