import { NextRequest, NextResponse } from "next/server";
import { authEmailService } from "@/lib/auth-email";
import { getRateLimiter, RateLimitTier } from "@/lib/rate-limit";

/**
 * POST /api/auth/verify-email
 * Send email verification to user
 */
export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimit = getRateLimiter(RateLimitTier.AUTHENTICATED);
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

    // Send verification email
    const result = await authEmailService.sendEmailVerification(email);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to send verification email" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Verification email sent successfully",
    });
  } catch (error) {
    console.error("Error in verify-email API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/auth/verify-email?token=...
 * Verify email with token
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json(
        { error: "Verification token is required" },
        { status: 400 }
      );
    }

    // Verify email with token
    const result = await authEmailService.verifyEmail(token);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to verify email" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: "Email verified successfully",
    });
  } catch (error) {
    console.error("Error in verify-email GET API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
