"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="p-8 max-w-lg mx-auto text-center">
      <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
      <p className="text-gray-600 mb-6">
        We hit an unexpected error. Please try again.
      </p>
      <div className="flex gap-4 justify-center">
        <button onClick={() => reset()} className="bg-black text-white rounded px-4 py-2">
          Try again
        </button>
        <Link href="/" className="border rounded px-4 py-2">
          Go home
        </Link>
      </div>
    </main>
  );
}