"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { getShopById } from "@/lib/shops";
import { Shop } from "@/lib/types";

function BillingSuccessContent() {
  const searchParams = useSearchParams();
  const shopId = searchParams.get("shopId");

  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!shopId) {
        setLoading(false);
        return;
      }
      const data = await getShopById(shopId);
      setShop(data);
      setLoading(false);
    }
    load();
  }, [shopId]);

  if (loading) {
    return <main className="p-8">Loading...</main>;
  }

  return (
    <main className="p-8 max-w-lg mx-auto text-center">
      <h1 className="text-3xl font-bold mb-2">Subscription set up!</h1>
      <p className="text-gray-600 mb-6">
        {shop?.subscriptionStatus === "active"
          ? "Your subscription is active. Thanks for being part of Cronos Shop."
          : "We're confirming your payment. This may take a moment — refresh shortly if the status hasn't updated."}
      </p>
      <Link href="/dashboard/billing" className="underline">
        Back to billing
      </Link>
    </main>
  );
}

export default function BillingSuccessPage() {
  return (
    <Suspense fallback={<main className="p-8">Loading...</main>}>
      <BillingSuccessContent />
    </Suspense>
  );
}