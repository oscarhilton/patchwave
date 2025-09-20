// Spike Testing - Traffic Spikes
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
    spike_test: scenarios.spikeTest,
  },
  thresholds: {
    http_req_duration: ["p(95)<1500"], // More lenient for spike testing
    http_req_failed: ["rate<0.3"], // Allow up to 30% failure rate during spikes
  },
};

// Spike test data
const spikeUsers = Array.from({ length: 200 }, (_, i) => ({
  email: `spike_test_${i}@example.com`,
  password: "password123",
}));

let authTokens = [];

export function setup() {
  console.log("Setting up spike test...");

  // Pre-authenticate users for spike testing
  spikeUsers.slice(0, 100).forEach(user => {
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

  console.log(`Authenticated ${authTokens.length} users for spike testing`);
  return { tokens: authTokens };
}

export default function (data) {
  const token = data.tokens[Math.floor(Math.random() * data.tokens.length)];

  // Spike test scenarios
  spikeTestCriticalEndpoints(token);
  spikeTestResourceIntensiveOperations(token);
  spikeTestConcurrentOperations(token);

  // Very short sleep to simulate spike conditions
  sleep(Math.random() * 0.2 + 0.05); // 50-250ms sleep
}

function spikeTestCriticalEndpoints(token) {
  // Test critical endpoints during traffic spikes
  const criticalEndpoints = [
    {
      url: `${API_BASE}/dashboard`,
      weight: 0.4, // 40% of requests
    },
    {
      url: `${API_BASE}/projects`,
      weight: 0.3, // 30% of requests
    },
    {
      url: `${API_BASE}/auth/verify`,
      weight: 0.2, // 20% of requests
    },
    {
      url: `${API_BASE}/audio/components`,
      weight: 0.1, // 10% of requests
    },
  ];

  // Select endpoint based on weight
  const random = Math.random();
  let cumulativeWeight = 0;
  let selectedEndpoint = criticalEndpoints[0];

  for (const endpoint of criticalEndpoints) {
    cumulativeWeight += endpoint.weight;
    if (random <= cumulativeWeight) {
      selectedEndpoint = endpoint;
      break;
    }
  }

  const response = makeAuthenticatedRequest(selectedEndpoint.url, null, token);

  check(response, {
    [`${selectedEndpoint.url} responds during spike`]: r =>
      r.status >= 200 && r.status < 500,
    [`${selectedEndpoint.url} spike response time < 2000ms`]: r =>
      r.timings.duration < 2000,
  });
}

function spikeTestResourceIntensiveOperations(token) {
  // Test resource-intensive operations during spikes

  // Database-intensive operations
  if (Math.random() < 0.3) {
    // 30% chance
    const complexQuery = {
      filters: {
        dateRange: {
          start: Date.now() - 7 * 24 * 60 * 60 * 1000, // Last 7 days
          end: Date.now(),
        },
        projectTypes: ["audio", "visual", "collaboration"],
        userIds: Array.from({ length: 50 }, (_, i) => `user_${i}`),
      },
      sorting: {
        field: "createdAt",
        order: "desc",
      },
      pagination: {
        page: 1,
        limit: 100,
      },
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/projects/search`,
      complexQuery,
      token
    );

    check(response, {
      "complex search during spike": r => r.status >= 200 && r.status < 500,
      "complex search time < 3000ms": r => r.timings.duration < 3000,
    });
  }

  // Audio processing during spikes
  if (Math.random() < 0.2) {
    // 20% chance
    const audioProcessing = {
      type: "real_time_processing",
      audioData: Array.from({ length: 1000 }, () => Math.random()),
      effects: [
        { type: "compression", ratio: 4, threshold: -20 },
        { type: "reverb", roomSize: 0.7, damping: 0.3 },
        {
          type: "eq",
          bands: [
            { frequency: 80, gain: -3, q: 1 },
            { frequency: 1000, gain: 2, q: 2 },
            { frequency: 8000, gain: -1, q: 0.5 },
          ],
        },
      ],
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/audio/process`,
      audioProcessing,
      token
    );

    check(response, {
      "audio processing during spike": r => r.status >= 200 && r.status < 500,
      "audio processing time < 4000ms": r => r.timings.duration < 4000,
    });
  }
}

function spikeTestConcurrentOperations(token) {
  // Test concurrent operations during spikes

  // Multiple simultaneous requests
  if (Math.random() < 0.4) {
    // 40% chance
    const concurrentRequests = [
      () => makeAuthenticatedRequest(`${API_BASE}/dashboard`, null, token),
      () => makeAuthenticatedRequest(`${API_BASE}/projects`, null, token),
      () => makeAuthenticatedRequest(`${API_BASE}/profile`, null, token),
      () =>
        makeAuthenticatedRequest(
          `${API_BASE}/collaboration/sessions`,
          null,
          token
        ),
    ];

    // Execute all requests concurrently
    const responses = concurrentRequests.map(request => request());

    responses.forEach((response, index) => {
      check(response, {
        [`concurrent request ${index} during spike`]: r =>
          r.status >= 200 && r.status < 500,
      });
    });
  }

  // Rapid-fire requests
  if (Math.random() < 0.1) {
    // 10% chance
    const rapidRequests = [];
    for (let i = 0; i < 10; i++) {
      rapidRequests.push(() =>
        makeAuthenticatedRequest(
          `${API_BASE}/projects?page=${i}&limit=10`,
          null,
          token
        )
      );
    }

    const responses = rapidRequests.map(request => request());

    responses.forEach((response, index) => {
      check(response, {
        [`rapid request ${index} during spike`]: r =>
          r.status >= 200 && r.status < 500,
      });
    });
  }
}

// Additional spike test scenarios
export function spikeTestAuthentication(token) {
  // Test authentication endpoints during spikes
  const authEndpoints = [
    `${API_BASE}/auth/verify`,
    `${API_BASE}/auth/refresh`,
    `${API_BASE}/auth/logout`,
  ];

  authEndpoints.forEach(endpoint => {
    if (Math.random() < 0.5) {
      // 50% chance
      const response = makeAuthenticatedRequest(endpoint, null, token);

      check(response, {
        [`${endpoint} during spike`]: r => r.status >= 200 && r.status < 500,
      });
    }
  });
}

export function spikeTestWebSocketStress(token) {
  // Simulate WebSocket connection stress during spikes
  if (Math.random() < 0.2) {
    // 20% chance
    const wsData = {
      type: "connection_test",
      timestamp: Date.now(),
      sessionId: `spike_session_${Math.random()}`,
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/collaboration/ws-test`,
      wsData,
      token
    );

    check(response, {
      "WebSocket stress test during spike": r =>
        r.status >= 200 && r.status < 500,
    });
  }
}

export function teardown(data) {
  console.log("Spike test completed");
  console.log(`Spike tested with ${data.tokens.length} users`);
}
