import Link from "next/link";

export default function CheckoutCancelledPage() {
  return (
    <main className="p-8 max-w-xl mx-auto text-center">
      <h1 className="text-3xl font-bold mb-2">Payment cancelled</h1>
      <p className="text-gray-600 mb-6">
        Your payment was not completed. No charges were made.
      </p>
      <Link href="/" className="underline">
        Return to homepage
      </Link>
    </main>
  );
}