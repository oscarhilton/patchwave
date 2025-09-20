import { describe, it, expect, beforeEach } from "@jest/globals";
import { appRouter } from "../routers";
import { createContext } from "../context";

describe("tRPC Router", () => {
  let ctx: any;

  beforeEach(() => {
    ctx = {
      user: {
        id: "test-user-id",
        email: "test@example.com",
      },
    };
  });

  describe("User Router", () => {
    it("should create a user", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.user.create({
        email: "newuser@example.com",
        name: "New User",
        password: "password123",
      });

      expect(result).toHaveProperty("id");
      expect(result.email).toBe("newuser@example.com");
      expect(result.name).toBe("New User");
    });

    it("should get a user", async () => {
      const caller = appRouter.createCaller(ctx);

      const result = await caller.user.get({
        id: "test-user-id",
      });

      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("email");
      expect(result).toHaveProperty("name");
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
      expect(result.type).toBe("text");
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
      expect(result.filename).toBe("test.jpg");
      expect(result.contentType).toBe("image/jpeg");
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
