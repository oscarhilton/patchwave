import { describe, it, expect, beforeEach, afterEach } from "@jest/globals";
import { createMocks } from "node-mocks-http";
import { NextRequest } from "next/server";

// Mock the database
jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    project: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    audioNode: {
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    audioEdge: {
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

// Mock authentication
jest.mock("@/lib/auth", () => ({
  getServerSession: jest.fn(),
}));

describe("API Integration Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe("Authentication API", () => {
    it("should handle user registration", async () => {
      const { prisma } = require("@/lib/prisma");
      const { getServerSession } = require("@/lib/auth");

      // Mock successful registration
      prisma.user.create.mockResolvedValue({
        id: "test-user-id",
        email: "test@example.com",
        name: "Test User",
        createdAt: new Date(),
      });

      getServerSession.mockResolvedValue(null);

      // Test registration endpoint
      const { req, res } = createMocks({
        method: "POST",
        body: {
          email: "test@example.com",
          name: "Test User",
          password: "password123",
        },
      });

      // Import and test the registration handler
      const { POST } = await import("@/app/api/auth/register/route");
      const response = await POST(req as NextRequest);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.user).toBeDefined();
      expect(data.user.email).toBe("test@example.com");
    });

    it("should handle user login", async () => {
      const { prisma } = require("@/lib/prisma");
      const { getServerSession } = require("@/lib/auth");

      // Mock user lookup
      prisma.user.findUnique.mockResolvedValue({
        id: "test-user-id",
        email: "test@example.com",
        name: "Test User",
        password: "hashed-password",
      });

      getServerSession.mockResolvedValue({
        user: {
          id: "test-user-id",
          email: "test@example.com",
          name: "Test User",
        },
      });

      const { req, res } = createMocks({
        method: "POST",
        body: {
          email: "test@example.com",
          password: "password123",
        },
      });

      // Test login endpoint
      const { POST } = await import("@/app/api/auth/signin/route");
      const response = await POST(req as NextRequest);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.user).toBeDefined();
    });
  });

  describe("Project API", () => {
    it("should create a new project", async () => {
      const { prisma } = require("@/lib/prisma");
      const { getServerSession } = require("@/lib/auth");

      // Mock authenticated user
      getServerSession.mockResolvedValue({
        user: {
          id: "test-user-id",
          email: "test@example.com",
          name: "Test User",
        },
      });

      // Mock project creation
      prisma.project.create.mockResolvedValue({
        id: "test-project-id",
        name: "Test Project",
        description: "A test project",
        userId: "test-user-id",
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const { req, res } = createMocks({
        method: "POST",
        body: {
          name: "Test Project",
          description: "A test project",
        },
      });

      // Test project creation endpoint
      const { POST } = await import("@/app/api/projects/route");
      const response = await POST(req as NextRequest);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.project).toBeDefined();
      expect(data.project.name).toBe("Test Project");
    });

    it("should get user projects", async () => {
      const { prisma } = require("@/lib/prisma");
      const { getServerSession } = require("@/lib/auth");

      // Mock authenticated user
      getServerSession.mockResolvedValue({
        user: {
          id: "test-user-id",
          email: "test@example.com",
          name: "Test User",
        },
      });

      // Mock projects
      prisma.project.findMany.mockResolvedValue([
        {
          id: "project-1",
          name: "Project 1",
          description: "First project",
          userId: "test-user-id",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: "project-2",
          name: "Project 2",
          description: "Second project",
          userId: "test-user-id",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]);

      const { req, res } = createMocks({
        method: "GET",
      });

      // Test projects endpoint
      const { GET } = await import("@/app/api/projects/route");
      const response = await GET(req as NextRequest);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.projects).toBeDefined();
      expect(data.projects).toHaveLength(2);
    });
  });

  describe("Audio Node API", () => {
    it("should create an audio node", async () => {
      const { prisma } = require("@/lib/prisma");
      const { getServerSession } = require("@/lib/auth");

      // Mock authenticated user
      getServerSession.mockResolvedValue({
        user: {
          id: "test-user-id",
          email: "test@example.com",
          name: "Test User",
        },
      });

      // Mock audio node creation
      prisma.audioNode.create.mockResolvedValue({
        id: "test-node-id",
        projectId: "test-project-id",
        type: "oscillator",
        position: { x: 100, y: 100 },
        data: { frequency: 440, type: "sine" },
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const { req, res } = createMocks({
        method: "POST",
        body: {
          projectId: "test-project-id",
          type: "oscillator",
          position: { x: 100, y: 100 },
          data: { frequency: 440, type: "sine" },
        },
      });

      // Test audio node creation endpoint
      const { POST } = await import("@/app/api/audio-nodes/route");
      const response = await POST(req as NextRequest);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.node).toBeDefined();
      expect(data.node.type).toBe("oscillator");
    });

    it("should update an audio node", async () => {
      const { prisma } = require("@/lib/prisma");
      const { getServerSession } = require("@/lib/auth");

      // Mock authenticated user
      getServerSession.mockResolvedValue({
        user: {
          id: "test-user-id",
          email: "test@example.com",
          name: "Test User",
        },
      });

      // Mock audio node update
      prisma.audioNode.update.mockResolvedValue({
        id: "test-node-id",
        projectId: "test-project-id",
        type: "oscillator",
        position: { x: 200, y: 200 },
        data: { frequency: 880, type: "sine" },
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const { req, res } = createMocks({
        method: "PUT",
        body: {
          position: { x: 200, y: 200 },
          data: { frequency: 880, type: "sine" },
        },
      });

      // Test audio node update endpoint
      const { PUT } = await import("@/app/api/audio-nodes/[id]/route");
      const response = await PUT(req as NextRequest, {
        params: { id: "test-node-id" },
      });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.node).toBeDefined();
      expect(data.node.position.x).toBe(200);
    });
  });

  describe("Error Handling", () => {
    it("should handle authentication errors", async () => {
      const { getServerSession } = require("@/lib/auth");

      // Mock unauthenticated user
      getServerSession.mockResolvedValue(null);

      const { req, res } = createMocks({
        method: "GET",
      });

      // Test protected endpoint
      const { GET } = await import("@/app/api/projects/route");
      const response = await GET(req as NextRequest);

      expect(response.status).toBe(401);
    });

    it("should handle validation errors", async () => {
      const { prisma } = require("@/lib/prisma");
      const { getServerSession } = require("@/lib/auth");

      // Mock authenticated user
      getServerSession.mockResolvedValue({
        user: {
          id: "test-user-id",
          email: "test@example.com",
          name: "Test User",
        },
      });

      const { req, res } = createMocks({
        method: "POST",
        body: {
          // Missing required fields
        },
      });

      // Test project creation with invalid data
      const { POST } = await import("@/app/api/projects/route");
      const response = await POST(req as NextRequest);

      expect(response.status).toBe(400);
    });

    it("should handle database errors", async () => {
      const { prisma } = require("@/lib/prisma");
      const { getServerSession } = require("@/lib/auth");

      // Mock authenticated user
      getServerSession.mockResolvedValue({
        user: {
          id: "test-user-id",
          email: "test@example.com",
          name: "Test User",
        },
      });

      // Mock database error
      prisma.project.create.mockRejectedValue(
        new Error("Database connection failed")
      );

      const { req, res } = createMocks({
        method: "POST",
        body: {
          name: "Test Project",
          description: "A test project",
        },
      });

      // Test project creation with database error
      const { POST } = await import("@/app/api/projects/route");
      const response = await POST(req as NextRequest);

      expect(response.status).toBe(500);
    });
  });
});
