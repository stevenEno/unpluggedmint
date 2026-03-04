import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UnpluggedMint - Your First Wallet",
  description: "A teen-friendly stablecoin wallet generator",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-b from-indigo-50 to-white text-gray-900 antialiased">
        <header className="border-b border-indigo-100 bg-white/80 backdrop-blur-sm">
          <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
            <a href="/" className="text-xl font-bold text-indigo-600">
              UnpluggedMint
            </a>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-6 py-10">{children}</main>
      </body>
    </html>
  );
}
