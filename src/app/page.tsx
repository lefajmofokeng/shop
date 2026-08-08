import Link from "next/link";
import { getActiveShops } from "@/lib/shops";
import { getActiveAds } from "@/lib/ads";
import AdCarousel from "@/components/AdCarousel";
import HeroBackground from "@/components/HeroBackground";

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
  const ads = await getActiveAds();

  return (
    <main>
      {/* Hero — pinned behind the content that scrolls over it */}
      {/* Hero */}
      <section className="relative mx-[5px] sm:mx-2 mt-[5px] sm:mt-2 rounded-2xl overflow-hidden h-[640px]">
        <HeroBackground />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/10" />

        <div className="relative h-full max-w-[1200px] mx-auto px-6 flex flex-col justify-center items-start text-left">
          <span className="inline-block text-xs font-medium text-white bg-white/10 backdrop-blur-sm rounded-full px-3 py-1 mb-6 border border-white/20">
            South African marketplace
          </span>

          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight text-white leading-[1.05] mb-5 max-w-xl">
            Open your <span className="text-blue-400">own store</span>
            <br />
            without touching a line of code
          </h1>

          <p className="text-white/70 text-lg max-w-md mb-8">
            Cronos Shop gives South African phone and accessory sellers a store,
            secure payments, and customers — all in one place.
          </p>

          <div className="flex items-center gap-3 mb-8">
            <Link
              href="/signup-shop"
              className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-full px-6 py-3 transition-colors"
            >
              Create your store
            </Link>
            <Link
              href="/login"
              className="border border-white/30 hover:border-white/60 text-white text-sm font-medium rounded-full px-6 py-3 transition-colors"
            >
              Log in
            </Link>
          </div>

          <div className="flex items-center gap-2 text-sm text-white/60">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            {shops.length} {shops.length === 1 ? "store" : "stores"} open right now
          </div>
        </div>
      </section>

      {/* Content rises up over the pinned hero */}
      <div className="relative z-10 bg-white rounded-t-[2rem] shadow-[0_-20px_60px_rgba(0,0,0,0.15)]">
        <section className="max-w-6xl mx-auto px-6 pt-14 pb-16">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-1">Browse stores</h2>
            <p className="text-gray-500 text-sm">
              Discover shops selling phones and accessories near you.
            </p>
          </div>

          {shops.length === 0 ? (
            <div className="border border-dashed border-gray-300 rounded-xl p-12 text-center">
              <p className="text-gray-500">No stores available yet. Be the first!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {shops.map((shop) => (
                <Link
                  key={shop.id}
                  href={`/store/${shop.slug}`}
                  className="group border border-gray-200 hover:border-blue-200 rounded-xl p-5 transition-all hover:shadow-[0_4px_20px_rgba(37,99,235,0.08)]"
                >
                  {shop.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={shop.logoUrl}
                      alt={shop.name}
                      className="w-12 h-12 rounded-full object-cover border border-gray-200 mb-4"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-semibold mb-4">
                      {(shop.name || "?").charAt(0).toUpperCase()}
                    </div>
                  )}

                  <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                    {shop.name || "Unnamed store"}
                  </h3>

                  {(shop.shopCategory || shop.sellerType) && (
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {shop.shopCategory && (
                        <span className="text-[11px] font-medium text-blue-600 bg-blue-50 rounded-full px-2 py-0.5">
                          {categoryLabels[shop.shopCategory] || shop.shopCategory}
                        </span>
                      )}
                      {shop.sellerType && (
                        <span className="text-[11px] font-medium text-gray-500 bg-gray-100 rounded-full px-2 py-0.5">
                          {shop.sellerType === "business" ? "Registered business" : "Individual seller"}
                        </span>
                      )}
                    </div>
                  )}

                  {shop.description && (
                    <p className="text-sm text-gray-500 mb-2 line-clamp-2">{shop.description}</p>
                  )}

                  {shop.location && <p className="text-xs text-gray-400">📍 {shop.location}</p>}
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Advertising — bigger, modern placement */}
        <section className="bg-gray-950 py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="mb-8">
              <span className="inline-block text-xs font-medium text-blue-400 bg-blue-400/10 rounded-full px-3 py-1 mb-3">
                Featured partners
              </span>
              <h2 className="text-3xl font-semibold text-white mb-1">Advertise your business</h2>
              <p className="text-white/50 text-sm max-w-md">
                Put your brand in front of shoppers actively browsing Cronos Shop every day.
              </p>
            </div>
            <div className="rounded-2xl overflow-hidden shadow-2xl">
              <AdCarousel ads={ads} />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}