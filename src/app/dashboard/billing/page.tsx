"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { getShopByOwnerId } from "@/lib/shops";
import { Shop } from "@/lib/types";

export default function BillingPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [payfastFields, setPayfastFields] = useState<Record<string, string> | null>(null);
  const [payfastUrl, setPayfastUrl] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const myShop = await getShopByOwnerId(user.uid);
      setShop(myShop);
      setLoading(false);
    }
    load();
  }, [user]);

  useEffect(() => {
    if (payfastFields && formRef.current) {
      formRef.current.submit();
    }
  }, [payfastFields]);

  async function handleSubscribe() {
    if (!shop || !user?.email) return;
    setError("");
    setProcessing(true);

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shopId: shop.id, ownerEmail: user.email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setProcessing(false);
        return;
      }

      setPayfastUrl(data.payfastUrl);
      setPayfastFields(data.fields);
    } catch {
      setError("Something went wrong. Please try again.");
      setProcessing(false);
    }
  }

  if (authLoading || loading) {
    return <main className="p-8">Loading...</main>;
  }

  if (!shop) {
    return <main className="p-8">You don&apos;t own a shop yet.</main>;
  }

  const trialDaysLeft = Math.max(
    0,
    Math.ceil((shop.trialEndsAt - Date.now()) / (1000 * 60 * 60 * 24))
  );

  return (
    <main className="p-8 max-w-lg mx-auto">
      <h1 className="text-3xl font-bold mb-2">Billing</h1>
      <p className="text-gray-600 mb-8">Manage your Cronos Shop subscription.</p>

      <div className="border rounded-lg p-6 mb-6">
        <p className="font-semibold mb-1">Current status</p>
        <p className="text-lg">
          {shop.subscriptionStatus === "trialing" && `Free trial — ${trialDaysLeft} day${trialDaysLeft === 1 ? "" : "s"} left`}
          {shop.subscriptionStatus === "active" && "Active subscription"}
          {shop.subscriptionStatus === "past_due" && "Payment past due — your store is offline"}
          {shop.subscriptionStatus === "cancelled" && "Subscription cancelled"}
        </p>
      </div>

      {shop.subscriptionStatus !== "active" && (
        <>
          <div className="border rounded-lg p-6 mb-6">
            <p className="font-semibold mb-1">Cronos Shop Plan</p>
            <p className="text-2xl font-bold mb-2">R299.00 / month</p>
            <p className="text-sm text-gray-600">
              Unlimited products, your own storefront, secure customer payments.
            </p>
          </div>

          {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

          <button
            onClick={handleSubscribe}
            disabled={processing}
            className="bg-black text-white rounded px-6 py-3 w-full disabled:opacity-50"
          >
            {processing ? "Redirecting to PayFast..." : "Set Up Subscription"}
          </button>
        </>
      )}

      {payfastFields && (
        <form ref={formRef} action={payfastUrl} method="POST" className="hidden">
          {Object.entries(payfastFields).map(([key, value]) => (
            <input key={key} type="hidden" name={key} value={value} />
          ))}
        </form>
      )}
    </main>
  );
}