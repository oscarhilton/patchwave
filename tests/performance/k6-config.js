// k6 Performance Testing Configuration
import http from "k6/http";
import { check, sleep } from "k6";
import { Rate, Trend, Counter } from "k6/metrics";

// Custom metrics
export const errorRate = new Rate("errors");
export const responseTime = new Trend("response_time");
export const requestCount = new Counter("requests");

// Test configuration
export const options = {
  stages: [
    { duration: "2m", target: 10 }, // Ramp up to 10 users
    { duration: "5m", target: 10 }, // Stay at 10 users
    { duration: "2m", target: 20 }, // Ramp up to 20 users
    { duration: "5m", target: 20 }, // Stay at 20 users
    { duration: "2m", target: 0 }, // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ["p(95)<500"], // 95% of requests must complete below 500ms
    http_req_failed: ["rate<0.1"], // Error rate must be below 10%
    errors: ["rate<0.1"], // Custom error rate below 10%
  },
};

// Base URL configuration
export const BASE_URL = __ENV.BASE_URL || "http://localhost:3000";
export const API_BASE = `${BASE_URL}/api`;

// Common headers
export const defaultHeaders = {
  "Content-Type": "application/json",
  "User-Agent": "k6-performance-test",
};

// Helper function for making authenticated requests
export function makeAuthenticatedRequest(url, payload = null, token = null) {
  const headers = { ...defaultHeaders };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const params = {
    headers,
    timeout: "30s",
  };

  const response = payload
    ? http.post(url, JSON.stringify(payload), params)
    : http.get(url, params);

  requestCount.add(1);
  responseTime.add(response.timings.duration);

  return response;
}

// Helper function for WebSocket connections
export function createWebSocketConnection(url) {
  // Note: k6 doesn't natively support WebSocket testing
  // This would need to be implemented with a custom script or external tool
  console.log(`WebSocket connection would be created to: ${url}`);
  return null;
}

// Common test scenarios
export const scenarios = {
  // Load testing scenario
  loadTest: {
    executor: "ramping-vus",
    startVUs: 0,
    stages: [
      { duration: "2m", target: 10 },
      { duration: "5m", target: 10 },
      { duration: "2m", target: 20 },
      { duration: "5m", target: 20 },
      { duration: "2m", target: 0 },
    ],
  },

  // Stress testing scenario
  stressTest: {
    executor: "ramping-vus",
    startVUs: 0,
    stages: [
      { duration: "2m", target: 10 },
      { duration: "5m", target: 10 },
      { duration: "2m", target: 50 },
      { duration: "5m", target: 50 },
      { duration: "2m", target: 100 },
      { duration: "5m", target: 100 },
      { duration: "2m", target: 0 },
    ],
  },

  // Spike testing scenario
  spikeTest: {
    executor: "ramping-vus",
    startVUs: 0,
    stages: [
      { duration: "1m", target: 10 },
      { duration: "1m", target: 100 },
      { duration: "1m", target: 10 },
      { duration: "1m", target: 100 },
      { duration: "1m", target: 10 },
      { duration: "1m", target: 100 },
      { duration: "1m", target: 0 },
    ],
  },

  // Endurance testing scenario
  enduranceTest: {
    executor: "constant-vus",
    vus: 20,
    duration: "1h",
  },
};

export default function () {
  // Default test function - can be overridden by specific test files
  console.log("Running default performance test");
  sleep(1);
}
