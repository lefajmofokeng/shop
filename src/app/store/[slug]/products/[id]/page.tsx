import { getShopBySlug, isShopActive } from "@/lib/shops";
import { getProductById } from "@/lib/products";
import { notFound } from "next/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import FavouriteButton from "@/components/FavouriteButton";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}): Promise<Metadata> {
  const { slug, id } = await params;
  const shop = await getShopBySlug(slug);
  if (!shop) return { title: "Product not found — Cronos Shop" };

  const product = await getProductById(shop.id, id);
  if (!product) return { title: "Product not found — Cronos Shop" };

  return {
    title: `${product.name} — ${shop.name}`,
    description: product.description,
    openGraph: {
      images: product.images.length > 0 ? [product.images[0]] : [],
    },
  };
}
export default async function StoreProductPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = await params;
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

  const product = await getProductById(shop.id, id);

  if (!product) {
    notFound();
  }

  return (
    <main className="p-8 max-w-3xl mx-auto">
      <p className="text-sm text-gray-500 mb-2">{shop.name}</p>
      {product.images.length > 0 && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full max-w-sm rounded-lg border mb-4"
        />
      )}
      <h1 className="text-3xl font-bold">{product.name}</h1>
      <p className="text-gray-500">{product.brand}</p>
      <p className="mt-4">{product.description}</p>
      <p className="mt-4 text-2xl font-bold">
        R{(product.basePrice / 100).toFixed(2)}
      </p>
      <p className="mt-2 text-sm">
        {product.inStock ? "In stock" : "Out of stock"}
      </p>

      <div className="flex items-center">
        <AddToCartButton product={product} shopSlug={slug} />
        <FavouriteButton productId={product.id} shopId={shop.id} />
      </div>
    </main>
  );
}