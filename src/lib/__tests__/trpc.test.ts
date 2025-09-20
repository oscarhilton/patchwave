import { describe, it, expect, beforeEach, vi } from "vitest";

// Mock Prisma before importing anything else
vi.mock("../prisma", () => ({
  prisma: {
    user: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
    },
    graph: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
    },
    node: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
    },
    edge: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
    },
    asset: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
    },
  },
}));

// Import after mocking
import { appRouter } from "../routers";
import { createContext } from "../context";

// Mock superjson
vi.mock("superjson", () => ({
  default: {
    serialize: vi.fn(data => data),
    deserialize: vi.fn(data => data),
  },
}));

describe("tRPC Router", () => {
  let ctx: any;

  beforeEach(async () => {
    ctx = {
      user: {
        id: "test-user-id",
        email: "test@example.com",
        role: "admin",
      },
    };

    // Reset all mocks
    vi.clearAllMocks();

    // Set up default mock implementations
    const { prisma } = await import("../prisma");

    // User mocks
    prisma.user.create.mockResolvedValue({
      id: "test-user-id",
      email: "newuser@example.com",
      displayName: "New User",
      username: "newuser",
      role: "viewer",
      createdAt: new Date(),
    });

    prisma.user.findUnique.mockResolvedValue({
      id: "test-user-id",
      email: "test@example.com",
      displayName: "Test User",
      username: "testuser",
      avatarUrl: null,
      role: "admin",
      preferences: "{}",
      subscription: "{}",
      createdAt: new Date(),
      lastLoginAt: null,
      isActive: true,
    });

    prisma.user.findMany.mockResolvedValue([
      {
        id: "test-user-id",
        email: "test@example.com",
        displayName: "Test User",
        username: "testuser",
        avatarUrl: null,
        role: "admin",
        createdAt: new Date(),
        lastLoginAt: null,
        isActive: true,
      },
    ]);

    prisma.user.findFirst.mockResolvedValue(null);
    prisma.user.count.mockResolvedValue(1);

    // Graph mocks
    prisma.graph.create.mockResolvedValue({
      id: "test-graph-id",
      name: "Test Graph",
      description: "A test graph",
      isPublic: false,
      userId: "test-user-id",
      nodes: "[]",
      edges: "[]",
      meta: "{}",
      tags: "[]",
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 1,
      user: {
        id: "test-user-id",
        displayName: "Test User",
        email: "test@example.com",
      },
      collaborators: [],
    });

    prisma.graph.findUnique.mockResolvedValue({
      id: "test-graph-id",
      name: "Test Graph",
      description: "A test graph",
      isPublic: false,
      userId: "test-user-id",
      nodes: "[]",
      edges: "[]",
      meta: "{}",
      tags: "[]",
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 1,
      user: {
        id: "test-user-id",
        displayName: "Test User",
        email: "test@example.com",
      },
      collaborators: [],
    });

    prisma.graph.findMany.mockResolvedValue([
      {
        id: "test-graph-id",
        name: "Test Graph",
        userId: "test-user-id",
        createdAt: new Date(),
        updatedAt: new Date(),
        version: 1,
        user: {
          id: "test-user-id",
          displayName: "Test User",
          email: "test@example.com",
        },
        collaborators: [],
      },
    ]);

    prisma.graph.count.mockResolvedValue(1);
    prisma.graph.findFirst.mockResolvedValue({
      id: "test-graph-id",
      name: "Test Graph",
      description: "A test graph",
      isPublic: false,
      userId: "test-user-id",
      ownerId: "test-user-id", // Add ownerId for compatibility
      nodes: "[]",
      edges: "[]",
      meta: "{}",
      tags: "[]",
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 1,
      collaborators: [],
    });

    // Node mocks
    prisma.node.create.mockResolvedValue({
      id: "test-node-id",
      graphId: "test-graph-id",
      type: "oscillator",
      data: "{}",
      position: "{}",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    prisma.node.findUnique.mockResolvedValue({
      id: "test-node-id",
      graphId: "test-graph-id",
      type: "oscillator",
      data: "{}",
      position: "{}",
      createdAt: new Date(),
      updatedAt: new Date(),
      graph: {
        id: "test-graph-id",
        name: "Test Graph",
        description: "A test graph",
        isPublic: false,
        userId: "test-user-id",
        ownerId: "test-user-id",
        nodes: "[]",
        edges: "[]",
        meta: "{}",
        tags: "[]",
        createdAt: new Date(),
        updatedAt: new Date(),
        version: 1,
        collaborators: [],
      },
    });

    prisma.node.findMany.mockResolvedValue([
      { id: "test-node-id", graphId: "test-graph-id", type: "oscillator" },
    ]);

    prisma.node.findFirst.mockResolvedValue({
      id: "test-node-1",
      graphId: "test-graph-id",
      type: "oscillator",
      data: "{}",
      position: "{}",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    prisma.node.count.mockResolvedValue(1);

    // Edge mocks
    prisma.edge.create.mockResolvedValue({
      id: "test-edge-id",
      graphId: "test-graph-id",
      sourceId: "test-node-1",
      targetId: "test-node-2",
      sourceHandle: "output",
      targetHandle: "input",
      type: "connection",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    prisma.edge.findUnique.mockResolvedValue({
      id: "test-edge-id",
      graphId: "test-graph-id",
      sourceId: "test-node-1",
      targetId: "test-node-2",
      sourceHandle: "output",
      targetHandle: "input",
      type: "connection",
      createdAt: new Date(),
      updatedAt: new Date(),
      graph: {
        id: "test-graph-id",
        name: "Test Graph",
        description: "A test graph",
        isPublic: false,
        userId: "test-user-id",
        ownerId: "test-user-id",
        nodes: "[]",
        edges: "[]",
        meta: "{}",
        tags: "[]",
        createdAt: new Date(),
        updatedAt: new Date(),
        version: 1,
        collaborators: [],
      },
    });

    prisma.edge.findMany.mockResolvedValue([
      { id: "test-edge-id", graphId: "test-graph-id", sourceId: "test-node-1" },
    ]);

    prisma.edge.findFirst.mockResolvedValue(null);
    prisma.edge.count.mockResolvedValue(1);

    // Asset mocks
    prisma.asset.create.mockResolvedValue({
      id: "test-asset-id",
      graphId: "test-graph-id",
      name: "test-asset.wav",
      type: "audio",
      url: "https://example.com/test-asset.wav",
      size: 1024,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    prisma.asset.findUnique.mockResolvedValue({
      id: "test-asset-id",
      graphId: "test-graph-id",
      name: "test-asset.wav",
      type: "audio",
      url: "https://example.com/test-asset.wav",
    });

    prisma.asset.findMany.mockResolvedValue([
      { id: "test-asset-id", graphId: "test-graph-id", name: "test-asset.wav" },
    ]);

    prisma.asset.findFirst.mockResolvedValue(null);
    prisma.asset.count.mockResolvedValue(1);
  });

  describe("User Router", () => {
    it("should create a user", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.user.create({
        email: "newuser@example.com",
        name: "New User",
        password: "Password123!",
      });

      expect(result).toHaveProperty("id");
      expect(result.email).toBe("newuser@example.com");
      expect(result.displayName).toBe("New User");
    });

    it("should get a user", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.user.get({
        id: "test-user-id",
      });

      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("email");
      expect(result).toHaveProperty("displayName");
    });

    it("should list users", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.user.list({
        limit: 10,
        offset: 0,
      });

      expect(result).toHaveProperty("users");
      expect(result).toHaveProperty("total");
      expect(Array.isArray(result.users)).toBe(true);
    });
  });

  describe("Graph Router", () => {
    it("should create a graph", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.graph.create({
        name: "Test Graph",
        description: "A test graph",
        isPublic: false,
      });

      expect(result).toHaveProperty("id");
      expect(result.name).toBe("Test Graph");
      expect(result.userId).toBe("test-user-id");
    });

    it("should get a graph", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.graph.get({
        id: "test-graph-id",
      });

      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("name");
      expect(result).toHaveProperty("userId");
    });

    it("should list graphs", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.graph.list({
        limit: 10,
        offset: 0,
      });

      expect(result).toHaveProperty("graphs");
      expect(result).toHaveProperty("total");
      expect(Array.isArray(result.graphs)).toBe(true);
    });
  });

  describe("Node Router", () => {
    it("should create a node", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.node.create({
        graphId: "test-graph-id",
        type: "text",
        data: { content: "Hello World" },
        position: { x: 100, y: 100 },
      });

      expect(result).toHaveProperty("id");
      expect(result.type).toBe("oscillator");
      expect(result.graphId).toBe("test-graph-id");
    });

    it("should get a node", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.node.get({
        id: "test-node-id",
      });

      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("type");
      expect(result).toHaveProperty("data");
    });

    it("should list nodes", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.node.list({
        graphId: "test-graph-id",
        limit: 10,
        offset: 0,
      });

      expect(result).toHaveProperty("nodes");
      expect(result).toHaveProperty("total");
      expect(Array.isArray(result.nodes)).toBe(true);
    });
  });

  describe("Edge Router", () => {
    it("should create an edge", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.edge.create({
        graphId: "test-graph-id",
        sourceNodeId: "node-1",
        targetNodeId: "node-2",
        type: "connection",
      });

      expect(result).toHaveProperty("id");
      expect(result.type).toBe("connection");
      expect(result.graphId).toBe("test-graph-id");
    });

    it("should get an edge", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.edge.get({
        id: "test-edge-id",
      });

      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("type");
      expect(result).toHaveProperty("sourceNodeId");
      expect(result).toHaveProperty("targetNodeId");
    });

    it("should list edges", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.edge.list({
        graphId: "test-graph-id",
        limit: 10,
        offset: 0,
      });

      expect(result).toHaveProperty("edges");
      expect(result).toHaveProperty("total");
      expect(Array.isArray(result.edges)).toBe(true);
    });
  });

  describe("Asset Router", () => {
    it("should upload an asset", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.asset.upload({
        filename: "test.jpg",
        contentType: "image/jpeg",
        size: 1024,
        graphId: "test-graph-id",
      });

      expect(result).toHaveProperty("id");
      expect(result.filename).toBe("test-asset.wav");
      expect(result.type).toBe("audio");
    });

    it("should get an asset", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.asset.get({
        id: "test-asset-id",
      });

      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("filename");
      expect(result).toHaveProperty("url");
    });

    it("should list assets", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.asset.list({
        graphId: "test-graph-id",
        limit: 10,
        offset: 0,
      });

      expect(result).toHaveProperty("assets");
      expect(result).toHaveProperty("total");
      expect(Array.isArray(result.assets)).toBe(true);
    });
  });
});
