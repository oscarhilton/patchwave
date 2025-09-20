import { describe, it, expect } from "@jest/globals";
import { createUserSchema } from "../schemas/user";
import { createGraphSchema } from "../schemas/graph";
import { createNodeSchema } from "../schemas/node";
import { createEdgeSchema } from "../schemas/edge";
import { uploadAssetSchema } from "../schemas/asset";

describe("Validation Schemas", () => {
  describe("User Schema", () => {
    it("should validate a valid user", () => {
      const validUser = {
        email: "test@example.com",
        name: "Test User",
        password: "password123",
      };

      const result = createUserSchema.safeParse(validUser);
      expect(result.success).toBe(true);
    });

    it("should reject invalid email", () => {
      const invalidUser = {
        email: "invalid-email",
        name: "Test User",
        password: "password123",
      };

      const result = createUserSchema.safeParse(invalidUser);
      expect(result.success).toBe(false);
    });

    it("should reject short password", () => {
      const invalidUser = {
        email: "test@example.com",
        name: "Test User",
        password: "123",
      };

      const result = createUserSchema.safeParse(invalidUser);
      expect(result.success).toBe(false);
    });
  });

  describe("Graph Schema", () => {
    it("should validate a valid graph", () => {
      const validGraph = {
        name: "Test Graph",
        description: "A test graph",
        isPublic: false,
      };

      const result = createGraphSchema.safeParse(validGraph);
      expect(result.success).toBe(true);
    });

    it("should reject empty name", () => {
      const invalidGraph = {
        name: "",
        description: "A test graph",
        isPublic: false,
      };

      const result = createGraphSchema.safeParse(invalidGraph);
      expect(result.success).toBe(false);
    });
  });

  describe("Node Schema", () => {
    it("should validate a valid node", () => {
      const validNode = {
        graphId: "graph_123",
        type: "text",
        data: { content: "Hello World" },
        position: { x: 100, y: 100 },
      };

      const result = createNodeSchema.safeParse(validNode);
      expect(result.success).toBe(true);
    });

    it("should reject missing position", () => {
      const invalidNode = {
        graphId: "graph_123",
        type: "text",
        data: { content: "Hello World" },
      };

      const result = createNodeSchema.safeParse(invalidNode);
      expect(result.success).toBe(false);
    });
  });

  describe("Edge Schema", () => {
    it("should validate a valid edge", () => {
      const validEdge = {
        graphId: "graph_123",
        sourceNodeId: "node_1",
        targetNodeId: "node_2",
        type: "connection",
        data: {},
      };

      const result = createEdgeSchema.safeParse(validEdge);
      expect(result.success).toBe(true);
    });

    it("should reject missing source node", () => {
      const invalidEdge = {
        graphId: "graph_123",
        targetNodeId: "node_2",
        type: "connection",
      };

      const result = createEdgeSchema.safeParse(invalidEdge);
      expect(result.success).toBe(false);
    });
  });

  describe("Asset Schema", () => {
    it("should validate a valid asset", () => {
      const validAsset = {
        filename: "test.jpg",
        contentType: "image/jpeg",
        size: 1024,
        graphId: "graph_123",
      };

      const result = uploadAssetSchema.safeParse(validAsset);
      expect(result.success).toBe(true);
    });

    it("should reject zero size", () => {
      const invalidAsset = {
        filename: "test.jpg",
        contentType: "image/jpeg",
        size: 0,
        graphId: "graph_123",
      };

      const result = uploadAssetSchema.safeParse(invalidAsset);
      expect(result.success).toBe(false);
    });
  });
});
