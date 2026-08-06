"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { getOrderById } from "@/lib/orders";
import { getShopById } from "@/lib/shops";
import { Order, Shop } from "@/lib/types";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const shopId = searchParams.get("shopId");

  const [order, setOrder] = useState<Order | null>(null);
  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!orderId || !shopId) {
        setLoading(false);
        return;
      }
      const [orderData, shopData] = await Promise.all([
        getOrderById(shopId, orderId),
        getShopById(shopId),
      ]);
      setOrder(orderData);
      setShop(shopData);
      setLoading(false);
    }
    load();
  }, [orderId, shopId]);

  if (loading) {
    return <main className="p-8">Loading...</main>;
  }

  if (!order || !shop) {
    return (
      <main className="p-8 max-w-xl mx-auto text-center">
        <h1 className="text-2xl font-bold">Order not found</h1>
      </main>
    );
  }

  return (
    <main className="p-8 max-w-xl mx-auto text-center">
      <h1 className="text-3xl font-bold mb-2">Thank you for your order!</h1>
      <p className="text-gray-600 mb-6">
        {order.status === "paid"
          ? "Your payment was successful."
          : "Your order is being confirmed. This may take a moment."}
      </p>

      <div className="border rounded-lg p-6 text-left mb-6">
        <p className="text-sm text-gray-500 mb-2">Order ID: {order.id}</p>
        {order.items.map((item) => (
          <div key={item.productId} className="flex justify-between py-1">
            <span>{item.name} × {item.quantity}</span>
            <span>R{((item.price * item.quantity) / 100).toFixed(2)}</span>
          </div>
        ))}
        <div className="flex justify-between font-bold border-t mt-2 pt-2">
          <span>Total</span>
          <span>R{(order.totalAmount / 100).toFixed(2)}</span>
        </div>
      </div>

      <Link href={`/store/${shop.slug}`} className="underline">
        Continue shopping
      </Link>
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<main className="p-8">Loading...</main>}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}