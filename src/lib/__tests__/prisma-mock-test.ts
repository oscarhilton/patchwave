import { describe, it, expect, vi } from "vitest";

// Mock Prisma
vi.mock("../prisma", () => ({
  prisma: {
    user: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
    },
  },
}));

describe("Prisma Mock Test", () => {
  it("should mock prisma correctly", async () => {
    const { prisma } = await import("../prisma");

    // Set up mock return value
    prisma.user.create.mockResolvedValue({
      id: "test-id",
      name: "Test User",
      email: "test@example.com",
    });

    // Test the mock
    const result = await prisma.user.create({
      data: {
        name: "Test User",
        email: "test@example.com",
      },
    });

    expect(result).toEqual({
      id: "test-id",
      name: "Test User",
      email: "test@example.com",
    });
    expect(prisma.user.create).toHaveBeenCalledWith({
      data: {
        name: "Test User",
        email: "test@example.com",
      },
    });
  });
});
