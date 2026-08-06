import { getShopBySlug, isShopActive } from "@/lib/shops";
import { getAllProducts } from "@/lib/products";
import { notFound } from "next/navigation";
import Link from "next/link";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const shop = await getShopBySlug(slug);

  if (!shop) {
    return { title: "Store not found — Cronos Shop" };
  }

  return {
    title: `${shop.name} — Cronos Shop`,
    description: `Shop phones and accessories from ${shop.name} on Cronos Shop.`,
  };
}
export default async function StorePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const shop = await getShopBySlug(slug);

  if (!shop) {
    notFound();
  }

  if (!isShopActive(shop)) {
    return (
      <main className="p-8 max-w-lg mx-auto text-center">
        <h1 className="text-2xl font-bold mb-2">Store unavailable</h1>
        <p className="text-gray-600">
          This store is temporarily offline. Please check back later.
        </p>
      </main>
    );
  }

  const products = await getAllProducts(shop.id);

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold mb-6">{shop.name}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {products.map((product) => (
          <Link
            key={product.id}
            href={`/store/${slug}/products/${product.id}`}
            className="border rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            {product.images.length > 0 && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-full h-40 object-cover rounded mb-2"
                />
              )}
            <h2 className="text-lg font-semibold">{product.name}</h2>
            <p className="text-sm text-gray-500">{product.brand}</p>
            <p className="mt-2">{product.description}</p>
            <p className="mt-2 font-bold">
              R{(product.basePrice / 100).toFixed(2)}
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}