#!/usr/bin/env node

const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

console.log("🚀 Patchwave Development Setup\n");

// Check if .env exists
const envPath = path.join(process.cwd(), ".env");
const envExamplePath = path.join(process.cwd(), "env.example");

if (!fs.existsSync(envPath) && fs.existsSync(envExamplePath)) {
  console.log("📋 Creating .env file from env.example...");
  fs.copyFileSync(envExamplePath, envPath);
  console.log("✅ .env file created\n");
}

// Check if Redis is running (for enhanced mode)
function checkRedis() {
  return new Promise(resolve => {
    const redis = spawn("redis-cli", ["ping"]);
    redis.on("close", code => {
      resolve(code === 0);
    });
    redis.on("error", () => {
      resolve(false);
    });
  });
}

async function main() {
  const args = process.argv.slice(2);
  const mode = args[0] || "full";

  console.log(`🔧 Starting development in ${mode} mode...\n`);

  let commands = [];

  switch (mode) {
    case "basic":
      commands = [
        { name: "Next.js", cmd: "npm", args: ["run", "dev"] },
        {
          name: "WebSocket Server",
          cmd: "npm",
          args: ["run", "collaboration:server"],
        },
      ];
      break;

    case "enhanced":
      const hasRedis = await checkRedis();
      if (!hasRedis) {
        console.log("⚠️  Redis not detected. Enhanced mode requires Redis.");
        console.log(
          "   Install Redis or use basic mode: npm run dev:setup basic"
        );
        console.log("   Or start Redis: redis-server\n");
      }

      commands = [
        { name: "Next.js", cmd: "npm", args: ["run", "dev"] },
        {
          name: "Enhanced WebSocket Server",
          cmd: "npm",
          args: ["run", "collaboration:enhanced"],
        },
        { name: "Prisma Studio", cmd: "npm", args: ["run", "db:studio"] },
      ];
      break;

    case "full":
    default:
      commands = [
        { name: "Next.js", cmd: "npm", args: ["run", "dev"] },
        {
          name: "WebSocket Server",
          cmd: "npm",
          args: ["run", "collaboration:server"],
        },
        { name: "Prisma Studio", cmd: "npm", args: ["run", "db:studio"] },
      ];
      break;
  }

  console.log("📡 Starting services:");
  commands.forEach((cmd, i) => {
    console.log(`   ${i + 1}. ${cmd.name}`);
  });
  console.log("");

  // Start all processes
  const processes = commands.map(({ name, cmd, args }) => {
    const proc = spawn(cmd, args, {
      stdio: "pipe",
      shell: true,
    });

    proc.stdout.on("data", data => {
      const lines = data.toString().split("\n");
      lines.forEach(line => {
        if (line.trim()) {
          console.log(`[${name}] ${line}`);
        }
      });
    });

    proc.stderr.on("data", data => {
      const lines = data.toString().split("\n");
      lines.forEach(line => {
        if (line.trim()) {
          console.log(`[${name}] ${line}`);
        }
      });
    });

    proc.on("close", code => {
      console.log(`[${name}] Process exited with code ${code}`);
    });

    return proc;
  });

  // Handle cleanup
  process.on("SIGINT", () => {
    console.log("\n🛑 Shutting down development servers...");
    processes.forEach(proc => {
      proc.kill("SIGINT");
    });
    process.exit(0);
  });

  // Keep the script running
  process.on("exit", () => {
    processes.forEach(proc => {
      if (!proc.killed) {
        proc.kill();
      }
    });
  });
}

main().catch(console.error);
