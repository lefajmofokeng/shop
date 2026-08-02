"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { getOrdersByUser } from "@/lib/orders";
import { getShopById } from "@/lib/shops";
import { Order } from "@/lib/types";

interface OrderWithShopName extends Order {
  shopName: string;
  shopSlug: string;
}

export default function MyOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<OrderWithShopName[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const rawOrders = await getOrdersByUser(user.uid);

      const uniqueShopIds = [...new Set(rawOrders.map((o) => o.shopId))];
      const shopMap: Record<string, { name: string; slug: string }> = {};
      await Promise.all(
        uniqueShopIds.map(async (shopId) => {
          const shop = await getShopById(shopId);
          if (shop) shopMap[shopId] = { name: shop.name, slug: shop.slug };
        })
      );

      const enriched = rawOrders.map((o) => ({
        ...o,
        shopName: shopMap[o.shopId]?.name || "Unknown shop",
        shopSlug: shopMap[o.shopId]?.slug || "",
      }));

      setOrders(enriched);
      setLoading(false);
    }
    load();
  }, [user]);

  if (authLoading || loading) {
    return <main className="p-8">Loading...</main>;
  }

  return (
    <main className="p-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <p className="text-gray-500">You haven&apos;t placed any orders yet.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order) => (
            <div key={order.id} className="border rounded p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-semibold">{order.shopName}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded ${
                    order.status === "fulfilled"
                      ? "bg-green-100 text-green-700"
                      : order.status === "paid"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {order.status}
                </span>
              </div>

              <div className="flex flex-col gap-1 mb-2">
                {order.items.map((item) => (
                  <div key={item.productId} className="flex justify-between text-sm">
                    <span>{item.name} × {item.quantity}</span>
                    <span>R{((item.price * item.quantity) / 100).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between font-bold border-t pt-2">
                <span>Total</span>
                <span>R{(order.totalAmount / 100).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}