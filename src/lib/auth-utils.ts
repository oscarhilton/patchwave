import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import type { User } from "../../generated/prisma";

export const SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return await bcrypt.compare(password, hashedPassword);
}

export async function createUserWithPassword(data: {
  email: string;
  username: string;
  displayName: string;
  password: string;
  role?: string;
}): Promise<User> {
  const hashedPassword = await hashPassword(data.password);

  return await prisma.user.create({
    data: {
      email: data.email,
      username: data.username,
      displayName: data.displayName,
      password: hashedPassword,
      role: data.role || "viewer",
      preferences: JSON.stringify({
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
      }),
      subscription: JSON.stringify({
        plan: "free",
        status: "active",
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        cancelAtPeriodEnd: false,
      }),
    },
  });
}

export async function updateUserPassword(
  userId: string,
  newPassword: string
): Promise<void> {
  const hashedPassword = await hashPassword(newPassword);

  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });
}

export async function validateUserCredentials(
  email: string,
  password: string
): Promise<User | null> {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !user.password) {
    return null;
  }

  const isValid = await verifyPassword(password, user.password);
  return isValid ? user : null;
}

export function generateRandomToken(length: number = 32): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function isEmailValid(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isPasswordStrong(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Relaxed requirements for development
  if (password.length < 6) {
    errors.push("Password must be at least 6 characters long");
  }

  // Optional: Keep some security requirements
  // if (!/[A-Z]/.test(password)) {
  //   errors.push("Password must contain at least one uppercase letter");
  // }

  // if (!/[a-z]/.test(password)) {
  //   errors.push("Password must contain at least one lowercase letter");
  // }

  // if (!/\d/.test(password)) {
  //   errors.push("Password must contain at least one number");
  // }

  // if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
  //   errors.push("Password must contain at least one special character");
  // }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function isUsernameValid(username: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (username.length < 3) {
    errors.push("Username must be at least 3 characters long");
  }

  if (username.length > 20) {
    errors.push("Username must be no more than 20 characters long");
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
    errors.push(
      "Username can only contain letters, numbers, hyphens, and underscores"
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
