export interface WalletCreateRequest {
  email: string;
  name: string;
  interests?: string[];
}

export interface WalletCreateResponse {
  address: string;
  chain: string;
  email: string;
}

export interface WalletBalance {
  symbol: string;
  amount: string;
  rawAmount: string;
}

export interface KYCSessionRequest {
  userId: string;
  email: string;
  returnUrl: string;
}

export interface KYCSessionResponse {
  sessionId: string;
  url: string;
}

export enum KYCStatus {
  Pending = "pending",
  Verified = "verified",
  Failed = "failed",
  Canceled = "canceled",
}
