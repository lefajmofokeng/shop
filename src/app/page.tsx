import Link from "next/link";
import { getActiveShops } from "@/lib/shops";

const categoryLabels: Record<string, string> = {
  "phones-accessories": "Phones & Accessories",
  electronics: "Electronics",
  laptops: "Laptops & Computers",
  furniture: "Furniture",
  home: "Home & Garden",
  beauty: "Beauty & Health",
  other: "Other",
};

export const dynamic = "force-dynamic";
export default async function Home() {
  const shops = await getActiveShops();

  return (
    <main className="p-8 max-w-5xl mx-auto">
      <div className="text-center mt-8 mb-16">
        <h1 className="text-4xl font-bold mb-4">Cronos Shop</h1>
        <p className="text-lg text-gray-600 mb-8">
          The platform for launching your own phone and accessory store online.
        </p>

        <div className="flex items-center justify-center gap-4">
          <Link href="/signup-shop" className="bg-black text-white rounded px-6 py-3">
            Create your store
          </Link>
          <Link href="/login" className="border rounded px-6 py-3">
            Log in
          </Link>
        </div>
      </div>

      <section>
        <h2 className="text-2xl font-bold mb-6">Browse stores</h2>

        {shops.length === 0 ? (
          <p className="text-gray-500">No stores available yet. Be the first!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {shops.map((shop) => (
              <Link
                key={shop.id}
                href={`/store/${shop.slug}`}
                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                {shop.logoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={shop.logoUrl}
                    alt={shop.name}
                    className="w-16 h-16 object-cover rounded-full border mb-3"
                  />
                )}
                <h3 className="text-lg font-semibold">{shop.name}</h3>
                <p className="text-sm text-gray-500">
                  {shop.shopCategory && categoryLabels[shop.shopCategory]}
                  {shop.shopCategory && shop.sellerType && " · "}
                  {shop.sellerType === "business" ? "Registered business" : shop.sellerType === "individual" ? "Individual seller" : ""}
                </p>
                {shop.businessType && (
                  <p className="text-sm text-gray-500">{shop.businessType}</p>
                )}
                {shop.description && (
                  <p className="text-sm mt-2">{shop.description}</p>
                )}
                {shop.location && (
                  <p className="text-xs text-gray-400 mt-2">📍 {shop.location}</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}