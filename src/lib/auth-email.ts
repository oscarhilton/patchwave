import { prisma } from "./prisma";
import { emailService, emailUtils } from "./email";
import { config } from "./config";
import bcrypt from "bcryptjs";

/**
 * Authentication email utilities for verification and password reset
 */
export class AuthEmailService {
  private static instance: AuthEmailService;

  static getInstance(): AuthEmailService {
    if (!AuthEmailService.instance) {
      AuthEmailService.instance = new AuthEmailService();
    }
    return AuthEmailService.instance;
  }

  /**
   * Send email verification for new user
   */
  async sendEmailVerification(
    email: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Check if user exists
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        return { success: false, error: "User not found" };
      }

      // Generate verification token
      const token = emailUtils.generateToken();
      const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      // Store verification token
      await prisma.verificationToken.create({
        data: {
          identifier: email,
          token,
          expires,
        },
      });

      // Send verification email
      await emailService.getInstance().sendVerificationEmail(email, token);

      return { success: true };
    } catch (error) {
      console.error("Error sending email verification:", error);
      return { success: false, error: "Failed to send verification email" };
    }
  }

  /**
   * Verify email with token
   */
  async verifyEmail(
    token: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Find verification token
      const verificationToken = await prisma.verificationToken.findUnique({
        where: { token },
      });

      if (!verificationToken) {
        return { success: false, error: "Invalid verification token" };
      }

      // Check if token is expired
      if (verificationToken.expires < new Date()) {
        // Clean up expired token
        await prisma.verificationToken.delete({
          where: { token },
        });
        return { success: false, error: "Verification token has expired" };
      }

      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email: verificationToken.identifier },
      });

      if (!user) {
        return { success: false, error: "User not found" };
      }

      // Mark email as verified (we can add an emailVerified field to User model if needed)
      // For now, we'll just clean up the token and consider it verified
      await prisma.verificationToken.delete({
        where: { token },
      });

      // Send welcome email
      await emailService
        .getInstance()
        .sendWelcomeEmail(user.email, user.displayName);

      return { success: true };
    } catch (error) {
      console.error("Error verifying email:", error);
      return { success: false, error: "Failed to verify email" };
    }
  }

  /**
   * Send password reset email
   */
  async sendPasswordReset(
    email: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Check if user exists
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        // Don't reveal if user exists or not for security
        return { success: true };
      }

      // Generate reset token
      const token = emailUtils.generateToken();
      const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      // Store reset token
      await prisma.verificationToken.create({
        data: {
          identifier: email,
          token,
          expires,
        },
      });

      // Send password reset email
      await emailService.getInstance().sendPasswordResetEmail(email, token);

      return { success: true };
    } catch (error) {
      console.error("Error sending password reset:", error);
      return { success: false, error: "Failed to send password reset email" };
    }
  }

  /**
   * Reset password with token
   */
  async resetPassword(
    token: string,
    newPassword: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Validate password strength
      const passwordValidation = this.validatePasswordStrength(newPassword);
      if (!passwordValidation.isValid) {
        return { success: false, error: passwordValidation.error };
      }

      // Find reset token
      const resetToken = await prisma.verificationToken.findUnique({
        where: { token },
      });

      if (!resetToken) {
        return { success: false, error: "Invalid reset token" };
      }

      // Check if token is expired
      if (resetToken.expires < new Date()) {
        // Clean up expired token
        await prisma.verificationToken.delete({
          where: { token },
        });
        return { success: false, error: "Reset token has expired" };
      }

      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email: resetToken.identifier },
      });

      if (!user) {
        return { success: false, error: "User not found" };
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 12);

      // Update user password
      await prisma.user.update({
        where: { id: user.id },
        data: { password: hashedPassword },
      });

      // Clean up reset token
      await prisma.verificationToken.delete({
        where: { token },
      });

      // Send security alert
      await emailService
        .getInstance()
        .sendSecurityAlert(
          user.email,
          "Password Reset",
          `Your password was successfully reset on ${new Date().toLocaleString()}`
        );

      return { success: true };
    } catch (error) {
      console.error("Error resetting password:", error);
      return { success: false, error: "Failed to reset password" };
    }
  }

  /**
   * Validate password strength
   */
  validatePasswordStrength(password: string): {
    isValid: boolean;
    error?: string;
  } {
    if (password.length < 8) {
      return {
        isValid: false,
        error: "Password must be at least 8 characters long",
      };
    }

    if (password.length > 128) {
      return {
        isValid: false,
        error: "Password must be less than 128 characters",
      };
    }

    // Check for at least one uppercase letter
    if (!/[A-Z]/.test(password)) {
      return {
        isValid: false,
        error: "Password must contain at least one uppercase letter",
      };
    }

    // Check for at least one lowercase letter
    if (!/[a-z]/.test(password)) {
      return {
        isValid: false,
        error: "Password must contain at least one lowercase letter",
      };
    }

    // Check for at least one number
    if (!/\d/.test(password)) {
      return {
        isValid: false,
        error: "Password must contain at least one number",
      };
    }

    // Check for at least one special character
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      return {
        isValid: false,
        error: "Password must contain at least one special character",
      };
    }

    // Check for common passwords
    const commonPasswords = [
      "password",
      "123456",
      "123456789",
      "qwerty",
      "abc123",
      "password123",
      "admin",
      "letmein",
      "welcome",
      "monkey",
    ];

    if (commonPasswords.includes(password.toLowerCase())) {
      return {
        isValid: false,
        error: "Password is too common, please choose a more secure password",
      };
    }

    return { isValid: true };
  }

  /**
   * Clean up expired tokens
   */
  async cleanupExpiredTokens(): Promise<void> {
    try {
      await prisma.verificationToken.deleteMany({
        where: {
          expires: {
            lt: new Date(),
          },
        },
      });
    } catch (error) {
      console.error("Error cleaning up expired tokens:", error);
    }
  }

  /**
   * Check if email is already verified (placeholder for future implementation)
   */
  async isEmailVerified(email: string): Promise<boolean> {
    // For now, we'll consider all emails verified after they complete the verification process
    // In the future, we can add an emailVerified field to the User model
    return true;
  }

  /**
   * Resend verification email
   */
  async resendVerification(
    email: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Clean up any existing verification tokens for this email
      await prisma.verificationToken.deleteMany({
        where: { identifier: email },
      });

      // Send new verification email
      return await this.sendEmailVerification(email);
    } catch (error) {
      console.error("Error resending verification:", error);
      return { success: false, error: "Failed to resend verification email" };
    }
  }
}

// Export singleton instance
export const authEmailService = AuthEmailService.getInstance();

/**
 * Helper functions for authentication
 */
export const authUtils = {
  /**
   * Generate a secure random string
   */
  generateSecureToken(length: number = 32): string {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },

  /**
   * Hash password
   */
  async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 12);
  },

  /**
   * Verify password
   */
  async verifyPassword(
    password: string,
    hashedPassword: string
  ): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
  },

  /**
   * Check if user account is locked
   */
  async isAccountLocked(userId: string): Promise<boolean> {
    // Placeholder for future account lockout implementation
    return false;
  },

  /**
   * Record failed login attempt
   */
  async recordFailedLogin(email: string): Promise<void> {
    // Placeholder for future failed login tracking
    console.log(`Failed login attempt for email: ${email}`);
  },

  /**
   * Record successful login
   */
  async recordSuccessfulLogin(userId: string): Promise<void> {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: { lastLoginAt: new Date() },
      });
    } catch (error) {
      console.error("Error recording successful login:", error);
    }
  },
};
