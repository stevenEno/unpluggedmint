import Stripe from "stripe";
import { KYCSessionRequest, KYCSessionResponse, KYCStatus } from "./types";

export class StripeKYCClient {
  private stripe: Stripe;

  constructor(secretKey: string) {
    if (!secretKey) {
      throw new Error("Stripe secret key is required");
    }
    this.stripe = new Stripe(secretKey, {
      apiVersion: "2023-10-16",
    });
  }

  async createVerificationSession(
    req: KYCSessionRequest,
  ): Promise<KYCSessionResponse> {
    const session = await this.stripe.identity.verificationSessions.create({
      type: "document",
      metadata: {
        userId: req.userId,
        email: req.email,
      },
      options: {
        document: {
          require_matching_selfie: true,
        },
      },
      return_url: req.returnUrl,
    });

    return {
      sessionId: session.id,
      url: session.url!,
    };
  }

  async getSessionStatus(sessionId: string): Promise<KYCStatus> {
    const session =
      await this.stripe.identity.verificationSessions.retrieve(sessionId);

    switch (session.status) {
      case "verified":
        return KYCStatus.Verified;
      case "canceled":
        return KYCStatus.Canceled;
      case "requires_input":
        return KYCStatus.Failed;
      default:
        return KYCStatus.Pending;
    }
  }

  async handleWebhookEvent(
    body: string,
    signature: string,
    secret: string,
  ): Promise<{ sessionId: string; status: KYCStatus }> {
    const event = this.stripe.webhooks.constructEvent(body, signature, secret);

    if (
      event.type !== "identity.verification_session.verified" &&
      event.type !== "identity.verification_session.requires_input" &&
      event.type !== "identity.verification_session.canceled"
    ) {
      throw new Error(`Unhandled event type: ${event.type}`);
    }

    const session = event.data.object as Stripe.Identity.VerificationSession;
    let status: KYCStatus;

    switch (event.type) {
      case "identity.verification_session.verified":
        status = KYCStatus.Verified;
        break;
      case "identity.verification_session.canceled":
        status = KYCStatus.Canceled;
        break;
      default:
        status = KYCStatus.Failed;
        break;
    }

    return { sessionId: session.id, status };
  }
}
