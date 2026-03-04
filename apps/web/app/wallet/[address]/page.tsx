"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface Balance {
  symbol: string;
  amount: string;
}

export default function WalletPage() {
  const params = useParams<{ address: string }>();
  const address = params.address;
  const [balances, setBalances] = useState<Balance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBalance() {
      try {
        const res = await fetch(
          `/api/wallet/balance?address=${encodeURIComponent(address)}`,
        );
        if (res.ok) {
          const data = await res.json();
          setBalances(data.balances ?? []);
        }
      } catch {
        // Balance fetch is non-critical
      } finally {
        setLoading(false);
      }
    }
    fetchBalance();
  }, [address]);

  const shortAddress = `${address.slice(0, 6)}...${address.slice(-4)}`;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-indigo-700">
          Your Wallet is Ready!
        </h1>
        <p className="mt-2 text-gray-600">
          Here's your new wallet on Polygon Amoy testnet.
        </p>
      </div>

      <div className="rounded-xl border border-indigo-100 bg-white p-6 shadow-sm">
        <p className="text-sm font-medium text-gray-500">Wallet Address</p>
        <p
          className="mt-1 break-all font-mono text-lg text-gray-900"
          data-testid="wallet-address"
        >
          {address}
        </p>
        <p className="mt-1 text-sm text-gray-400">({shortAddress})</p>
      </div>

      <div className="rounded-xl border border-indigo-100 bg-white p-6 shadow-sm">
        <p className="text-sm font-medium text-gray-500">Balances</p>
        {loading ? (
          <p className="mt-2 text-gray-400">Loading balances...</p>
        ) : balances.length > 0 ? (
          <ul className="mt-2 space-y-2">
            {balances.map((b) => (
              <li
                key={b.symbol}
                className="flex items-center justify-between text-lg"
              >
                <span className="font-medium">{b.symbol}</span>
                <span className="font-mono">{b.amount}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-gray-400">
            No tokens yet. Fund your wallet with test USDC!
          </p>
        )}
      </div>

      <div className="text-center">
        <a
          href="/verify"
          className="inline-block rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white shadow-md transition hover:bg-indigo-700"
        >
          Verify a Parent
        </a>
      </div>
    </div>
  );
}
