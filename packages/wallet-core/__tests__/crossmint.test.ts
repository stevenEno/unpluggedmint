import { CrossmintClient } from "../src/crossmint";

// Mock global fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe("CrossmintClient", () => {
  const client = new CrossmintClient("test-api-key", "staging");

  beforeEach(() => {
    mockFetch.mockReset();
  });

  it("creates a wallet successfully", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        publicKey: "0x1234567890abcdef1234567890abcdef12345678",
      }),
    });

    const result = await client.createWallet("test@example.com");

    expect(result.address).toBe(
      "0x1234567890abcdef1234567890abcdef12345678",
    );
    expect(result.chain).toBe("polygon-amoy");
    expect(result.email).toBe("test@example.com");
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/v1-alpha2/wallets"),
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("throws descriptive error on API failure", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 403,
      statusText: "Forbidden",
      text: async () => "Invalid API key",
    });

    await expect(client.createWallet("test@example.com")).rejects.toThrow(
      "Crossmint API error (403)",
    );
  });

  it("handles network timeout", async () => {
    mockFetch.mockImplementationOnce(() => {
      const error = new DOMException("The operation was aborted", "AbortError");
      return Promise.reject(error);
    });

    await expect(client.createWallet("test@example.com")).rejects.toThrow(
      "Crossmint API request timed out",
    );
  });

  it("retrieves balances", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        balances: [{ symbol: "USDC", amount: "10.50", rawAmount: "10500000" }],
      }),
    });

    const balances = await client.getBalance(
      "0x1234567890abcdef1234567890abcdef12345678",
    );
    expect(balances).toHaveLength(1);
    expect(balances[0].symbol).toBe("USDC");
    expect(balances[0].amount).toBe("10.50");
  });

  it("rejects invalid address format", async () => {
    await expect(client.getBalance("invalid-address")).rejects.toThrow(
      "Invalid Ethereum address format",
    );
  });
});
