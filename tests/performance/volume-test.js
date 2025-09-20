// Volume Testing - Large Data Sets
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
    volume_test: scenarios.enduranceTest, // Long-running test for volume
  },
  thresholds: {
    http_req_duration: ["p(95)<2000"],
    http_req_failed: ["rate<0.15"],
  },
};

// Volume test data generators
function generateLargeProject() {
  return {
    name: `Volume Test Project ${Date.now()}`,
    description:
      "This is a large project created during volume testing. ".repeat(50),
    metadata: {
      tags: Array.from({ length: 100 }, (_, i) => `tag_${i}`),
      settings: {
        audio: {
          sampleRate: 44100,
          channels: 2,
          bitDepth: 16,
          bufferSize: 4096,
        },
        visual: {
          width: 1920,
          height: 1080,
          frameRate: 60,
        },
      },
      history: Array.from({ length: 1000 }, (_, i) => ({
        action: `action_${i}`,
        timestamp: Date.now() - i * 1000,
        data: `Data for action ${i}`,
      })),
    },
  };
}

function generateLargeAudioData() {
  return {
    name: `Volume Audio ${Date.now()}`,
    type: "synthesized",
    duration: 300, // 5 minutes
    sampleRate: 44100,
    channels: 2,
    // Simulate large audio buffer
    buffer: Array.from({ length: 1000 }, () => Math.random()),
    metadata: {
      effects: Array.from({ length: 50 }, (_, i) => ({
        type: `effect_${i}`,
        parameters: {
          gain: Math.random(),
          frequency: Math.random() * 20000,
          resonance: Math.random(),
        },
      })),
    },
  };
}

function generateLargeUserData() {
  return {
    profile: {
      name: `Volume User ${Date.now()}`,
      bio: "This is a test user created during volume testing. ".repeat(100),
      preferences: {
        audio: {
          devices: Array.from({ length: 20 }, (_, i) => ({
            id: `device_${i}`,
            name: `Audio Device ${i}`,
            type: "input",
            channels: 2,
            sampleRate: 44100,
          })),
        },
        visual: {
          themes: Array.from({ length: 50 }, (_, i) => `theme_${i}`),
          layouts: Array.from({ length: 20 }, (_, i) => `layout_${i}`),
        },
      },
    },
    projects: Array.from({ length: 100 }, (_, i) => ({
      id: `project_${i}`,
      name: `User Project ${i}`,
      created: Date.now() - i * 86400000, // One day apart
    })),
  };
}

let authTokens = [];

export function setup() {
  console.log("Setting up volume test...");

  // Create test users for volume testing
  for (let i = 0; i < 10; i++) {
    const userData = {
      email: `volume_test_${i}@example.com`,
      password: "password123",
      name: `Volume Test User ${i}`,
    };

    // Try to create user
    const createResponse = http.post(
      `${API_BASE}/auth/signup`,
      JSON.stringify(userData),
      {
        headers: defaultHeaders,
      }
    );

    if (createResponse.status === 201) {
      // Login to get token
      const loginResponse = http.post(
        `${API_BASE}/auth/login`,
        JSON.stringify({
          email: userData.email,
          password: userData.password,
        }),
        {
          headers: defaultHeaders,
        }
      );

      if (loginResponse.status === 200) {
        const token = JSON.parse(loginResponse.body).token;
        authTokens.push(token);
      }
    }
  }

  console.log(`Setup ${authTokens.length} users for volume testing`);
  return { tokens: authTokens };
}

export default function (data) {
  const token = data.tokens[Math.floor(Math.random() * data.tokens.length)];

  // Test volume scenarios
  testLargeDataCreation(token);
  testBulkOperations(token);
  testDataRetrieval(token);
  testDataProcessing(token);

  sleep(Math.random() * 3 + 2); // Sleep between 2-5 seconds
}

function testLargeDataCreation(token) {
  // Test creating large projects
  if (Math.random() < 0.2) {
    // 20% chance
    const largeProject = generateLargeProject();

    const response = makeAuthenticatedRequest(
      `${API_BASE}/projects`,
      largeProject,
      token
    );

    check(response, {
      "large project creation succeeds": r => r.status === 201,
      "large project creation time < 5000ms": r => r.timings.duration < 5000,
    });
  }

  // Test creating large audio data
  if (Math.random() < 0.1) {
    // 10% chance
    const largeAudioData = generateLargeAudioData();

    const response = makeAuthenticatedRequest(
      `${API_BASE}/audio/upload`,
      largeAudioData,
      token
    );

    check(response, {
      "large audio data upload succeeds": r =>
        r.status >= 200 && r.status < 500,
      "large audio upload time < 10000ms": r => r.timings.duration < 10000,
    });
  }
}

function testBulkOperations(token) {
  // Test bulk project creation
  if (Math.random() < 0.1) {
    // 10% chance
    const bulkProjects = Array.from({ length: 50 }, () =>
      generateLargeProject()
    );

    const response = makeAuthenticatedRequest(
      `${API_BASE}/projects/bulk`,
      {
        projects: bulkProjects,
      },
      token
    );

    check(response, {
      "bulk project creation succeeds": r => r.status >= 200 && r.status < 500,
      "bulk creation time < 15000ms": r => r.timings.duration < 15000,
    });
  }

  // Test bulk user data update
  if (Math.random() < 0.05) {
    // 5% chance
    const largeUserData = generateLargeUserData();

    const response = makeAuthenticatedRequest(
      `${API_BASE}/profile/bulk-update`,
      largeUserData,
      token
    );

    check(response, {
      "bulk user data update succeeds": r => r.status >= 200 && r.status < 500,
      "bulk update time < 8000ms": r => r.timings.duration < 8000,
    });
  }
}

function testDataRetrieval(token) {
  // Test retrieving large datasets
  const endpoints = [
    `${API_BASE}/projects?limit=1000`,
    `${API_BASE}/audio/files?limit=500`,
    `${API_BASE}/collaboration/history?limit=1000`,
  ];

  endpoints.forEach(endpoint => {
    if (Math.random() < 0.3) {
      // 30% chance
      const response = makeAuthenticatedRequest(endpoint, null, token);

      check(response, {
        [`${endpoint} large dataset retrieval`]: r => r.status === 200,
        [`${endpoint} retrieval time < 3000ms`]: r => r.timings.duration < 3000,
        [`${endpoint} returns valid JSON`]: r => {
          try {
            const data = JSON.parse(r.body);
            return Array.isArray(data) || typeof data === "object";
          } catch {
            return false;
          }
        },
      });
    }
  });
}

function testDataProcessing(token) {
  // Test processing large amounts of data
  if (Math.random() < 0.05) {
    // 5% chance
    const processingData = {
      type: "batch_audio_processing",
      files: Array.from({ length: 100 }, (_, i) => ({
        id: `file_${i}`,
        data: Array.from({ length: 1000 }, () => Math.random()),
      })),
      settings: {
        sampleRate: 44100,
        channels: 2,
        effects: ["compression", "reverb", "eq"],
      },
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/audio/batch-process`,
      processingData,
      token
    );

    check(response, {
      "batch audio processing succeeds": r => r.status >= 200 && r.status < 500,
      "batch processing time < 20000ms": r => r.timings.duration < 20000,
    });
  }

  // Test large data aggregation
  if (Math.random() < 0.03) {
    // 3% chance
    const aggregationQuery = {
      type: "analytics",
      timeRange: {
        start: Date.now() - 30 * 24 * 60 * 60 * 1000, // 30 days
        end: Date.now(),
      },
      metrics: ["user_activity", "project_usage", "audio_processing"],
      groupBy: "day",
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/analytics/aggregate`,
      aggregationQuery,
      token
    );

    check(response, {
      "large data aggregation succeeds": r => r.status === 200,
      "aggregation time < 10000ms": r => r.timings.duration < 10000,
    });
  }
}

export function teardown(data) {
  console.log("Volume test completed");
  console.log(`Volume tested with ${data.tokens.length} users`);
}
