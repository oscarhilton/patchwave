// API Response Time Testing
import {
  BASE_URL,
  API_BASE,
  makeAuthenticatedRequest,
  defaultHeaders,
} from "./k6-config.js";
import { check, sleep } from "k6";
import http from "k6/http";

export let options = {
  vus: 20, // 20 virtual users
  duration: "15m", // 15 minutes
  thresholds: {
    http_req_duration: ["p(50)<200", "p(95)<500", "p(99)<1000"],
    http_req_failed: ["rate<0.05"],
  },
};

// API endpoints to test
const apiEndpoints = [
  // Authentication endpoints
  { path: "/auth/login", method: "POST", weight: 0.2 },
  { path: "/auth/verify", method: "GET", weight: 0.1 },
  { path: "/auth/refresh", method: "POST", weight: 0.1 },

  // Core application endpoints
  { path: "/dashboard", method: "GET", weight: 0.3 },
  { path: "/projects", method: "GET", weight: 0.2 },
  { path: "/projects", method: "POST", weight: 0.1 },
  { path: "/profile", method: "GET", weight: 0.1 },
  { path: "/profile", method: "PUT", weight: 0.05 },

  // Audio endpoints
  { path: "/audio/components", method: "GET", weight: 0.15 },
  { path: "/audio/process", method: "POST", weight: 0.1 },
  { path: "/audio/upload", method: "POST", weight: 0.05 },

  // Collaboration endpoints
  { path: "/collaboration/sessions", method: "GET", weight: 0.1 },
  { path: "/collaboration/join", method: "POST", weight: 0.05 },
];

let authTokens = [];

export function setup() {
  console.log("Setting up API response time test...");

  // Create test users and get tokens
  for (let i = 0; i < 10; i++) {
    const userData = {
      email: `api_test_${i}@example.com`,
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

  console.log(`Setup ${authTokens.length} users for API testing`);
  return { tokens: authTokens };
}

export default function (data) {
  const token = data.tokens[Math.floor(Math.random() * data.tokens.length)];

  // Test API endpoints
  testAPIEndpoints(token);
  testResponseTimeConsistency(token);
  testErrorHandling(token);

  sleep(Math.random() * 1 + 0.5); // Sleep between 0.5-1.5 seconds
}

function testAPIEndpoints(token) {
  // Select endpoint based on weight
  const random = Math.random();
  let cumulativeWeight = 0;
  let selectedEndpoint = apiEndpoints[0];

  for (const endpoint of apiEndpoints) {
    cumulativeWeight += endpoint.weight;
    if (random <= cumulativeWeight) {
      selectedEndpoint = endpoint;
      break;
    }
  }

  const url = `${API_BASE}${selectedEndpoint.path}`;
  let response;

  // Make request based on method
  switch (selectedEndpoint.method) {
    case "GET":
      response = makeAuthenticatedRequest(url, null, token);
      break;
    case "POST":
      response = makeAuthenticatedRequest(
        url,
        generateTestPayload(selectedEndpoint.path),
        token
      );
      break;
    case "PUT":
      response = makeAuthenticatedRequest(
        url,
        generateTestPayload(selectedEndpoint.path),
        token
      );
      break;
    default:
      response = makeAuthenticatedRequest(url, null, token);
  }

  // Check response based on endpoint type
  check(response, {
    [`${selectedEndpoint.method} ${selectedEndpoint.path} status`]: r =>
      r.status >= 200 && r.status < 500,
    [`${selectedEndpoint.method} ${selectedEndpoint.path} response time`]:
      r => {
        const maxTime = getMaxResponseTime(selectedEndpoint.path);
        return r.timings.duration < maxTime;
      },
    [`${selectedEndpoint.method} ${selectedEndpoint.path} valid JSON`]: r => {
      try {
        JSON.parse(r.body);
        return true;
      } catch {
        return false;
      }
    },
  });
}

function generateTestPayload(endpoint) {
  switch (endpoint) {
    case "/auth/login":
      return {
        email: `test_${Date.now()}@example.com`,
        password: "password123",
      };

    case "/projects":
      return {
        name: `API Test Project ${Date.now()}`,
        description: "Created during API response time testing",
      };

    case "/profile":
      return {
        name: `API Test User ${Date.now()}`,
        bio: "Updated during API response time testing",
      };

    case "/audio/process":
      return {
        type: "sine",
        frequency: 440,
        duration: 1,
        sampleRate: 44100,
      };

    case "/audio/upload":
      return {
        name: `test_audio_${Date.now()}.wav`,
        data: Array.from({ length: 1000 }, () => Math.random()),
        type: "audio/wav",
      };

    case "/collaboration/join":
      return {
        sessionId: `test_session_${Date.now()}`,
        userId: `user_${Date.now()}`,
      };

    default:
      return {};
  }
}

function getMaxResponseTime(endpoint) {
  const responseTimeLimits = {
    "/auth/login": 500,
    "/auth/verify": 200,
    "/auth/refresh": 300,
    "/dashboard": 400,
    "/projects": 300,
    "/profile": 250,
    "/audio/components": 200,
    "/audio/process": 1000,
    "/audio/upload": 2000,
    "/collaboration/sessions": 300,
    "/collaboration/join": 500,
  };

  return responseTimeLimits[endpoint] || 500;
}

function testResponseTimeConsistency(token) {
  // Test response time consistency across multiple requests

  if (Math.random() < 0.2) {
    // 20% chance
    const endpoint = "/dashboard";
    const iterations = 10;
    const responseTimes = [];

    for (let i = 0; i < iterations; i++) {
      const response = makeAuthenticatedRequest(
        `${API_BASE}${endpoint}`,
        null,
        token
      );
      responseTimes.push(response.timings.duration);
      sleep(0.1); // Small delay between requests
    }

    // Calculate consistency metrics
    const avgResponseTime =
      responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
    const maxResponseTime = Math.max(...responseTimes);
    const minResponseTime = Math.min(...responseTimes);
    const variance =
      responseTimes.reduce(
        (acc, time) => acc + Math.pow(time - avgResponseTime, 2),
        0
      ) / responseTimes.length;
    const standardDeviation = Math.sqrt(variance);

    check(
      {
        avgResponseTime,
        maxResponseTime,
        minResponseTime,
        standardDeviation,
      },
      {
        "response time consistency - average < 300ms": metrics =>
          metrics.avgResponseTime < 300,
        "response time consistency - max < 800ms": metrics =>
          metrics.maxResponseTime < 800,
        "response time consistency - std dev < 100ms": metrics =>
          metrics.standardDeviation < 100,
      }
    );
  }
}

function testErrorHandling(token) {
  // Test API error handling and response times

  if (Math.random() < 0.1) {
    // 10% chance
    // Test with invalid token
    const invalidToken = "invalid_token_12345";
    const response = makeAuthenticatedRequest(
      `${API_BASE}/dashboard`,
      null,
      invalidToken
    );

    check(response, {
      "invalid token returns 401": r => r.status === 401,
      "invalid token response time < 200ms": r => r.timings.duration < 200,
    });
  }

  if (Math.random() < 0.05) {
    // 5% chance
    // Test with malformed request
    const malformedData = {
      invalid: "data",
      missing: "required",
      fields: true,
    };
    const response = makeAuthenticatedRequest(
      `${API_BASE}/projects`,
      malformedData,
      token
    );

    check(response, {
      "malformed request returns 400": r => r.status === 400,
      "malformed request response time < 300ms": r => r.timings.duration < 300,
    });
  }

  if (Math.random() < 0.05) {
    // 5% chance
    // Test with non-existent endpoint
    const response = makeAuthenticatedRequest(
      `${API_BASE}/non-existent-endpoint`,
      null,
      token
    );

    check(response, {
      "non-existent endpoint returns 404": r => r.status === 404,
      "non-existent endpoint response time < 200ms": r =>
        r.timings.duration < 200,
    });
  }
}

// Additional API testing functions
export function testAPICaching(token) {
  // Test API response caching

  if (Math.random() < 0.1) {
    // 10% chance
    const endpoint = "/dashboard";
    const url = `${API_BASE}${endpoint}`;

    // First request (cache miss)
    const firstResponse = makeAuthenticatedRequest(url, null, token);

    // Second request (potential cache hit)
    const secondResponse = makeAuthenticatedRequest(url, null, token);

    check(
      {
        firstResponseTime: firstResponse.timings.duration,
        secondResponseTime: secondResponse.timings.duration,
      },
      {
        "cache hit response time < cache miss": metrics =>
          metrics.secondResponseTime < metrics.firstResponseTime,
        "cache hit response time < 100ms": metrics =>
          metrics.secondResponseTime < 100,
      }
    );
  }
}

export function testAPIRateLimiting(token) {
  // Test API rate limiting

  if (Math.random() < 0.05) {
    // 5% chance
    const endpoint = "/auth/verify";
    const url = `${API_BASE}${endpoint}`;
    const requests = [];

    // Make rapid requests to test rate limiting
    for (let i = 0; i < 20; i++) {
      const response = makeAuthenticatedRequest(url, null, token);
      requests.push(response);
      sleep(0.01); // Very short delay
    }

    // Check if rate limiting is working
    const rateLimitedRequests = requests.filter(r => r.status === 429);

    check(
      {
        totalRequests: requests.length,
        rateLimitedRequests: rateLimitedRequests.length,
      },
      {
        "rate limiting is active": metrics => metrics.rateLimitedRequests > 0,
        "rate limiting response time < 100ms": metrics => {
          return rateLimitedRequests.every(r => r.timings.duration < 100);
        },
      }
    );
  }
}

export function teardown(data) {
  console.log("API response time test completed");
  console.log(`API tested with ${data.tokens.length} users`);
}
