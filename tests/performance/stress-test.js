// Stress Testing - High Traffic Scenarios
import {
  BASE_URL,
  API_BASE,
  makeAuthenticatedRequest,
  defaultHeaders,
  scenarios,
} from "./k6-config.js";
import { check, sleep } from "k6";
import http from "k6/http";

export let options = {
  scenarios: {
    stress_test: scenarios.stressTest,
  },
  thresholds: {
    http_req_duration: ["p(95)<1000"], // More lenient for stress testing
    http_req_failed: ["rate<0.2"], // Allow up to 20% failure rate
  },
};

// Stress test data
const stressUsers = Array.from({ length: 100 }, (_, i) => ({
  email: `stress_test_${i}@example.com`,
  password: "password123",
}));

let authTokens = [];

export function setup() {
  console.log("Setting up stress test...");

  // Pre-authenticate a subset of users
  stressUsers.slice(0, 50).forEach(user => {
    const loginResponse = http.post(
      `${API_BASE}/auth/login`,
      JSON.stringify({
        email: user.email,
        password: user.password,
      }),
      {
        headers: defaultHeaders,
      }
    );

    if (loginResponse.status === 200) {
      const token = JSON.parse(loginResponse.body).token;
      authTokens.push(token);
    }
  });

  console.log(`Authenticated ${authTokens.length} users for stress testing`);
  return { tokens: authTokens };
}

export default function (data) {
  const token = data.tokens[Math.floor(Math.random() * data.tokens.length)];

  // Stress test different scenarios
  stressTestAPIEndpoints(token);
  stressTestDatabaseOperations(token);
  stressTestFileOperations(token);
  stressTestWebSocketConnections(token);

  sleep(Math.random() * 0.5 + 0.1); // Shorter sleep for more aggressive testing
}

function stressTestAPIEndpoints(token) {
  // Concurrent API calls
  const endpoints = [
    `${API_BASE}/dashboard`,
    `${API_BASE}/projects`,
    `${API_BASE}/audio/components`,
    `${API_BASE}/collaboration/sessions`,
  ];

  endpoints.forEach(endpoint => {
    const response = makeAuthenticatedRequest(endpoint, null, token);

    check(response, {
      [`${endpoint} responds`]: r => r.status >= 200 && r.status < 500,
      [`${endpoint} response time < 2000ms`]: r => r.timings.duration < 2000,
    });
  });
}

function stressTestDatabaseOperations(token) {
  // Stress test database-heavy operations

  // Create multiple projects rapidly
  if (Math.random() < 0.3) {
    // 30% chance
    const projects = Array.from({ length: 5 }, (_, i) => ({
      name: `Stress Project ${Date.now()}_${i}`,
      description: `Stress test project ${i}`,
    }));

    projects.forEach(project => {
      const response = makeAuthenticatedRequest(
        `${API_BASE}/projects`,
        project,
        token
      );

      check(response, {
        "project creation in stress test": r =>
          r.status >= 200 && r.status < 500,
      });
    });
  }

  // Stress test user profile updates
  if (Math.random() < 0.2) {
    // 20% chance
    const profileUpdate = {
      name: `Stress User ${Date.now()}`,
      bio: `Stress test user profile update at ${new Date().toISOString()}`,
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/profile`,
      profileUpdate,
      token
    );

    check(response, {
      "profile update in stress test": r => r.status >= 200 && r.status < 500,
    });
  }
}

function stressTestFileOperations(token) {
  // Stress test file upload operations
  if (Math.random() < 0.1) {
    // 10% chance
    const fileData = {
      name: `stress_test_file_${Date.now()}.txt`,
      content: "This is a stress test file content",
      type: "text/plain",
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/files/upload`,
      fileData,
      token
    );

    check(response, {
      "file upload in stress test": r => r.status >= 200 && r.status < 500,
      "file upload response time < 5000ms": r => r.timings.duration < 5000,
    });
  }
}

function stressTestWebSocketConnections(token) {
  // Simulate WebSocket connection stress
  // Note: This would need to be implemented with a WebSocket library
  // For now, we'll simulate the HTTP handshake

  if (Math.random() < 0.05) {
    // 5% chance
    const wsHandshake = makeAuthenticatedRequest(
      `${API_BASE}/collaboration/ws-handshake`,
      null,
      token
    );

    check(wsHandshake, {
      "WebSocket handshake in stress test": r =>
        r.status >= 200 && r.status < 500,
    });
  }
}

// Additional stress test scenarios
export function stressTestMemoryIntensiveOperations(token) {
  // Test memory-intensive operations
  const largeDataArray = Array.from({ length: 1000 }, (_, i) => ({
    id: i,
    data: `Large data string ${i}`.repeat(100),
    timestamp: Date.now(),
  }));

  const response = makeAuthenticatedRequest(
    `${API_BASE}/data/bulk-process`,
    {
      data: largeDataArray,
    },
    token
  );

  check(response, {
    "bulk data processing in stress test": r =>
      r.status >= 200 && r.status < 500,
    "bulk processing response time < 10000ms": r => r.timings.duration < 10000,
  });
}

export function stressTestConcurrentUsers(token) {
  // Simulate concurrent user operations
  const operations = [
    () => makeAuthenticatedRequest(`${API_BASE}/dashboard`, null, token),
    () => makeAuthenticatedRequest(`${API_BASE}/projects`, null, token),
    () => makeAuthenticatedRequest(`${API_BASE}/profile`, null, token),
  ];

  // Execute multiple operations concurrently
  const responses = operations.map(op => op());

  responses.forEach((response, index) => {
    check(response, {
      [`concurrent operation ${index} responds`]: r =>
        r.status >= 200 && r.status < 500,
    });
  });
}

export function teardown(data) {
  console.log("Stress test completed");
  console.log(`Stress tested with ${data.tokens.length} users`);
}
