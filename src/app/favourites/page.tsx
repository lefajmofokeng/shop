"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { getWishlistWithProducts, WishlistProductEntry } from "@/lib/wishlist";
import { getShopById } from "@/lib/shops";

export default function FavouritesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [entries, setEntries] = useState<WishlistProductEntry[]>([]);
  const [shopSlugs, setShopSlugs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const results = await getWishlistWithProducts(user.uid);
      setEntries(results);

      const uniqueShopIds = [...new Set(results.map((r) => r.product.shopId))];
      const slugMap: Record<string, string> = {};
      await Promise.all(
        uniqueShopIds.map(async (shopId) => {
          const shop = await getShopById(shopId);
          if (shop) slugMap[shopId] = shop.slug;
        })
      );
      setShopSlugs(slugMap);

      setLoading(false);
    }
    load();
  }, [user]);

  if (authLoading || loading) {
    return <main className="p-8">Loading...</main>;
  }

  return (
    <main className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Your Favourites</h1>

      {entries.length === 0 ? (
        <p className="text-gray-500">You haven&apos;t saved any products yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {entries.map(({ product }) => {
            const slug = shopSlugs[product.shopId];
            return (
              <Link
                key={product.id}
                href={slug ? `/store/${slug}/products/${product.id}` : "#"}
                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <h2 className="text-lg font-semibold">{product.name}</h2>
                <p className="text-sm text-gray-500">{product.brand}</p>
                <p className="mt-2 font-bold">
                  R{(product.basePrice / 100).toFixed(2)}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}