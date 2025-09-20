#!/usr/bin/env tsx

import { PrismaClient } from "../generated/prisma";
import { runAllTests } from "../src/lib/db-test";

const prisma = new PrismaClient();

async function setupDatabase() {
  console.log("🚀 Setting up Patchwave database...");

  try {
    // Test database connection
    await prisma.$connect();
    console.log("✅ Database connection established");

    // Run database tests
    const testsPassed = await runAllTests();
    if (!testsPassed) {
      throw new Error("Database tests failed");
    }

    console.log("🎉 Database setup completed successfully!");
    console.log("");
    console.log("Next steps:");
    console.log('1. Run "npm run db:seed" to populate with sample data');
    console.log('2. Run "npm run db:studio" to open Prisma Studio');
    console.log('3. Start developing with "npm run dev"');
  } catch (error) {
    console.error("❌ Database setup failed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the setup
setupDatabase();
