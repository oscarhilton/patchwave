import { PrismaClient } from "../generated/prisma";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // Create sample users
  const user1 = await prisma.user.upsert({
    where: { email: "alice@patchwave.com" },
    update: {},
    create: {
      email: "alice@patchwave.com",
      username: "alice",
      displayName: "Alice Johnson",
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=alice",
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
        plan: "pro",
        status: "active",
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        cancelAtPeriodEnd: false,
      },
      lastLoginAt: new Date(),
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: "bob@patchwave.com" },
    update: {},
    create: {
      email: "bob@patchwave.com",
      username: "bob",
      displayName: "Bob Smith",
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=bob",
      preferences: {
        theme: "light",
        language: "en",
        defaultBPM: 140,
        autoSave: true,
        snapToGrid: false,
        gridSize: 25,
        audioLatency: "medium",
        visualQuality: "medium",
        notifications: {
          email: false,
          push: true,
          collaboration: true,
          exports: false,
        },
      },
      subscription: {
        plan: "free",
        status: "active",
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
        cancelAtPeriodEnd: false,
      },
      lastLoginAt: new Date(),
    },
  });

  console.log("✅ Created users:", {
    user1: user1.username,
    user2: user2.username,
  });

  // Create sample graphs
  const graph1 = await prisma.graph.create({
    data: {
      ownerId: user1.id,
      title: "Ambient Soundscape",
      description: "A peaceful ambient composition with evolving textures",
      nodes: [
        {
          id: "node-1",
          type: "oscillator",
          position: { x: 100, y: 100 },
          size: { width: 120, height: 80 },
          params: {
            frequency: 440,
            waveform: "sine",
            gain: 0.5,
          },
          inputs: [],
          outputs: ["output-1"],
          metadata: {
            label: "Main Oscillator",
            color: "#3B82F6",
            isCollapsed: false,
            notes: "Primary sound source",
            tags: ["oscillator", "sine"],
          },
        },
        {
          id: "node-2",
          type: "filter",
          position: { x: 300, y: 100 },
          size: { width: 120, height: 80 },
          params: {
            type: "lowpass",
            frequency: 1000,
            resonance: 0.5,
          },
          inputs: ["input-1"],
          outputs: ["output-1"],
          metadata: {
            label: "Low Pass Filter",
            color: "#10B981",
            isCollapsed: false,
            notes: "Smooths the sound",
            tags: ["filter", "lowpass"],
          },
        },
        {
          id: "node-3",
          type: "reverb",
          position: { x: 500, y: 100 },
          size: { width: 120, height: 80 },
          params: {
            roomSize: 0.8,
            dampening: 0.5,
            wet: 0.3,
          },
          inputs: ["input-1"],
          outputs: ["output-1"],
          metadata: {
            label: "Reverb",
            color: "#8B5CF6",
            isCollapsed: false,
            notes: "Adds space and depth",
            tags: ["reverb", "spatial"],
          },
        },
        {
          id: "node-4",
          type: "speaker",
          position: { x: 700, y: 100 },
          size: { width: 120, height: 80 },
          params: {
            volume: 0.8,
          },
          inputs: ["input-1"],
          outputs: [],
          metadata: {
            label: "Output",
            color: "#F59E0B",
            isCollapsed: false,
            notes: "Final output",
            tags: ["output", "speaker"],
          },
        },
      ],
      edges: [
        {
          id: "edge-1",
          source: "node-1",
          target: "node-2",
          sourceHandle: "output-1",
          targetHandle: "input-1",
          type: "audio",
          data: {
            gain: 1.0,
            delay: 0,
            enabled: true,
            metadata: {},
          },
          style: {
            color: "#3B82F6",
            width: 2,
            animated: false,
          },
        },
        {
          id: "edge-2",
          source: "node-2",
          target: "node-3",
          sourceHandle: "output-1",
          targetHandle: "input-1",
          type: "audio",
          data: {
            gain: 1.0,
            delay: 0,
            enabled: true,
            metadata: {},
          },
          style: {
            color: "#10B981",
            width: 2,
            animated: false,
          },
        },
        {
          id: "edge-3",
          source: "node-3",
          target: "node-4",
          sourceHandle: "output-1",
          targetHandle: "input-1",
          type: "audio",
          data: {
            gain: 1.0,
            delay: 0,
            enabled: true,
            metadata: {},
          },
          style: {
            color: "#8B5CF6",
            width: 2,
            animated: false,
          },
        },
      ],
      meta: {
        bpm: 60,
        transportState: "stopped",
        timeSignature: [4, 4],
        key: "C",
        scale: "major",
        isPublic: true,
        tags: ["ambient", "experimental", "peaceful"],
        thumbnail: "https://api.dicebear.com/7.x/shapes/svg?seed=ambient",
      },
      permissions: {
        ownerId: user1.id,
        collaborators: [],
        isPublic: true,
        allowCopy: true,
        allowExport: true,
      },
    },
  });

  const graph2 = await prisma.graph.create({
    data: {
      ownerId: user2.id,
      title: "Drum Machine Beat",
      description: "A classic 4/4 drum pattern with kick, snare, and hi-hats",
      nodes: [
        {
          id: "node-1",
          type: "sequencer",
          position: { x: 100, y: 100 },
          size: { width: 200, height: 120 },
          params: {
            steps: 16,
            bpm: 120,
            pattern: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
          },
          inputs: [],
          outputs: ["output-1"],
          metadata: {
            label: "Kick Pattern",
            color: "#EF4444",
            isCollapsed: false,
            notes: "4/4 kick drum pattern",
            tags: ["sequencer", "kick", "drum"],
          },
        },
        {
          id: "node-2",
          type: "sequencer",
          position: { x: 100, y: 250 },
          size: { width: 200, height: 120 },
          params: {
            steps: 16,
            bpm: 120,
            pattern: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
          },
          inputs: [],
          outputs: ["output-1"],
          metadata: {
            label: "Snare Pattern",
            color: "#F97316",
            isCollapsed: false,
            notes: "Snare on 2 and 4",
            tags: ["sequencer", "snare", "drum"],
          },
        },
        {
          id: "node-3",
          type: "sequencer",
          position: { x: 100, y: 400 },
          size: { width: 200, height: 120 },
          params: {
            steps: 16,
            bpm: 120,
            pattern: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          },
          inputs: [],
          outputs: ["output-1"],
          metadata: {
            label: "Hi-Hat Pattern",
            color: "#84CC16",
            isCollapsed: false,
            notes: "Continuous hi-hats",
            tags: ["sequencer", "hihat", "drum"],
          },
        },
        {
          id: "node-4",
          type: "gain",
          position: { x: 400, y: 200 },
          size: { width: 120, height: 80 },
          params: {
            gain: 0.8,
          },
          inputs: ["input-1", "input-2", "input-3"],
          outputs: ["output-1"],
          metadata: {
            label: "Mixer",
            color: "#6366F1",
            isCollapsed: false,
            notes: "Mix all drum sounds",
            tags: ["mixer", "gain"],
          },
        },
        {
          id: "node-5",
          type: "speaker",
          position: { x: 600, y: 200 },
          size: { width: 120, height: 80 },
          params: {
            volume: 0.9,
          },
          inputs: ["input-1"],
          outputs: [],
          metadata: {
            label: "Output",
            color: "#F59E0B",
            isCollapsed: false,
            notes: "Final output",
            tags: ["output", "speaker"],
          },
        },
      ],
      edges: [
        {
          id: "edge-1",
          source: "node-1",
          target: "node-4",
          sourceHandle: "output-1",
          targetHandle: "input-1",
          type: "audio",
          data: {
            gain: 1.0,
            delay: 0,
            enabled: true,
            metadata: {},
          },
          style: {
            color: "#EF4444",
            width: 2,
            animated: false,
          },
        },
        {
          id: "edge-2",
          source: "node-2",
          target: "node-4",
          sourceHandle: "output-1",
          targetHandle: "input-2",
          type: "audio",
          data: {
            gain: 0.8,
            delay: 0,
            enabled: true,
            metadata: {},
          },
          style: {
            color: "#F97316",
            width: 2,
            animated: false,
          },
        },
        {
          id: "edge-3",
          source: "node-3",
          target: "node-4",
          sourceHandle: "output-1",
          targetHandle: "input-3",
          type: "audio",
          data: {
            gain: 0.6,
            delay: 0,
            enabled: true,
            metadata: {},
          },
          style: {
            color: "#84CC16",
            width: 2,
            animated: false,
          },
        },
        {
          id: "edge-4",
          source: "node-4",
          target: "node-5",
          sourceHandle: "output-1",
          targetHandle: "input-1",
          type: "audio",
          data: {
            gain: 1.0,
            delay: 0,
            enabled: true,
            metadata: {},
          },
          style: {
            color: "#6366F1",
            width: 2,
            animated: false,
          },
        },
      ],
      meta: {
        bpm: 120,
        transportState: "stopped",
        timeSignature: [4, 4],
        key: "C",
        scale: "major",
        isPublic: false,
        tags: ["drum", "beat", "electronic"],
        thumbnail: "https://api.dicebear.com/7.x/shapes/svg?seed=drum",
      },
      permissions: {
        ownerId: user2.id,
        collaborators: [
          {
            userId: user1.id,
            role: "editor",
            addedAt: new Date(),
            addedBy: user2.id,
          },
        ],
        isPublic: false,
        allowCopy: true,
        allowExport: true,
      },
    },
  });

  console.log("✅ Created graphs:", {
    graph1: graph1.title,
    graph2: graph2.title,
  });

  // Create collaboration relationship
  await prisma.graphCollaborator.create({
    data: {
      graphId: graph2.id,
      userId: user1.id,
      role: "editor",
      addedBy: user2.id,
    },
  });

  console.log("✅ Created collaboration relationship");

  // Create sample assets
  const asset1 = await prisma.asset.create({
    data: {
      ownerId: user1.id,
      filename: "ambient-pad.wav",
      contentType: "audio/wav",
      sizeBytes: BigInt(2048000), // 2MB
      s3Key: "users/alice/assets/ambient-pad.wav",
      s3Bucket: "patchwave-uploads",
      isPublic: false,
    },
  });

  const asset2 = await prisma.asset.create({
    data: {
      ownerId: user2.id,
      filename: "kick-drum.wav",
      contentType: "audio/wav",
      sizeBytes: BigInt(512000), // 512KB
      s3Key: "users/bob/assets/kick-drum.wav",
      s3Bucket: "patchwave-uploads",
      isPublic: true,
    },
  });

  console.log("✅ Created assets:", {
    asset1: asset1.filename,
    asset2: asset2.filename,
  });

  // Create sample export jobs
  const exportJob1 = await prisma.exportJob.create({
    data: {
      graphId: graph1.id,
      userId: user1.id,
      status: "completed",
      format: "wav",
      quality: "high",
      s3Key: "exports/alice/ambient-soundscape.wav",
      completedAt: new Date(),
    },
  });

  const exportJob2 = await prisma.exportJob.create({
    data: {
      graphId: graph2.id,
      userId: user2.id,
      status: "processing",
      format: "mp3",
      quality: "medium",
    },
  });

  console.log("✅ Created export jobs:", {
    exportJob1: exportJob1.status,
    exportJob2: exportJob2.status,
  });

  console.log("🎉 Database seed completed successfully!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async e => {
    console.error("❌ Error during seed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
