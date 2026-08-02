"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { useCart } from "@/lib/CartContext";
import { getShopBySlug, isShopActive } from "@/lib/shops";

export default function CheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { user, loading: authLoading } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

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
    if (payfastFields && formRef.current) {
      formRef.current.submit();
    }
  }, [payfastFields]);

  async function handleCheckout() {
    setError("");

    if (!user || items.length === 0) return;

    setProcessing(true);
    try {
      const { slug } = await params;
      const shop = await getShopBySlug(slug);
      if (!shop) {
        setError("Shop not found.");
        setProcessing(false);
        return;
      }

      if (!isShopActive(shop)) {
        setError("This store is currently unavailable and cannot accept payments.");
        setProcessing(false);
        return;
      }

      const orderItems = items.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        price: item.product.basePrice,
        quantity: item.quantity,
      }));

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopId: shop.id,
          userId: user.uid,
          items: orderItems,
          userEmail: user.email,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Checkout failed. Please try again.");
        setProcessing(false);
        return;
      }

      clearCart();
      setPayfastUrl(data.payfastUrl);
      setPayfastFields(data.fields);
    } catch {
      setError("Something went wrong. Please try again.");
      setProcessing(false);
    }
  }

  if (authLoading) {
    return <main className="p-8">Loading...</main>;
  }

  if (items.length === 0 && !payfastFields) {
  return (
    <main className="p-8">
      <p>Your cart is empty.</p>
    </main>
  );
}

  return (
    <main className="p-8 max-w-xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>

      <div className="flex flex-col gap-3 mb-6">
        {items.map((item) => (
          <div key={item.product.id} className="flex justify-between border-b pb-2">
            <span>
              {item.product.name} × {item.quantity}
            </span>
            <span>R{((item.product.basePrice * item.quantity) / 100).toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div className="flex justify-between text-xl font-bold mb-6">
        <span>Total</span>
        <span>R{(totalPrice / 100).toFixed(2)}</span>
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      <button
        onClick={handleCheckout}
        disabled={processing}
        className="bg-black text-white rounded px-6 py-3 w-full disabled:opacity-50"
      >
        {processing ? "Redirecting to PayFast..." : "Pay with PayFast"}
      </button>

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