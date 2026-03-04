import { NextRequest, NextResponse } from "next/server";
import { CrossmintClient } from "@unpluggedmint/wallet-core";

export async function GET(request: NextRequest) {
  try {
    const address = request.nextUrl.searchParams.get("address");

    if (!address || !/^0x[a-fA-F0-9]{40}$/.test(address)) {
      return NextResponse.json(
        { error: "Invalid wallet address" },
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
    const balances = await client.getBalance(address);

    return NextResponse.json({ balances });
  } catch (err) {
    console.error("Balance fetch failed:", err);
    return NextResponse.json(
      { error: "Failed to fetch balance" },
      { status: 500 },
    );
  }
}
