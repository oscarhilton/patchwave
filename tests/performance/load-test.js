// Load Testing - API Endpoints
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
    load_test: scenarios.loadTest,
  },
  thresholds: {
    http_req_duration: ["p(95)<500"],
    http_req_failed: ["rate<0.1"],
  },
};

// Test data
const testUsers = [
  { email: "test1@example.com", password: "password123" },
  { email: "test2@example.com", password: "password123" },
  { email: "test3@example.com", password: "password123" },
];

let authTokens = [];

export function setup() {
  console.log("Setting up load test...");

  // Pre-authenticate users for the test
  testUsers.forEach(user => {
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

  console.log(`Authenticated ${authTokens.length} users for load testing`);
  return { tokens: authTokens };
}

export default function (data) {
  const token = data.tokens[Math.floor(Math.random() * data.tokens.length)];

  // Test API endpoints with load
  testDashboard(token);
  testProjects(token);
  testAudioComponents(token);
  testCollaboration(token);

  sleep(Math.random() * 2 + 1); // Random sleep between 1-3 seconds
}

function testDashboard(token) {
  const response = makeAuthenticatedRequest(
    `${API_BASE}/dashboard`,
    null,
    token
  );

  check(response, {
    "dashboard status is 200": r => r.status === 200,
    "dashboard response time < 500ms": r => r.timings.duration < 500,
    "dashboard has valid JSON": r => {
      try {
        JSON.parse(r.body);
        return true;
      } catch {
        return false;
      }
    },
  });
}

function testProjects(token) {
  // Test projects list
  const projectsResponse = makeAuthenticatedRequest(
    `${API_BASE}/projects`,
    null,
    token
  );

  check(projectsResponse, {
    "projects status is 200": r => r.status === 200,
    "projects response time < 300ms": r => r.timings.duration < 300,
  });

  // Test project creation (occasionally)
  if (Math.random() < 0.1) {
    // 10% chance
    const newProject = {
      name: `Load Test Project ${Date.now()}`,
      description: "Created during load testing",
    };

    const createResponse = makeAuthenticatedRequest(
      `${API_BASE}/projects`,
      newProject,
      token
    );

    check(createResponse, {
      "project creation status is 201": r => r.status === 201,
      "project creation response time < 1000ms": r => r.timings.duration < 1000,
    });
  }
}

function testAudioComponents(token) {
  // Test audio components API
  const componentsResponse = makeAuthenticatedRequest(
    `${API_BASE}/audio/components`,
    null,
    token
  );

  check(componentsResponse, {
    "audio components status is 200": r => r.status === 200,
    "audio components response time < 400ms": r => r.timings.duration < 400,
  });

  // Test audio processing endpoints
  if (Math.random() < 0.05) {
    // 5% chance
    const audioData = {
      frequency: 440,
      duration: 1,
      type: "sine",
    };

    const processResponse = makeAuthenticatedRequest(
      `${API_BASE}/audio/process`,
      audioData,
      token
    );

    check(processResponse, {
      "audio processing status is 200": r => r.status === 200,
      "audio processing response time < 2000ms": r => r.timings.duration < 2000,
    });
  }
}

function testCollaboration(token) {
  // Test collaboration endpoints
  const collaborationResponse = makeAuthenticatedRequest(
    `${API_BASE}/collaboration/sessions`,
    null,
    token
  );

  check(collaborationResponse, {
    "collaboration sessions status is 200": r => r.status === 200,
    "collaboration response time < 300ms": r => r.timings.duration < 300,
  });
}

export function teardown(data) {
  console.log("Load test completed");
  console.log(`Tested with ${data.tokens.length} authenticated users`);
}
