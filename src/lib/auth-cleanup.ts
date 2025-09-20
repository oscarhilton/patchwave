import { prisma } from "./prisma";
import { authEmailService } from "./auth-email";

/**
 * Authentication cleanup service
 * Handles cleanup of expired tokens and other maintenance tasks
 */
export class AuthCleanupService {
  private static instance: AuthCleanupService;
  private cleanupInterval: NodeJS.Timeout | null = null;

  static getInstance(): AuthCleanupService {
    if (!AuthCleanupService.instance) {
      AuthCleanupService.instance = new AuthCleanupService();
    }
    return AuthCleanupService.instance;
  }

  /**
   * Start automatic cleanup service
   */
  startCleanupService(intervalMinutes: number = 60): void {
    if (this.cleanupInterval) {
      console.warn("Cleanup service is already running");
      return;
    }

    console.log(
      `Starting auth cleanup service (every ${intervalMinutes} minutes)`
    );

    this.cleanupInterval = setInterval(
      async () => {
        try {
          await this.performCleanup();
        } catch (error) {
          console.error("Error during auth cleanup:", error);
        }
      },
      intervalMinutes * 60 * 1000
    );

    // Run initial cleanup
    this.performCleanup();
  }

  /**
   * Stop automatic cleanup service
   */
  stopCleanupService(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      console.log("Auth cleanup service stopped");
    }
  }

  /**
   * Perform cleanup operations
   */
  async performCleanup(): Promise<void> {
    console.log("Starting auth cleanup...");

    try {
      // Clean up expired verification tokens
      const expiredTokens = await prisma.verificationToken.deleteMany({
        where: {
          expires: {
            lt: new Date(),
          },
        },
      });

      if (expiredTokens.count > 0) {
        console.log(
          `Cleaned up ${expiredTokens.count} expired verification tokens`
        );
      }

      // Clean up expired sessions (if needed)
      // This would require adding expiration tracking to sessions
      // For now, NextAuth handles session cleanup

      // Clean up old failed login attempts (if we implement this feature)
      // This would require adding a failed login attempts table

      console.log("Auth cleanup completed successfully");
    } catch (error) {
      console.error("Error during cleanup:", error);
      throw error;
    }
  }

  /**
   * Clean up specific user's expired tokens
   */
  async cleanupUserTokens(email: string): Promise<void> {
    try {
      const deletedTokens = await prisma.verificationToken.deleteMany({
        where: {
          identifier: email,
          expires: {
            lt: new Date(),
          },
        },
      });

      if (deletedTokens.count > 0) {
        console.log(
          `Cleaned up ${deletedTokens.count} expired tokens for ${email}`
        );
      }
    } catch (error) {
      console.error(`Error cleaning up tokens for ${email}:`, error);
      throw error;
    }
  }

  /**
   * Get cleanup statistics
   */
  async getCleanupStats(): Promise<{
    expiredTokens: number;
    totalTokens: number;
    oldestToken?: Date;
  }> {
    try {
      const [expiredTokens, totalTokens, oldestToken] = await Promise.all([
        prisma.verificationToken.count({
          where: {
            expires: {
              lt: new Date(),
            },
          },
        }),
        prisma.verificationToken.count(),
        prisma.verificationToken.findFirst({
          orderBy: { expires: "asc" },
          select: { expires: true },
        }),
      ]);

      return {
        expiredTokens,
        totalTokens,
        oldestToken: oldestToken?.expires,
      };
    } catch (error) {
      console.error("Error getting cleanup stats:", error);
      throw error;
    }
  }

  /**
   * Force cleanup (for manual triggers)
   */
  async forceCleanup(): Promise<void> {
    console.log("Force cleanup triggered");
    await this.performCleanup();
  }
}

// Export singleton instance
export const authCleanupService = AuthCleanupService.getInstance();

/**
 * Initialize cleanup service for production
 */
export function initializeAuthCleanup(): void {
  if (process.env.NODE_ENV === "production") {
    // Run cleanup every hour in production
    authCleanupService.startCleanupService(60);
  } else {
    // Run cleanup every 6 hours in development
    authCleanupService.startCleanupService(360);
  }
}

/**
 * Graceful shutdown
 */
export function shutdownAuthCleanup(): void {
  authCleanupService.stopCleanupService();
}

// Auto-initialize in production
if (process.env.NODE_ENV === "production") {
  initializeAuthCleanup();
}

// Graceful shutdown on process exit
process.on("SIGINT", () => {
  console.log("Received SIGINT, shutting down auth cleanup service...");
  shutdownAuthCleanup();
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("Received SIGTERM, shutting down auth cleanup service...");
  shutdownAuthCleanup();
  process.exit(0);
});
