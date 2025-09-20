import { check, sleep } from 'k6';
import http from 'k6/http';
import { Rate } from 'k6/metrics';

// Custom metrics
const audioLatency = new Rate('audio_latency_acceptable');
const collaborationSync = new Rate('collaboration_sync_acceptable');

export let options = {
  stages: [
    { duration: '2m', target: 10 }, // Ramp up to 10 users
    { duration: '5m', target: 10 }, // Stay at 10 users
    { duration: '2m', target: 20 }, // Ramp up to 20 users
    { duration: '5m', target: 20 }, // Stay at 20 users
    { duration: '2m', target: 0 },  // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<200'], // 95% of requests must complete below 200ms
    audio_latency_acceptable: ['rate>0.95'], // 95% of audio operations should be acceptable
    collaboration_sync_acceptable: ['rate>0.95'], // 95% of sync operations should be acceptable
  },
};

const BASE_URL = 'http://localhost:3000';
const WS_URL = 'ws://localhost:1234';

export default function () {
  // Test audio engine performance
  testAudioEnginePerformance();
  
  // Test collaboration performance
  testCollaborationPerformance();
  
  // Test API performance
  testAPIPerformance();
  
  sleep(1);
}

function testAudioEnginePerformance() {
  // Test audio context creation
  const startTime = Date.now();
  
  // Simulate audio context creation
  const audioContextCreation = http.post(`${BASE_URL}/api/audio/context`, {
    sampleRate: 44100,
    bufferSize: 4096,
  });
  
  const latency = Date.now() - startTime;
  const isAcceptable = latency < 100; // Less than 100ms is acceptable
  
  audioLatency.add(isAcceptable);
  
  check(audioContextCreation, {
    'audio context created successfully': (r) => r.status === 200,
    'audio context creation time < 100ms': () => isAcceptable,
  });
}

function testCollaborationPerformance() {
  // Test WebSocket connection
  const wsStartTime = Date.now();
  
  const wsResponse = http.get(`${BASE_URL}/api/websocket/connect`, {
    headers: {
      'Upgrade': 'websocket',
      'Connection': 'Upgrade',
    },
  });
  
  const wsLatency = Date.now() - wsStartTime;
  const isWSAcceptable = wsLatency < 50; // Less than 50ms for WS connection
  
  check(wsResponse, {
    'WebSocket connection successful': (r) => r.status === 101,
    'WebSocket connection time < 50ms': () => isWSAcceptable,
  });
  
  // Test collaboration sync
  const syncStartTime = Date.now();
  
  const syncResponse = http.post(`${BASE_URL}/api/collaboration/sync`, {
    roomId: 'test-room',
    userId: 'test-user',
    data: {
      nodes: generateTestNodes(10),
      edges: generateTestEdges(10),
    },
  });
  
  const syncLatency = Date.now() - syncStartTime;
  const isSyncAcceptable = syncLatency < 100; // Less than 100ms for sync
  
  collaborationSync.add(isSyncAcceptable);
  
  check(syncResponse, {
    'collaboration sync successful': (r) => r.status === 200,
    'collaboration sync time < 100ms': () => isSyncAcceptable,
  });
}

function testAPIPerformance() {
  // Test project creation
  const projectResponse = http.post(`${BASE_URL}/api/projects`, {
    name: `Test Project ${Math.random()}`,
    description: 'Performance test project',
  });
  
  check(projectResponse, {
    'project created successfully': (r) => r.status === 201,
    'project creation time < 200ms': (r) => r.timings.duration < 200,
  });
  
  // Test project retrieval
  const projectsResponse = http.get(`${BASE_URL}/api/projects`);
  
  check(projectsResponse, {
    'projects retrieved successfully': (r) => r.status === 200,
    'projects retrieval time < 100ms': (r) => r.timings.duration < 100,
  });
  
  // Test audio node creation
  const nodeResponse = http.post(`${BASE_URL}/api/audio-nodes`, {
    projectId: 'test-project-id',
    type: 'oscillator',
    position: { x: 100, y: 100 },
    data: { frequency: 440, type: 'sine' },
  });
  
  check(nodeResponse, {
    'audio node created successfully': (r) => r.status === 201,
    'audio node creation time < 150ms': (r) => r.timings.duration < 150,
  });
}

function generateTestNodes(count) {
  const nodes = [];
  for (let i = 0; i < count; i++) {
    nodes.push({
      id: `node-${i}`,
      type: 'oscillator',
      position: { x: i * 100, y: 100 },
      data: { frequency: 440 + i * 10, type: 'sine' },
    });
  }
  return nodes;
}

function generateTestEdges(count) {
  const edges = [];
  for (let i = 0; i < count - 1; i++) {
    edges.push({
      id: `edge-${i}`,
      source: `node-${i}`,
      target: `node-${i + 1}`,
      sourceHandle: 'output',
      targetHandle: 'input',
    });
  }
  return edges;
}

export function handleSummary(data) {
  return {
    'performance-results.json': JSON.stringify(data, null, 2),
    'performance-results.html': generateHTMLReport(data),
  };
}

function generateHTMLReport(data) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Performance Test Results</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .metric { margin: 10px 0; padding: 10px; border: 1px solid #ccc; }
        .pass { background-color: #d4edda; }
        .fail { background-color: #f8d7da; }
      </style>
    </head>
    <body>
      <h1>Performance Test Results</h1>
      <div class="metric ${data.metrics.audio_latency_acceptable.rate > 0.95 ? 'pass' : 'fail'}">
        <h3>Audio Latency</h3>
        <p>Acceptable Rate: ${(data.metrics.audio_latency_acceptable.rate * 100).toFixed(2)}%</p>
      </div>
      <div class="metric ${data.metrics.collaboration_sync_acceptable.rate > 0.95 ? 'pass' : 'fail'}">
        <h3>Collaboration Sync</h3>
        <p>Acceptable Rate: ${(data.metrics.collaboration_sync_acceptable.rate * 100).toFixed(2)}%</p>
      </div>
      <div class="metric ${data.metrics.http_req_duration.p95 < 200 ? 'pass' : 'fail'}">
        <h3>HTTP Request Duration</h3>
        <p>95th Percentile: ${data.metrics.http_req_duration.p95.toFixed(2)}ms</p>
      </div>
    </body>
    </html>
  `;
}
