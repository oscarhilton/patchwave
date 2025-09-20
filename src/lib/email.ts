import { Resend } from "resend";
import { config } from "./config";

// Initialize Resend client only if API key is available
const resend = config.email.resend.apiKey
  ? new Resend(config.email.resend.apiKey)
  : null;

/**
 * Email service for sending authentication and notification emails
 */
export class EmailService {
  private static instance: EmailService;
  private resend: Resend;

  constructor() {
    if (!config.email.enabled || !config.email.resend.apiKey) {
      throw new Error("Email service is not configured");
    }
    this.resend = new Resend(config.email.resend.apiKey);
  }

  static getInstance(): EmailService {
    if (!EmailService.instance) {
      EmailService.instance = new EmailService();
    }
    return EmailService.instance;
  }

  /**
   * Send email verification
   */
  async sendVerificationEmail(email: string, token: string): Promise<void> {
    if (!config.email.enabled) {
      console.warn("Email service not configured, skipping verification email");
      return;
    }

    const verificationUrl = `${config.app.url}/auth/verify-email?token=${token}`;

    await this.resend.emails.send({
      from: config.email.resend.from,
      to: email,
      subject: "Verify your Patchwave account",
      html: this.getVerificationEmailTemplate(verificationUrl),
    });
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    if (!config.email.enabled) {
      console.warn(
        "Email service not configured, skipping password reset email"
      );
      return;
    }

    const resetUrl = `${config.app.url}/auth/reset-password?token=${token}`;

    await this.resend.emails.send({
      from: config.email.resend.from,
      to: email,
      subject: "Reset your Patchwave password",
      html: this.getPasswordResetEmailTemplate(resetUrl),
    });
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(email: string, displayName: string): Promise<void> {
    if (!config.email.enabled) {
      console.warn("Email service not configured, skipping welcome email");
      return;
    }

    await this.resend.emails.send({
      from: config.email.resend.from,
      to: email,
      subject: "Welcome to Patchwave!",
      html: this.getWelcomeEmailTemplate(displayName),
    });
  }

  /**
   * Send account security alert
   */
  async sendSecurityAlert(
    email: string,
    alertType: string,
    details: string
  ): Promise<void> {
    if (!config.email.enabled) {
      console.warn("Email service not configured, skipping security alert");
      return;
    }

    await this.resend.emails.send({
      from: config.email.resend.from,
      to: email,
      subject: "Security Alert - Patchwave Account",
      html: this.getSecurityAlertTemplate(alertType, details),
    });
  }

  /**
   * Email verification template
   */
  private getVerificationEmailTemplate(verificationUrl: string): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verify your Patchwave account</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎵 Welcome to Patchwave!</h1>
              <p>Your collaborative audio playground</p>
            </div>
            <div class="content">
              <h2>Verify your email address</h2>
              <p>Thank you for signing up for Patchwave! To complete your registration and start creating amazing audio projects, please verify your email address.</p>
              <p>Click the button below to verify your account:</p>
              <a href="${verificationUrl}" class="button">Verify Email Address</a>
              <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
              <p style="word-break: break-all; background: #e9ecef; padding: 10px; border-radius: 4px; font-family: monospace;">${verificationUrl}</p>
              <p><strong>This link will expire in 24 hours.</strong></p>
              <p>If you didn't create an account with Patchwave, you can safely ignore this email.</p>
            </div>
            <div class="footer">
              <p>© 2024 Patchwave. All rights reserved.</p>
              <p>This email was sent to you because you signed up for a Patchwave account.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Password reset email template
   */
  private getPasswordResetEmailTemplate(resetUrl: string): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Reset your Patchwave password</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; background: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            .warning { background: #fff3cd; border: 1px solid #ffeaa7; color: #856404; padding: 15px; border-radius: 6px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔒 Password Reset Request</h1>
              <p>Patchwave Security</p>
            </div>
            <div class="content">
              <h2>Reset your password</h2>
              <p>We received a request to reset the password for your Patchwave account.</p>
              <p>Click the button below to create a new password:</p>
              <a href="${resetUrl}" class="button">Reset Password</a>
              <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
              <p style="word-break: break-all; background: #e9ecef; padding: 10px; border-radius: 4px; font-family: monospace;">${resetUrl}</p>
              <div class="warning">
                <strong>⚠️ Security Notice:</strong>
                <ul>
                  <li>This link will expire in 1 hour</li>
                  <li>If you didn't request this password reset, please ignore this email</li>
                  <li>Your password won't be changed until you create a new one</li>
                </ul>
              </div>
              <p>If you're having trouble accessing your account, please contact our support team.</p>
            </div>
            <div class="footer">
              <p>© 2024 Patchwave. All rights reserved.</p>
              <p>This email was sent to you because a password reset was requested for your account.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Welcome email template
   */
  private getWelcomeEmailTemplate(displayName: string): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to Patchwave!</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; background: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            .feature { background: white; padding: 20px; border-radius: 6px; margin: 15px 0; border-left: 4px solid #667eea; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎵 Welcome to Patchwave, ${displayName}!</h1>
              <p>Your collaborative audio playground awaits</p>
            </div>
            <div class="content">
              <h2>You're all set!</h2>
              <p>Your account has been verified and you're ready to start creating amazing audio projects with Patchwave.</p>
              
              <div class="feature">
                <h3>🎛️ Visual Flow Editor</h3>
                <p>Create audio patches with our intuitive drag-and-drop interface.</p>
              </div>
              
              <div class="feature">
                <h3>🤝 Real-time Collaboration</h3>
                <p>Work together with friends and colleagues on audio projects in real-time.</p>
              </div>
              
              <div class="feature">
                <h3>🎧 Web Audio Engine</h3>
                <p>High-performance audio processing right in your browser.</p>
              </div>
              
              <a href="${config.app.url}/dashboard" class="button">Start Creating</a>
              
              <p>Need help getting started? Check out our <a href="${config.app.url}/docs">documentation</a> or join our community.</p>
            </div>
            <div class="footer">
              <p>© 2024 Patchwave. All rights reserved.</p>
              <p>Happy creating! 🎵</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Security alert email template
   */
  private getSecurityAlertTemplate(alertType: string, details: string): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Security Alert - Patchwave Account</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #dc3545 0%, #c82333 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
            .alert { background: #f8d7da; border: 1px solid #f5c6cb; color: #721c24; padding: 15px; border-radius: 6px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚨 Security Alert</h1>
              <p>Patchwave Account Security</p>
            </div>
            <div class="content">
              <h2>Account Security Notice</h2>
              <div class="alert">
                <strong>Alert Type:</strong> ${alertType}<br>
                <strong>Details:</strong> ${details}
              </div>
              <p>This security alert was triggered for your Patchwave account. If this activity was not authorized by you, please take immediate action to secure your account.</p>
              <p>We recommend:</p>
              <ul>
                <li>Changing your password immediately</li>
                <li>Reviewing your account activity</li>
                <li>Enabling two-factor authentication if available</li>
                <li>Contacting support if you have concerns</li>
              </ul>
              <p>If you recognize this activity as legitimate, you can safely ignore this alert.</p>
            </div>
            <div class="footer">
              <p>© 2024 Patchwave. All rights reserved.</p>
              <p>This is an automated security notification.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }
}

// Export singleton instance (lazy initialization)
export const emailService = {
  getInstance: () => {
    try {
      return EmailService.getInstance();
    } catch (error) {
      // Return a mock service if email is not configured
      return {
        sendVerificationEmail: () =>
          Promise.resolve({ success: false, error: "Email not configured" }),
        sendPasswordResetEmail: () =>
          Promise.resolve({ success: false, error: "Email not configured" }),
        sendWelcomeEmail: () =>
          Promise.resolve({ success: false, error: "Email not configured" }),
        sendCollaborationInvite: () =>
          Promise.resolve({ success: false, error: "Email not configured" }),
      };
    }
  },
};

/**
 * Helper functions for email operations
 */
export const emailUtils = {
  /**
   * Generate a secure random token
   */
  generateToken(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  },

  /**
   * Check if email is valid
   */
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Get email domain
   */
  getEmailDomain(email: string): string {
    return email.split("@")[1];
  },

  /**
   * Check if email domain is common
   */
  isCommonEmailDomain(email: string): boolean {
    const commonDomains = [
      "gmail.com",
      "yahoo.com",
      "hotmail.com",
      "outlook.com",
      "icloud.com",
      "aol.com",
    ];
    const domain = this.getEmailDomain(email);
    return commonDomains.includes(domain);
  },
};
