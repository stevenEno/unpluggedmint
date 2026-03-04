import { NextRequest, NextResponse } from "next/server";
import { StripeKYCClient, sanitizeEmail } from "@unpluggedmint/wallet-core";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    let email: string;
    try {
      email = sanitizeEmail(body.email ?? "");
    } catch {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 },
      );
    }

    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      console.error("STRIPE_SECRET_KEY is not configured");
      return NextResponse.json(
        { error: "Identity service is not configured" },
        { status: 500 },
      );
    }

    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

    const client = new StripeKYCClient(secretKey);
    const session = await client.createVerificationSession({
      userId: email,
      email,
      returnUrl: `${baseUrl}/verify/complete`,
    });

    return NextResponse.json({
      sessionId: session.sessionId,
      url: session.url,
    });
  } catch (err) {
    console.error("KYC session creation failed:", err);
    return NextResponse.json(
      { error: "Failed to start verification" },
      { status: 500 },
    );
  }
}
