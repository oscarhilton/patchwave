import { PrismaClient } from "../../generated/prisma";
import { config } from "./config";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: config.database.logLevel as any,
    datasources: {
      db: {
        url: config.database.url,
      },
    },
  });

if (!config.app.isProduction) globalForPrisma.prisma = prisma;
