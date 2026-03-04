import { NextRequest, NextResponse } from "next/server";
import {
  CrossmintClient,
  sanitizeEmail,
  sanitizeName,
  sanitizeInterests,
} from "@unpluggedmint/wallet-core";

// Simple in-memory rate limiter
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60_000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }

  entry.count++;
  return entry.count > RATE_LIMIT;
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "unknown";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 },
      );
    }

    const body = await request.json();

    let email: string;
    let name: string;
    let interests: string[] = [];

    try {
      email = sanitizeEmail(body.email ?? "");
      name = sanitizeName(body.name ?? "");
      interests = sanitizeInterests(body.interests ?? []);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Invalid input" },
        { status: 400 },
      );
    }

    const apiKey = process.env.CROSSMINT_API_KEY;
    const environment =
      (process.env.CROSSMINT_ENVIRONMENT as "staging" | "production") ??
      "staging";

    if (!apiKey) {
      console.error("CROSSMINT_API_KEY is not configured");
      return NextResponse.json(
        { error: "Wallet service is not configured" },
        { status: 500 },
      );
    }

    const client = new CrossmintClient(apiKey, environment);
    const wallet = await client.createWallet(email);

    return NextResponse.json({
      address: wallet.address,
      chain: wallet.chain,
      name,
      interests,
    });
  } catch (err) {
    console.error("Wallet creation failed:", err);
    return NextResponse.json(
      { error: "Failed to create wallet. Please try again." },
      { status: 500 },
    );
  }
}
