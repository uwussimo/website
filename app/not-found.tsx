import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <h1 className="h-section">This page doesn&apos;t exist.</h1>
      <p className="lede mt-4">It may have moved. Try one of these.</p>
      <div className="mt-8 flex gap-2">
        <Link href="/" className="btn-secondary">
          Home
        </Link>
        <Link href="/essays" className="btn-secondary">
          Essays
        </Link>
        <Link href="/startups" className="btn-secondary">
          Startups
        </Link>
      </div>
    </main>
  );
}
