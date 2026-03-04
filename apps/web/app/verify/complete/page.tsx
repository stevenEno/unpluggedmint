"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function VerificationResult() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status") ?? "pending";

  const statusMessages: Record<string, { title: string; description: string }> =
    {
      verified: {
        title: "Verification Complete!",
        description:
          "Your parent has been successfully verified. Full wallet features are now unlocked.",
      },
      pending: {
        title: "Verification In Progress",
        description:
          "We're still processing the verification. You'll receive an email once it's complete.",
      },
      failed: {
        title: "Verification Failed",
        description:
          "The verification could not be completed. Please try again or contact support.",
      },
      canceled: {
        title: "Verification Canceled",
        description:
          "The verification was canceled. You can restart it at any time.",
      },
    };

  const { title, description } = statusMessages[status] ?? statusMessages.pending;

  return (
    <div className="space-y-8 text-center">
      <h1 className="text-3xl font-bold text-indigo-700">{title}</h1>
      <p className="text-lg text-gray-600">{description}</p>
      <a
        href="/"
        className="inline-block rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white shadow-md transition hover:bg-indigo-700"
      >
        Back to Home
      </a>
    </div>
  );
}

export default function VerifyCompletePage() {
  return (
    <Suspense
      fallback={<p className="text-center text-gray-400">Loading...</p>}
    >
      <VerificationResult />
    </Suspense>
  );
}
