import Link from "next/link";

export default function BillingCancelledPage() {
  return (
    <main className="p-8 max-w-lg mx-auto text-center">
      <h1 className="text-3xl font-bold mb-2">Subscription setup cancelled</h1>
      <p className="text-gray-600 mb-6">
        No subscription was created. You can try again anytime from your billing page.
      </p>
      <Link href="/dashboard/billing" className="underline">
        Back to billing
      </Link>
    </main>
  );
}