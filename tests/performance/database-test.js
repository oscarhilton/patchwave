// Database Performance Testing
import {
  BASE_URL,
  API_BASE,
  makeAuthenticatedRequest,
  defaultHeaders,
} from "./k6-config.js";
import { check, sleep } from "k6";
import http from "k6/http";

export let options = {
  vus: 15, // 15 virtual users
  duration: "20m", // 20 minutes
  thresholds: {
    http_req_duration: ["p(95)<1000"],
    http_req_failed: ["rate<0.1"],
  },
};

// Database test scenarios
const dbTestScenarios = [
  { type: "simple_query", weight: 0.3 },
  { type: "complex_query", weight: 0.2 },
  { type: "insert_operation", weight: 0.2 },
  { type: "update_operation", weight: 0.15 },
  { type: "delete_operation", weight: 0.05 },
  { type: "join_query", weight: 0.1 },
];

let authTokens = [];

export function setup() {
  console.log("Setting up database performance test...");

  // Create test users
  for (let i = 0; i < 8; i++) {
    const userData = {
      email: `db_test_${i}@example.com`,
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

  console.log(`Setup ${authTokens.length} users for database testing`);
  return { tokens: authTokens };
}

export default function (data) {
  const token = data.tokens[Math.floor(Math.random() * data.tokens.length)];

  // Test database operations
  testDatabaseOperations(token);
  testQueryPerformance(token);
  testTransactionPerformance(token);
  testIndexPerformance(token);

  sleep(Math.random() * 2 + 1); // Sleep between 1-3 seconds
}

function testDatabaseOperations(token) {
  // Select test scenario based on weight
  const random = Math.random();
  let cumulativeWeight = 0;
  let selectedScenario = dbTestScenarios[0];

  for (const scenario of dbTestScenarios) {
    cumulativeWeight += scenario.weight;
    if (random <= cumulativeWeight) {
      selectedScenario = scenario;
      break;
    }
  }

  switch (selectedScenario.type) {
    case "simple_query":
      testSimpleQueries(token);
      break;
    case "complex_query":
      testComplexQueries(token);
      break;
    case "insert_operation":
      testInsertOperations(token);
      break;
    case "update_operation":
      testUpdateOperations(token);
      break;
    case "delete_operation":
      testDeleteOperations(token);
      break;
    case "join_query":
      testJoinQueries(token);
      break;
  }
}

function testSimpleQueries(token) {
  // Test simple database queries
  const simpleQueries = [
    { endpoint: "/dashboard", description: "dashboard data" },
    { endpoint: "/profile", description: "user profile" },
    { endpoint: "/projects?limit=10", description: "recent projects" },
    { endpoint: "/audio/components", description: "audio components" },
  ];

  const query = simpleQueries[Math.floor(Math.random() * simpleQueries.length)];
  const response = makeAuthenticatedRequest(
    `${API_BASE}${query.endpoint}`,
    null,
    token
  );

  check(response, {
    [`simple query - ${query.description}`]: r => r.status === 200,
    [`simple query response time < 300ms - ${query.description}`]: r =>
      r.timings.duration < 300,
    [`simple query valid JSON - ${query.description}`]: r => {
      try {
        JSON.parse(r.body);
        return true;
      } catch {
        return false;
      }
    },
  });
}

function testComplexQueries(token) {
  // Test complex database queries
  const complexQueries = [
    {
      endpoint: "/projects/search",
      payload: {
        filters: {
          dateRange: {
            start: Date.now() - 30 * 24 * 60 * 60 * 1000, // Last 30 days
            end: Date.now(),
          },
          tags: ["audio", "collaboration"],
          status: "active",
        },
        sorting: {
          field: "createdAt",
          order: "desc",
        },
        pagination: {
          page: 1,
          limit: 50,
        },
      },
      description: "complex project search",
    },
    {
      endpoint: "/analytics/user-activity",
      payload: {
        timeRange: {
          start: Date.now() - 7 * 24 * 60 * 60 * 1000, // Last 7 days
          end: Date.now(),
        },
        metrics: ["login_count", "project_creations", "audio_processing"],
        groupBy: "day",
      },
      description: "user activity analytics",
    },
    {
      endpoint: "/collaboration/sessions/search",
      payload: {
        filters: {
          participants: ["user1", "user2", "user3"],
          status: "active",
          createdAt: {
            start: Date.now() - 24 * 60 * 60 * 1000, // Last 24 hours
            end: Date.now(),
          },
        },
        includeHistory: true,
      },
      description: "collaboration session search",
    },
  ];

  const query =
    complexQueries[Math.floor(Math.random() * complexQueries.length)];
  const response = makeAuthenticatedRequest(
    `${API_BASE}${query.endpoint}`,
    query.payload,
    token
  );

  check(response, {
    [`complex query - ${query.description}`]: r => r.status === 200,
    [`complex query response time < 1000ms - ${query.description}`]: r =>
      r.timings.duration < 1000,
  });
}

function testInsertOperations(token) {
  // Test database insert operations
  const insertOperations = [
    {
      endpoint: "/projects",
      payload: {
        name: `DB Test Project ${Date.now()}`,
        description: "Created during database performance testing",
        metadata: {
          testType: "database_performance",
          timestamp: Date.now(),
        },
      },
      description: "project creation",
    },
    {
      endpoint: "/audio/files",
      payload: {
        name: `test_audio_${Date.now()}.wav`,
        type: "audio/wav",
        size: 1024000,
        metadata: {
          duration: 60,
          sampleRate: 44100,
          channels: 2,
        },
      },
      description: "audio file creation",
    },
    {
      endpoint: "/collaboration/sessions",
      payload: {
        name: `DB Test Session ${Date.now()}`,
        type: "audio_editing",
        participants: [`user_${Date.now()}`],
        settings: {
          audioQuality: "high",
          realTimeSync: true,
        },
      },
      description: "collaboration session creation",
    },
  ];

  const operation =
    insertOperations[Math.floor(Math.random() * insertOperations.length)];
  const response = makeAuthenticatedRequest(
    `${API_BASE}${operation.endpoint}`,
    operation.payload,
    token
  );

  check(response, {
    [`insert operation - ${operation.description}`]: r => r.status === 201,
    [`insert operation response time < 500ms - ${operation.description}`]: r =>
      r.timings.duration < 500,
  });
}

function testUpdateOperations(token) {
  // Test database update operations
  const updateOperations = [
    {
      endpoint: "/profile",
      payload: {
        name: `Updated DB Test User ${Date.now()}`,
        bio: "Updated during database performance testing",
        preferences: {
          audio: {
            sampleRate: 48000,
            channels: 2,
          },
        },
      },
      description: "profile update",
    },
    {
      endpoint: "/projects/update",
      payload: {
        projectId: `project_${Date.now()}`,
        updates: {
          name: `Updated Project ${Date.now()}`,
          metadata: {
            lastModified: Date.now(),
            testType: "database_performance",
          },
        },
      },
      description: "project update",
    },
  ];

  const operation =
    updateOperations[Math.floor(Math.random() * updateOperations.length)];
  const response = makeAuthenticatedRequest(
    `${API_BASE}${operation.endpoint}`,
    operation.payload,
    token
  );

  check(response, {
    [`update operation - ${operation.description}`]: r =>
      r.status >= 200 && r.status < 300,
    [`update operation response time < 400ms - ${operation.description}`]: r =>
      r.timings.duration < 400,
  });
}

function testDeleteOperations(token) {
  // Test database delete operations
  if (Math.random() < 0.1) {
    // 10% chance
    const deleteOperations = [
      {
        endpoint: "/projects/cleanup",
        payload: {
          projectIds: [`test_project_${Date.now()}`],
          reason: "database_performance_test",
        },
        description: "project cleanup",
      },
      {
        endpoint: "/audio/files/cleanup",
        payload: {
          fileIds: [`test_file_${Date.now()}`],
          reason: "database_performance_test",
        },
        description: "audio file cleanup",
      },
    ];

    const operation =
      deleteOperations[Math.floor(Math.random() * deleteOperations.length)];
    const response = makeAuthenticatedRequest(
      `${API_BASE}${operation.endpoint}`,
      operation.payload,
      token
    );

    check(response, {
      [`delete operation - ${operation.description}`]: r =>
        r.status >= 200 && r.status < 300,
      [`delete operation response time < 300ms - ${operation.description}`]:
        r => r.timings.duration < 300,
    });
  }
}

function testJoinQueries(token) {
  // Test complex join queries
  const joinQueries = [
    {
      endpoint: "/analytics/project-stats",
      payload: {
        includeUsers: true,
        includeAudioFiles: true,
        includeCollaboration: true,
        timeRange: {
          start: Date.now() - 7 * 24 * 60 * 60 * 1000, // Last 7 days
          end: Date.now(),
        },
      },
      description: "project statistics with joins",
    },
    {
      endpoint: "/collaboration/session-details",
      payload: {
        sessionId: `session_${Date.now()}`,
        includeParticipants: true,
        includeHistory: true,
        includeAudioFiles: true,
      },
      description: "collaboration session details with joins",
    },
  ];

  const query = joinQueries[Math.floor(Math.random() * joinQueries.length)];
  const response = makeAuthenticatedRequest(
    `${API_BASE}${query.endpoint}`,
    query.payload,
    token
  );

  check(response, {
    [`join query - ${query.description}`]: r => r.status === 200,
    [`join query response time < 800ms - ${query.description}`]: r =>
      r.timings.duration < 800,
  });
}

function testQueryPerformance(token) {
  // Test query performance under different conditions

  if (Math.random() < 0.2) {
    // 20% chance
    // Test pagination performance
    const pageSizes = [10, 50, 100, 500];
    const pageSize = pageSizes[Math.floor(Math.random() * pageSizes.length)];

    const response = makeAuthenticatedRequest(
      `${API_BASE}/projects?limit=${pageSize}&page=1`,
      null,
      token
    );

    check(response, {
      [`pagination performance - page size ${pageSize}`]: r => r.status === 200,
      [`pagination response time < ${pageSize < 100 ? 300 : 800}ms - page size ${pageSize}`]:
        r => {
          const maxTime = pageSize < 100 ? 300 : 800;
          return r.timings.duration < maxTime;
        },
    });
  }

  if (Math.random() < 0.1) {
    // 10% chance
    // Test sorting performance
    const sortFields = ["createdAt", "name", "updatedAt"];
    const sortField = sortFields[Math.floor(Math.random() * sortFields.length)];

    const response = makeAuthenticatedRequest(
      `${API_BASE}/projects?sort=${sortField}&order=desc`,
      null,
      token
    );

    check(response, {
      [`sorting performance - field ${sortField}`]: r => r.status === 200,
      [`sorting response time < 400ms - field ${sortField}`]: r =>
        r.timings.duration < 400,
    });
  }
}

function testTransactionPerformance(token) {
  // Test database transaction performance

  if (Math.random() < 0.05) {
    // 5% chance
    // Test bulk operations (transactions)
    const bulkData = Array.from({ length: 100 }, (_, i) => ({
      name: `Bulk Project ${Date.now()}_${i}`,
      description: `Bulk created project ${i}`,
      metadata: { bulkTest: true, index: i },
    }));

    const response = makeAuthenticatedRequest(
      `${API_BASE}/projects/bulk`,
      { projects: bulkData },
      token
    );

    check(response, {
      "bulk operation succeeds": r => r.status >= 200 && r.status < 300,
      "bulk operation response time < 2000ms": r => r.timings.duration < 2000,
    });
  }
}

function testIndexPerformance(token) {
  // Test database index performance

  if (Math.random() < 0.1) {
    // 10% chance
    // Test queries that should benefit from indexes
    const indexedQueries = [
      {
        endpoint: "/projects/search",
        payload: {
          filters: {
            createdAt: {
              start: Date.now() - 24 * 60 * 60 * 1000, // Last 24 hours
              end: Date.now(),
            },
          },
        },
        description: "indexed date range query",
      },
      {
        endpoint: "/users/search",
        payload: {
          filters: {
            email: `db_test_${Math.floor(Math.random() * 10)}@example.com`,
          },
        },
        description: "indexed email query",
      },
    ];

    const query =
      indexedQueries[Math.floor(Math.random() * indexedQueries.length)];
    const response = makeAuthenticatedRequest(
      `${API_BASE}${query.endpoint}`,
      query.payload,
      token
    );

    check(response, {
      [`indexed query - ${query.description}`]: r => r.status === 200,
      [`indexed query response time < 200ms - ${query.description}`]: r =>
        r.timings.duration < 200,
    });
  }
}

export function teardown(data) {
  console.log("Database performance test completed");
  console.log(`Database tested with ${data.tokens.length} users`);
}
