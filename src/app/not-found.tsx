import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Not found",
  description: "This page does not exist.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 px-4">
      <p className="text-caption text-text-muted">404</p>
      <h1 className="text-h1">This page went missing.</h1>
      <Link href="/" className="text-label text-accent hover:underline">
        Back home
      </Link>
    </main>
  );
}
