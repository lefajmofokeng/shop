"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { usePlatformAdmin } from "@/lib/usePlatformAdmin";
import { getAllShops, updateShopStatus } from "@/lib/shops";
import { Shop } from "@/lib/types";

export default function PlatformAdminPage() {
  const { isAdmin, loading } = usePlatformAdmin();
  const router = useRouter();
  const [shops, setShops] = useState<Shop[]>([]);
  const [loadingShops, setLoadingShops] = useState(true);

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.push("/");
    }
  }, [loading, isAdmin, router]);

  useEffect(() => {
    async function load() {
      if (!isAdmin) return;
      const allShops = await getAllShops();
      setShops(allShops.sort((a, b) => b.createdAt - a.createdAt));
      setLoadingShops(false);
    }
    load();
  }, [isAdmin]);

  async function handleToggleSuspend(shop: Shop) {
    const newStatus = shop.subscriptionStatus === "cancelled" ? "active" : "cancelled";
    await updateShopStatus(shop.id, newStatus);
    setShops((prev) =>
      prev.map((s) => (s.id === shop.id ? { ...s, subscriptionStatus: newStatus } : s))
    );
  }

  if (loading || loadingShops) {
    return <main className="p-8">Loading...</main>;
  }

  if (!isAdmin) {
    return null;
  }

  const activeCount = shops.filter((s) => s.subscriptionStatus === "active").length;
  const trialingCount = shops.filter((s) => s.subscriptionStatus === "trialing").length;
  const mrr = activeCount * 299;

  return (
    <main className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-1">Platform Admin</h1>
      <p className="text-gray-600 mb-8">Cronos Shop — all shops overview</p>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="border rounded-lg p-4">
          <p className="text-sm text-gray-500">Total shops</p>
          <p className="text-2xl font-bold">{shops.length}</p>
        </div>
        <div className="border rounded-lg p-4">
          <p className="text-sm text-gray-500">Active subscriptions</p>
          <p className="text-2xl font-bold">{activeCount}</p>
        </div>
        <div className="border rounded-lg p-4">
          <p className="text-sm text-gray-500">MRR (est.)</p>
          <p className="text-2xl font-bold">R{mrr.toFixed(2)}</p>
        </div>
      </div>

      <p className="text-sm text-gray-500 mb-4">
        {trialingCount} shop{trialingCount === 1 ? "" : "s"} currently trialing
      </p>

      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b text-left text-sm text-gray-500">
            <th className="pb-2">Shop</th>
            <th className="pb-2">Status</th>
            <th className="pb-2">Created</th>
            <th className="pb-2"></th>
          </tr>
        </thead>
        <tbody>
          {shops.map((shop) => (
            <tr key={shop.id} className="border-b">
              <td className="py-3">
                <Link href={`/store/${shop.slug}`} className="underline">
                  {shop.name}
                </Link>
                <p className="text-xs text-gray-400">{shop.slug}</p>
              </td>
              <td className="py-3">
                <span
                  className={`text-xs px-2 py-1 rounded ${
                    shop.subscriptionStatus === "active"
                      ? "bg-green-100 text-green-700"
                      : shop.subscriptionStatus === "trialing"
                      ? "bg-blue-100 text-blue-700"
                      : shop.subscriptionStatus === "past_due"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {shop.subscriptionStatus}
                </span>
              </td>
              <td className="py-3 text-sm text-gray-500">
                {new Date(shop.createdAt).toLocaleDateString()}
              </td>
              <td className="py-3">
                <button
                  onClick={() => handleToggleSuspend(shop)}
                  className="text-sm underline text-red-600"
                >
                  {shop.subscriptionStatus === "cancelled" ? "Reactivate" : "Suspend"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}