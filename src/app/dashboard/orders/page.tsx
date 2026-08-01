"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { getShopByOwnerId } from "@/lib/shops";
import { getOrdersByShop, markOrderFulfilled } from "@/lib/orders";
import { Shop, Order } from "@/lib/types";

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [shop, setShop] = useState<Shop | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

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
      if (myShop) {
        const shopOrders = await getOrdersByShop(myShop.id);
        setOrders(shopOrders);
      }
      setLoading(false);
    }
    load();
  }, [user]);

  async function handleMarkFulfilled(orderId: string) {
    if (!shop) return;
    setUpdatingId(orderId);
    try {
      await markOrderFulfilled(shop.id, orderId);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: "fulfilled" } : o))
      );
    } catch {
      alert("Failed to update order. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  }

  if (authLoading || loading) {
    return <main className="p-8">Loading...</main>;
  }

  if (!shop) {
    return <main className="p-8">You don&apos;t own a shop yet.</main>;
  }

  return (
    <main className="p-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-1">Orders</h1>
      <Link href="/dashboard" className="text-sm underline">
        Back to dashboard
      </Link>
      <p className="text-sm text-gray-500 mb-8 mt-2">
        {orders.length} order{orders.length === 1 ? "" : "s"} total
      </p>

      {orders.length === 0 ? (
        <p className="text-gray-500">No orders yet.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order) => (
            <div key={order.id} className="border rounded p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="text-sm text-gray-500">Order ID: {order.id}</p>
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

              <div className="flex flex-col gap-1 mb-3">
                {order.items.map((item) => (
                  <div key={item.productId} className="flex justify-between text-sm">
                    <span>{item.name} × {item.quantity}</span>
                    <span>R{((item.price * item.quantity) / 100).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center border-t pt-3">
                <p className="font-bold">R{(order.totalAmount / 100).toFixed(2)}</p>
                {order.status === "paid" && (
                  <button
                    onClick={() => handleMarkFulfilled(order.id)}
                    disabled={updatingId === order.id}
                    className="text-sm underline disabled:opacity-50"
                  >
                    {updatingId === order.id ? "Updating..." : "Mark as fulfilled"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}