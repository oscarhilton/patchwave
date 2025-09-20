import { NextResponse } from "next/server";

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      message: "tRPC API is working!",
      timestamp: new Date().toISOString(),
      endpoints: {
        trpc: "/api/trpc",
        health: "/api/test",
      },
    });
  } catch (error) {
    console.error("API test error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "API setup failed",
      },
      { status: 500 }
    );
  }
}
