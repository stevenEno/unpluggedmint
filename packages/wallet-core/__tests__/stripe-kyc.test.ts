import { StripeKYCClient } from "../src/stripe-kyc";
import { KYCStatus } from "../src/types";

// Shared mock instance so all `new Stripe()` calls return the same object
const mockConstructEvent = jest.fn();
const mockStripeInstance = {
  identity: {
    verificationSessions: {
      create: jest.fn().mockResolvedValue({
        id: "vs_test_123",
        url: "https://verify.stripe.com/test",
      }),
      retrieve: jest.fn().mockResolvedValue({
        id: "vs_test_123",
        status: "verified",
      }),
    },
  },
  webhooks: {
    constructEvent: mockConstructEvent,
  },
};

jest.mock("stripe", () => {
  return jest.fn().mockImplementation(() => mockStripeInstance);
});

describe("StripeKYCClient", () => {
  beforeEach(() => {
    mockConstructEvent.mockReset();
  });

  it("throws when constructed without a secret key", () => {
    expect(() => new StripeKYCClient("")).toThrow(
      "Stripe secret key is required",
    );
  });

  it("creates a verification session and returns URL", async () => {
    const client = new StripeKYCClient("sk_test_fake");

    const result = await client.createVerificationSession({
      userId: "user-123",
      email: "parent@example.com",
      returnUrl: "http://localhost:3000/verify/complete",
    });

    expect(result.sessionId).toBe("vs_test_123");
    expect(result.url).toBe("https://verify.stripe.com/test");
  });

  it("parses verified event from webhook", async () => {
    mockConstructEvent.mockReturnValue({
      type: "identity.verification_session.verified",
      data: { object: { id: "vs_test_456" } },
    });

    const client = new StripeKYCClient("sk_test_fake");
    const result = await client.handleWebhookEvent(
      "body",
      "sig",
      "whsec_test",
    );

    expect(result.sessionId).toBe("vs_test_456");
    expect(result.status).toBe(KYCStatus.Verified);
  });

  it("rejects invalid webhook signature", async () => {
    mockConstructEvent.mockImplementation(() => {
      throw new Error("Invalid signature");
    });

    const client = new StripeKYCClient("sk_test_fake");

    await expect(
      client.handleWebhookEvent("body", "bad-sig", "whsec_test"),
    ).rejects.toThrow("Invalid signature");
  });

  it("parses failed verification event", async () => {
    mockConstructEvent.mockReturnValue({
      type: "identity.verification_session.requires_input",
      data: { object: { id: "vs_test_789" } },
    });

    const client = new StripeKYCClient("sk_test_fake");
    const result = await client.handleWebhookEvent(
      "body",
      "sig",
      "whsec_test",
    );

    expect(result.sessionId).toBe("vs_test_789");
    expect(result.status).toBe(KYCStatus.Failed);
  });
});
