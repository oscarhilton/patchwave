import { prisma } from "./prisma";

export async function testDatabaseConnection() {
  try {
    await prisma.$connect();
    console.log("✅ Database connection successful");
    return true;
  } catch (error) {
    console.error("❌ Database connection failed:", error);
    return false;
  }
}

export async function testUserCRUD() {
  try {
    // Create a test user
    const user = await prisma.user.create({
      data: {
        email: "test@patchwave.com",
        username: "testuser",
        displayName: "Test User",
        preferences: {
          theme: "dark",
          language: "en",
          defaultBPM: 120,
          autoSave: true,
          snapToGrid: true,
          gridSize: 20,
          audioLatency: "low",
          visualQuality: "high",
          notifications: {
            email: true,
            push: true,
            collaboration: true,
            exports: true,
          },
        },
        subscription: {
          plan: "free",
          status: "active",
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          cancelAtPeriodEnd: false,
        },
      },
    });

    console.log("✅ User created:", user.id);

    // Read the user
    const foundUser = await prisma.user.findUnique({
      where: { id: user.id },
    });

    if (!foundUser) {
      throw new Error("User not found after creation");
    }

    console.log("✅ User read successfully");

    // Update the user
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        displayName: "Updated Test User",
        lastLoginAt: new Date(),
      },
    });

    console.log("✅ User updated successfully");

    // Delete the user
    await prisma.user.delete({
      where: { id: user.id },
    });

    console.log("✅ User deleted successfully");

    return true;
  } catch (error) {
    console.error("❌ User CRUD test failed:", error);
    return false;
  }
}

export async function testGraphCRUD() {
  try {
    // Create a test user first
    const user = await prisma.user.create({
      data: {
        email: "graphtest@patchwave.com",
        username: "graphtest",
        displayName: "Graph Test User",
        preferences: {},
        subscription: {
          plan: "free",
          status: "active",
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          cancelAtPeriodEnd: false,
        },
      },
    });

    // Create a test graph
    const graph = await prisma.graph.create({
      data: {
        ownerId: user.id,
        name: "Test Graph",
        description: "A test graph for CRUD operations",
        nodes: [
          {
            id: "node-1",
            type: "oscillator",
            position: { x: 100, y: 100 },
            size: { width: 120, height: 80 },
            params: { frequency: 440, waveform: "sine" },
            inputs: [],
            outputs: ["output-1"],
            metadata: { label: "Test Oscillator", color: "#3B82F6" },
          },
        ],
        edges: [],
        meta: {
          bpm: 120,
          transportState: "stopped",
          timeSignature: [4, 4],
          key: "C",
          scale: "major",
          isPublic: false,
          tags: ["test"],
        },
        permissions: {
          ownerId: user.id,
          collaborators: [],
          isPublic: false,
          allowCopy: true,
          allowExport: true,
        },
      },
    });

    console.log("✅ Graph created:", graph.id);

    // Read the graph
    const foundGraph = await prisma.graph.findUnique({
      where: { id: graph.id },
      include: {
        // owner: true, // This field doesn't exist in the schema
      },
    });

    if (!foundGraph) {
      throw new Error("Graph not found after creation");
    }

    console.log("✅ Graph read successfully");

    // Update the graph
    const updatedGraph = await prisma.graph.update({
      where: { id: graph.id },
      data: {
        name: "Updated Test Graph",
        version: { increment: 1 },
      },
    });

    console.log("✅ Graph updated successfully");

    // Test collaboration
    const collaborator = await prisma.graphCollaborator.create({
      data: {
        graphId: graph.id,
        userId: user.id,
        role: "editor",
        addedBy: user.id,
      },
    });

    console.log("✅ Collaboration created:", collaborator.id);

    // Clean up
    await prisma.graphCollaborator.deleteMany({
      where: { graphId: graph.id },
    });

    await prisma.graph.delete({
      where: { id: graph.id },
    });

    await prisma.user.delete({
      where: { id: user.id },
    });

    console.log("✅ Graph CRUD test completed successfully");

    return true;
  } catch (error) {
    console.error("❌ Graph CRUD test failed:", error);
    return false;
  }
}

export async function runAllTests() {
  console.log("🧪 Running database tests...");

  const connectionTest = await testDatabaseConnection();
  if (!connectionTest) return false;

  const userTest = await testUserCRUD();
  if (!userTest) return false;

  const graphTest = await testGraphCRUD();
  if (!graphTest) return false;

  console.log("🎉 All database tests passed!");
  return true;
}
