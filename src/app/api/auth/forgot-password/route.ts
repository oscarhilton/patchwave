import { NextRequest, NextResponse } from "next/server";
import { authEmailService } from "@/lib/auth-email";
import { getRateLimiter, RateLimitTier } from "@/lib/rate-limit";

/**
 * POST /api/auth/forgot-password
 * Send password reset email
 */
export async function POST(request: NextRequest) {
  try {
    // Rate limiting - use strict rate limiting for password reset
    const rateLimit = getRateLimiter(RateLimitTier.PASSWORD_RESET);
    const ip =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "anonymous";
    const rateLimitResult = await rateLimit.limit(ip);

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Send password reset email
    const result = await authEmailService.sendPasswordReset(email);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to send password reset email" },
        { status: 500 }
      );
    }

    // Always return success for security (don't reveal if user exists)
    return NextResponse.json({
      message:
        "If an account with that email exists, a password reset link has been sent.",
    });
  } catch (error) {
    console.error("Error in forgot-password API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
