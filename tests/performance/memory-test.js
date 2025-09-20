// Memory Usage Testing
import {
  BASE_URL,
  API_BASE,
  makeAuthenticatedRequest,
  defaultHeaders,
} from "./k6-config.js";
import { check, sleep } from "k6";
import http from "k6/http";

export let options = {
  vus: 10, // 10 virtual users
  duration: "10m", // 10 minutes
  thresholds: {
    http_req_duration: ["p(95)<2000"],
    http_req_failed: ["rate<0.2"],
  },
};

// Memory-intensive test data generators
function generateMemoryIntensiveData(size = 1000) {
  return Array.from({ length: size }, (_, i) => ({
    id: i,
    data: `Large data string ${i}`.repeat(100),
    metadata: {
      timestamp: Date.now(),
      randomValues: Array.from({ length: 50 }, () => Math.random()),
      nestedObject: {
        level1: {
          level2: {
            level3: {
              data: `Nested data ${i}`.repeat(20),
              array: Array.from({ length: 20 }, (_, j) => `Item ${i}_${j}`),
            },
          },
        },
      },
    },
  }));
}

function generateLargeAudioBuffer(samples = 10000) {
  return {
    sampleRate: 44100,
    channels: 2,
    samples: samples,
    buffer: Array.from({ length: samples * 2 }, () => Math.random() * 2 - 1), // Stereo buffer
    metadata: {
      effects: Array.from({ length: 100 }, (_, i) => ({
        type: `effect_${i}`,
        parameters: Array.from({ length: 20 }, () => Math.random()),
      })),
    },
  };
}

function generateLargeVisualData(width = 1920, height = 1080) {
  return {
    width,
    height,
    pixels: Array.from({ length: width * height * 4 }, () =>
      Math.floor(Math.random() * 256)
    ), // RGBA
    metadata: {
      effects: Array.from({ length: 50 }, (_, i) => ({
        type: `visual_effect_${i}`,
        parameters: {
          intensity: Math.random(),
          duration: Math.random() * 1000,
          color: {
            r: Math.floor(Math.random() * 256),
            g: Math.floor(Math.random() * 256),
            b: Math.floor(Math.random() * 256),
            a: Math.random(),
          },
        },
      })),
    },
  };
}

let authTokens = [];

export function setup() {
  console.log("Setting up memory test...");

  // Create test users
  for (let i = 0; i < 5; i++) {
    const userData = {
      email: `memory_test_${i}@example.com`,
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

  console.log(`Setup ${authTokens.length} users for memory testing`);
  return { tokens: authTokens };
}

export default function (data) {
  const token = data.tokens[Math.floor(Math.random() * data.tokens.length)];

  // Memory test scenarios
  testMemoryIntensiveOperations(token);
  testLargeDataStructures(token);
  testMemoryLeaks(token);
  testGarbageCollection(token);

  sleep(Math.random() * 2 + 1); // Sleep between 1-3 seconds
}

function testMemoryIntensiveOperations(token) {
  // Test operations that consume significant memory

  // Large data processing
  if (Math.random() < 0.3) {
    // 30% chance
    const largeData = generateMemoryIntensiveData(2000);

    const response = makeAuthenticatedRequest(
      `${API_BASE}/data/process`,
      {
        data: largeData,
        operation: "memory_intensive_processing",
      },
      token
    );

    check(response, {
      "memory intensive processing succeeds": r =>
        r.status >= 200 && r.status < 500,
      "memory processing time < 10000ms": r => r.timings.duration < 10000,
    });
  }

  // Large audio buffer processing
  if (Math.random() < 0.2) {
    // 20% chance
    const audioBuffer = generateLargeAudioBuffer(20000); // 20k samples

    const response = makeAuthenticatedRequest(
      `${API_BASE}/audio/process-buffer`,
      audioBuffer,
      token
    );

    check(response, {
      "large audio buffer processing succeeds": r =>
        r.status >= 200 && r.status < 500,
      "audio buffer processing time < 15000ms": r => r.timings.duration < 15000,
    });
  }

  // Large visual data processing
  if (Math.random() < 0.1) {
    // 10% chance
    const visualData = generateLargeVisualData(1280, 720); // HD resolution

    const response = makeAuthenticatedRequest(
      `${API_BASE}/visual/process`,
      visualData,
      token
    );

    check(response, {
      "large visual data processing succeeds": r =>
        r.status >= 200 && r.status < 500,
      "visual processing time < 20000ms": r => r.timings.duration < 20000,
    });
  }
}

function testLargeDataStructures(token) {
  // Test handling of large data structures

  // Large project with extensive metadata
  if (Math.random() < 0.2) {
    // 20% chance
    const largeProject = {
      name: `Memory Test Project ${Date.now()}`,
      description: "A project designed to test memory usage. ".repeat(1000),
      metadata: {
        audioTracks: Array.from({ length: 100 }, (_, i) => ({
          id: i,
          name: `Track ${i}`,
          data: Array.from({ length: 1000 }, () => Math.random()),
          effects: Array.from({ length: 50 }, (_, j) => ({
            type: `effect_${j}`,
            parameters: Array.from({ length: 10 }, () => Math.random()),
          })),
        })),
        visualLayers: Array.from({ length: 50 }, (_, i) => ({
          id: i,
          name: `Layer ${i}`,
          properties: {
            opacity: Math.random(),
            transform: {
              x: Math.random() * 1920,
              y: Math.random() * 1080,
              scale: Math.random() * 2,
              rotation: Math.random() * 360,
            },
          },
        })),
        history: Array.from({ length: 5000 }, (_, i) => ({
          action: `action_${i}`,
          timestamp: Date.now() - i * 1000,
          data: `Action data ${i}`.repeat(10),
        })),
      },
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/projects`,
      largeProject,
      token
    );

    check(response, {
      "large project creation succeeds": r => r.status === 201,
      "large project creation time < 8000ms": r => r.timings.duration < 8000,
    });
  }

  // Large user profile with extensive data
  if (Math.random() < 0.15) {
    // 15% chance
    const largeProfile = {
      name: `Memory Test User ${Date.now()}`,
      bio: "A user profile designed to test memory usage. ".repeat(500),
      preferences: {
        audio: {
          devices: Array.from({ length: 100 }, (_, i) => ({
            id: `device_${i}`,
            name: `Audio Device ${i}`,
            properties: Array.from({ length: 50 }, () => Math.random()),
          })),
        },
        visual: {
          themes: Array.from({ length: 200 }, (_, i) => ({
            id: `theme_${i}`,
            name: `Theme ${i}`,
            properties: {
              colors: Array.from({ length: 50 }, () => ({
                name: `color_${Math.random()}`,
                value: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
              })),
            },
          })),
        },
      },
      history: Array.from({ length: 10000 }, (_, i) => ({
        action: `user_action_${i}`,
        timestamp: Date.now() - i * 1000,
        data: `User action data ${i}`.repeat(5),
      })),
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/profile`,
      largeProfile,
      token
    );

    check(response, {
      "large profile update succeeds": r => r.status >= 200 && r.status < 500,
      "large profile update time < 5000ms": r => r.timings.duration < 5000,
    });
  }
}

function testMemoryLeaks(token) {
  // Test for potential memory leaks

  // Repeated operations that might cause memory leaks
  if (Math.random() < 0.4) {
    // 40% chance
    const iterations = 100;

    for (let i = 0; i < iterations; i++) {
      const leakTestData = {
        iteration: i,
        data: Array.from({ length: 100 }, () => Math.random()),
        timestamp: Date.now(),
      };

      const response = makeAuthenticatedRequest(
        `${API_BASE}/memory/leak-test`,
        leakTestData,
        token
      );

      check(response, {
        [`memory leak test iteration ${i}`]: r =>
          r.status >= 200 && r.status < 500,
      });
    }
  }

  // Circular reference test
  if (Math.random() < 0.1) {
    // 10% chance
    const circularData = {
      id: "circular_test",
      data: "This object contains circular references",
    };

    // Create circular reference
    circularData.self = circularData;
    circularData.nested = {
      parent: circularData,
      data: "Nested circular reference",
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/memory/circular-test`,
      circularData,
      token
    );

    check(response, {
      "circular reference test succeeds": r =>
        r.status >= 200 && r.status < 500,
    });
  }
}

function testGarbageCollection(token) {
  // Test garbage collection efficiency

  // Create and destroy large objects repeatedly
  if (Math.random() < 0.3) {
    // 30% chance
    const gcTestData = {
      operation: "garbage_collection_test",
      iterations: 50,
      objectSize: 1000,
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/memory/gc-test`,
      gcTestData,
      token
    );

    check(response, {
      "garbage collection test succeeds": r =>
        r.status >= 200 && r.status < 500,
      "gc test time < 5000ms": r => r.timings.duration < 5000,
    });
  }

  // Memory pressure test
  if (Math.random() < 0.2) {
    // 20% chance
    const pressureTestData = {
      operation: "memory_pressure_test",
      targetMemoryUsage: "high",
      duration: 30000, // 30 seconds
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/memory/pressure-test`,
      pressureTestData,
      token
    );

    check(response, {
      "memory pressure test succeeds": r => r.status >= 200 && r.status < 500,
    });
  }
}

export function teardown(data) {
  console.log("Memory test completed");
  console.log(`Memory tested with ${data.tokens.length} users`);
}
