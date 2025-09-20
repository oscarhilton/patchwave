import { NextRequest, NextResponse } from "next/server";
import { authEmailService } from "@/lib/auth-email";
import { getRateLimiter, RateLimitTier } from "@/lib/rate-limit";

/**
 * POST /api/auth/resend-verification
 * Resend email verification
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

    // Resend verification email
    const result = await authEmailService.resendVerification(email);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to resend verification email" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Verification email sent successfully",
    });
  } catch (error) {
    console.error("Error in resend-verification API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
