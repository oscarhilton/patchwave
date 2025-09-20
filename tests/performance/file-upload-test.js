// File Upload Performance Testing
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
  duration: "20m", // 20 minutes
  thresholds: {
    http_req_duration: ["p(95)<5000"], // Longer threshold for file uploads
    http_req_failed: ["rate<0.15"], // Allow higher failure rate for file uploads
  },
};

// File upload test scenarios
const fileUploadScenarios = [
  { type: "small_file", weight: 0.4, size: 1024 }, // 1KB
  { type: "medium_file", weight: 0.3, size: 1024 * 100 }, // 100KB
  { type: "large_file", weight: 0.2, size: 1024 * 1024 }, // 1MB
  { type: "very_large_file", weight: 0.1, size: 1024 * 1024 * 10 }, // 10MB
];

// File types to test
const fileTypes = [
  { type: "audio/wav", extension: ".wav" },
  { type: "audio/mp3", extension: ".mp3" },
  { type: "audio/flac", extension: ".flac" },
  { type: "application/json", extension: ".json" },
  { type: "text/plain", extension: ".txt" },
  { type: "image/png", extension: ".png" },
  { type: "image/jpeg", extension: ".jpg" },
];

let authTokens = [];

export function setup() {
  console.log("Setting up file upload performance test...");

  // Create test users
  for (let i = 0; i < 5; i++) {
    const userData = {
      email: `upload_test_${i}@example.com`,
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

  console.log(`Setup ${authTokens.length} users for file upload testing`);
  return { tokens: authTokens };
}

export default function (data) {
  const token = data.tokens[Math.floor(Math.random() * data.tokens.length)];

  // Test file upload operations
  testFileUpload(token);
  testConcurrentUploads(token);
  testUploadProgress(token);
  testUploadValidation(token);

  sleep(Math.random() * 3 + 2); // Sleep between 2-5 seconds
}

function testFileUpload(token) {
  // Select file upload scenario based on weight
  const random = Math.random();
  let cumulativeWeight = 0;
  let selectedScenario = fileUploadScenarios[0];

  for (const scenario of fileUploadScenarios) {
    cumulativeWeight += scenario.weight;
    if (random <= cumulativeWeight) {
      selectedScenario = scenario;
      break;
    }
  }

  // Select file type
  const fileType = fileTypes[Math.floor(Math.random() * fileTypes.length)];

  // Generate test file data
  const fileData = generateTestFile(selectedScenario.size, fileType);

  // Test file upload
  const uploadData = {
    name: `test_file_${Date.now()}${fileType.extension}`,
    type: fileType.type,
    size: selectedScenario.size,
    data: fileData,
    metadata: {
      testType: "performance_test",
      scenario: selectedScenario.type,
      timestamp: Date.now(),
    },
  };

  const response = makeAuthenticatedRequest(
    `${API_BASE}/files/upload`,
    uploadData,
    token
  );

  check(response, {
    [`file upload succeeds - ${selectedScenario.type} (${selectedScenario.size} bytes)`]:
      r => r.status === 200,
    [`file upload response time < ${getMaxUploadTime(selectedScenario.size)}ms - ${selectedScenario.type}`]:
      r => {
        const maxTime = getMaxUploadTime(selectedScenario.size);
        return r.timings.duration < maxTime;
      },
    [`file upload returns file info - ${selectedScenario.type}`]: r => {
      try {
        const data = JSON.parse(r.body);
        return data.fileId && data.url;
      } catch {
        return false;
      }
    },
  });
}

function generateTestFile(size, fileType) {
  // Generate test file data based on type and size
  switch (fileType.type) {
    case "audio/wav":
      return generateWavFile(size);
    case "audio/mp3":
      return generateMp3File(size);
    case "application/json":
      return generateJsonFile(size);
    case "text/plain":
      return generateTextFile(size);
    case "image/png":
      return generateImageFile(size, "png");
    case "image/jpeg":
      return generateImageFile(size, "jpeg");
    default:
      return generateBinaryFile(size);
  }
}

function generateWavFile(size) {
  // Generate WAV file header + audio data
  const headerSize = 44; // Standard WAV header size
  const audioDataSize = Math.max(size - headerSize, 0);

  return {
    header: {
      chunkId: "RIFF",
      chunkSize: size - 8,
      format: "WAVE",
      subchunk1Id: "fmt ",
      subchunk1Size: 16,
      audioFormat: 1, // PCM
      numChannels: 2,
      sampleRate: 44100,
      byteRate: 176400,
      blockAlign: 4,
      bitsPerSample: 16,
      subchunk2Id: "data",
      subchunk2Size: audioDataSize,
    },
    data: Array.from(
      { length: Math.floor(audioDataSize / 2) },
      () => Math.floor(Math.random() * 65536) - 32768
    ),
  };
}

function generateMp3File(size) {
  // Generate MP3-like data (simplified)
  return Array.from({ length: size }, () => Math.floor(Math.random() * 256));
}

function generateJsonFile(size) {
  // Generate JSON data
  const jsonData = {
    testType: "performance_test",
    timestamp: Date.now(),
    data: Array.from({ length: Math.floor(size / 50) }, (_, i) => ({
      id: i,
      value: Math.random(),
      description: `Test data item ${i}`,
    })),
  };

  return JSON.stringify(jsonData);
}

function generateTextFile(size) {
  // Generate text data
  const text = "This is a test file for performance testing. ".repeat(
    Math.floor(size / 50)
  );
  return text.substring(0, size);
}

function generateImageFile(size, format) {
  // Generate image-like data (simplified)
  return {
    format: format,
    width: 1920,
    height: Math.floor(size / (1920 * 4)), // Assuming RGBA
    data: Array.from({ length: Math.min(size, 1920 * 1080 * 4) }, () =>
      Math.floor(Math.random() * 256)
    ),
  };
}

function generateBinaryFile(size) {
  // Generate binary data
  return Array.from({ length: size }, () => Math.floor(Math.random() * 256));
}

function getMaxUploadTime(fileSize) {
  // Calculate maximum acceptable upload time based on file size
  if (fileSize <= 1024) return 1000; // 1KB - 1 second
  if (fileSize <= 1024 * 100) return 3000; // 100KB - 3 seconds
  if (fileSize <= 1024 * 1024) return 10000; // 1MB - 10 seconds
  if (fileSize <= 1024 * 1024 * 10) return 30000; // 10MB - 30 seconds
  return 60000; // >10MB - 60 seconds
}

function testConcurrentUploads(token) {
  // Test concurrent file uploads
  if (Math.random() < 0.2) {
    // 20% chance
    const concurrentUploads = Array.from({ length: 5 }, (_, i) => {
      const fileType = fileTypes[Math.floor(Math.random() * fileTypes.length)];
      const fileSize = 1024 * 10; // 10KB files for concurrent test

      return {
        name: `concurrent_file_${i}_${Date.now()}${fileType.extension}`,
        type: fileType.type,
        size: fileSize,
        data: generateTestFile(fileSize, fileType),
        metadata: {
          testType: "concurrent_upload",
          index: i,
          timestamp: Date.now(),
        },
      };
    });

    // Execute concurrent uploads
    const responses = concurrentUploads.map(uploadData =>
      makeAuthenticatedRequest(`${API_BASE}/files/upload`, uploadData, token)
    );

    responses.forEach((response, index) => {
      check(response, {
        [`concurrent upload ${index} succeeds`]: r => r.status === 200,
        [`concurrent upload ${index} response time < 5000ms`]: r =>
          r.timings.duration < 5000,
      });
    });
  }
}

function testUploadProgress(token) {
  // Test upload progress tracking
  if (Math.random() < 0.1) {
    // 10% chance
    const fileType = fileTypes[Math.floor(Math.random() * fileTypes.length)];
    const fileSize = 1024 * 1024; // 1MB file for progress test

    const uploadData = {
      name: `progress_test_${Date.now()}${fileType.extension}`,
      type: fileType.type,
      size: fileSize,
      data: generateTestFile(fileSize, fileType),
      metadata: {
        testType: "upload_progress",
        timestamp: Date.now(),
      },
      trackProgress: true,
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/files/upload`,
      uploadData,
      token
    );

    check(response, {
      "upload with progress tracking succeeds": r => r.status === 200,
      "upload progress response time < 15000ms": r =>
        r.timings.duration < 15000,
      "upload returns progress info": r => {
        try {
          const data = JSON.parse(r.body);
          return data.uploadId && data.progressUrl;
        } catch {
          return false;
        }
      },
    });

    // Test progress endpoint
    if (response.status === 200) {
      const uploadInfo = JSON.parse(response.body);
      const progressResponse = makeAuthenticatedRequest(
        `${API_BASE}/files/upload/${uploadInfo.uploadId}/progress`,
        null,
        token
      );

      check(progressResponse, {
        "upload progress endpoint responds": r => r.status === 200,
        "upload progress response time < 200ms": r => r.timings.duration < 200,
      });
    }
  }
}

function testUploadValidation(token) {
  // Test file upload validation
  if (Math.random() < 0.15) {
    // 15% chance
    const validationTests = [
      {
        name: "invalid_file_type.txt",
        type: "text/plain",
        size: 1024,
        data: generateTextFile(1024),
        expectedError: "invalid_file_type",
        description: "invalid file type",
      },
      {
        name: "too_large_file.wav",
        type: "audio/wav",
        size: 1024 * 1024 * 100, // 100MB (assuming limit is 50MB)
        data: generateWavFile(1024 * 1024 * 100),
        expectedError: "file_too_large",
        description: "file too large",
      },
      {
        name: "empty_file.txt",
        type: "text/plain",
        size: 0,
        data: "",
        expectedError: "empty_file",
        description: "empty file",
      },
      {
        name: "malicious_file.exe",
        type: "application/x-executable",
        size: 1024,
        data: generateBinaryFile(1024),
        expectedError: "unsupported_file_type",
        description: "malicious file type",
      },
    ];

    const test =
      validationTests[Math.floor(Math.random() * validationTests.length)];
    const uploadData = {
      name: test.name,
      type: test.type,
      size: test.size,
      data: test.data,
      metadata: {
        testType: "validation_test",
        expectedError: test.expectedError,
        timestamp: Date.now(),
      },
    };

    const response = makeAuthenticatedRequest(
      `${API_BASE}/files/upload`,
      uploadData,
      token
    );

    check(response, {
      [`upload validation - ${test.description}`]: r => r.status === 400,
      [`upload validation response time < 500ms - ${test.description}`]: r =>
        r.timings.duration < 500,
      [`upload validation returns error - ${test.description}`]: r => {
        try {
          const data = JSON.parse(r.body);
          return data.error && data.error.includes(test.expectedError);
        } catch {
          return false;
        }
      },
    });
  }
}

// Additional file upload testing functions
export function testUploadResume(token) {
  // Test upload resume functionality
  if (Math.random() < 0.05) {
    // 5% chance
    const fileType = fileTypes[Math.floor(Math.random() * fileTypes.length)];
    const fileSize = 1024 * 1024 * 5; // 5MB file for resume test

    // Start upload
    const uploadData = {
      name: `resume_test_${Date.now()}${fileType.extension}`,
      type: fileType.type,
      size: fileSize,
      data: generateTestFile(fileSize, fileType),
      metadata: {
        testType: "upload_resume",
        timestamp: Date.now(),
      },
    };

    const startResponse = makeAuthenticatedRequest(
      `${API_BASE}/files/upload/start`,
      uploadData,
      token
    );

    if (startResponse.status === 200) {
      const uploadInfo = JSON.parse(startResponse.body);

      // Simulate interruption and resume
      const resumeData = {
        uploadId: uploadInfo.uploadId,
        resumeFrom: Math.floor(fileSize / 2), // Resume from middle
        remainingData: generateTestFile(Math.floor(fileSize / 2), fileType),
      };

      const resumeResponse = makeAuthenticatedRequest(
        `${API_BASE}/files/upload/resume`,
        resumeData,
        token
      );

      check(resumeResponse, {
        "upload resume succeeds": r => r.status === 200,
        "upload resume response time < 10000ms": r =>
          r.timings.duration < 10000,
      });
    }
  }
}

export function testUploadChunking(token) {
  // Test chunked upload functionality
  if (Math.random() < 0.03) {
    // 3% chance
    const fileType = fileTypes[Math.floor(Math.random() * fileTypes.length)];
    const fileSize = 1024 * 1024 * 2; // 2MB file for chunking test
    const chunkSize = 1024 * 100; // 100KB chunks

    const chunks = Math.ceil(fileSize / chunkSize);

    for (let i = 0; i < chunks; i++) {
      const chunkData = {
        uploadId: `chunked_upload_${Date.now()}`,
        chunkIndex: i,
        totalChunks: chunks,
        chunkSize: Math.min(chunkSize, fileSize - i * chunkSize),
        data: generateTestFile(
          Math.min(chunkSize, fileSize - i * chunkSize),
          fileType
        ),
        metadata: {
          testType: "chunked_upload",
          chunk: i,
          timestamp: Date.now(),
        },
      };

      const response = makeAuthenticatedRequest(
        `${API_BASE}/files/upload/chunk`,
        chunkData,
        token
      );

      check(response, {
        [`chunked upload chunk ${i} succeeds`]: r => r.status === 200,
        [`chunked upload chunk ${i} response time < 2000ms`]: r =>
          r.timings.duration < 2000,
      });
    }
  }
}

export function teardown(data) {
  console.log("File upload performance test completed");
  console.log(`File upload tested with ${data.tokens.length} users`);
}
