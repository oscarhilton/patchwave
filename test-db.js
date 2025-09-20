const { testDatabaseConnection } = require("./src/lib/db-test.ts");

async function test() {
  console.log("🧪 Testing database connection...");
  const result = await testDatabaseConnection();
  if (result) {
    console.log("✅ Database test passed!");
  } else {
    console.log("❌ Database test failed!");
  }
}

test().catch(console.error);
