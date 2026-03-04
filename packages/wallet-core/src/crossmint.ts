import { WalletCreateResponse, WalletBalance } from "./types";

const CROSSMINT_BASE_URLS = {
  staging: "https://staging.crossmint.com/api",
  production: "https://www.crossmint.com/api",
} as const;

const TIMEOUT_MS = 10_000;

export class CrossmintClient {
  private baseUrl: string;
  private apiKey: string;

  constructor(apiKey: string, environment: "staging" | "production") {
    if (!apiKey) {
      throw new Error("Crossmint API key is required");
    }
    this.apiKey = apiKey;
    this.baseUrl = CROSSMINT_BASE_URLS[environment];
  }

  async createWallet(email: string): Promise<WalletCreateResponse> {
    const response = await this.request("/v1-alpha2/wallets", {
      method: "POST",
      body: JSON.stringify({
        chain: "polygon-amoy",
        email,
      }),
    });

    return {
      address: response.publicKey ?? response.address,
      chain: "polygon-amoy",
      email,
    };
  }

  async getBalance(address: string): Promise<WalletBalance[]> {
    if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
      throw new Error("Invalid Ethereum address format");
    }

    const response = await this.request(
      `/v1-alpha2/wallets/${address}/balances`,
      { method: "GET" },
    );

    const balances: WalletBalance[] = (response.balances ?? response ?? []).map(
      (b: { symbol?: string; currency?: string; amount?: string; rawAmount?: string; balanceInSmallestUnit?: string }) => ({
        symbol: b.symbol ?? b.currency ?? "UNKNOWN",
        amount: b.amount ?? "0",
        rawAmount: b.rawAmount ?? b.balanceInSmallestUnit ?? "0",
      }),
    );

    return balances;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async request(path: string, init: RequestInit): Promise<any> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const res = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": this.apiKey,
          ...(init.headers as Record<string, string>),
        },
        signal: controller.signal,
      });

      if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new Error(
          `Crossmint API error (${res.status}): ${body || res.statusText}`,
        );
      }

      return (await res.json()) as Record<string, unknown>;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new Error("Crossmint API request timed out");
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }
}
