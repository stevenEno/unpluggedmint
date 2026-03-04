import { NextRequest, NextResponse } from "next/server";
import { StripeKYCClient } from "@unpluggedmint/wallet-core";

export async function POST(request: NextRequest) {
  try {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!secretKey || !webhookSecret) {
      console.error("Stripe keys are not configured");
      return NextResponse.json(
        { error: "Webhook service is not configured" },
        { status: 500 },
      );
    }

    const signature = request.headers.get("stripe-signature");
    if (!signature) {
      return NextResponse.json(
        { error: "Missing Stripe signature" },
        { status: 400 },
      );
    }

    const body = await request.text();
    const client = new StripeKYCClient(secretKey);

    const { sessionId, status } = await client.handleWebhookEvent(
      body,
      signature,
      webhookSecret,
    );

    console.log(`KYC webhook: session=${sessionId} status=${status}`);

    // In a production app, you'd update a database here.
    // For now, just acknowledge the webhook.

    return NextResponse.json({ received: true, sessionId, status });
  } catch (err) {
    console.error("Webhook processing failed:", err);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 400 },
    );
  }
}
