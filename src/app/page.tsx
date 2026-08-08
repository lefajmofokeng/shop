import Link from "next/link";
import { getActiveShops } from "@/lib/shops";
import { getActiveAds } from "@/lib/ads";
import AdCarousel from "@/components/AdCarousel";
import HeroBackground from "@/components/HeroBackground";
import Header from "@/components/header";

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
    <main className="w-full bg-white min-h-screen relative">
      {/* Fixed Transparent Header (Turns floating pill on scroll) */}
      <Header />

      {/* 100% Width Hero outer container with 8px margin spacing */}
      <div className="w-full px-2 sm:px-4 pt-2 mb-16">
        <section className="relative w-full overflow-hidden rounded-[28px] bg-gray-950 text-white min-h-[820px] flex items-center shadow-2xl border border-gray-800/80">
          <HeroBackground />
          <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-black/30 z-0" />

          {/* Hero Content aligned to 1200px width */}
          <div className="relative z-10 w-full max-w-[1200px] mx-auto px-6 sm:px-10 pt-28 pb-16">
            <div className="max-w-2xl space-y-6">

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-[1.08]">
                Open your <span className="text-blue-400">own store</span>
                <br />
                without touching code.
              </h1>

              <p className="text-gray-300 text-base sm:text-lg leading-relaxed max-w-xl font-normal">
                Cronos Shop gives South African phone and accessory sellers a store,
                secure payments, and customers — all in one place.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  href="/signup-shop"
                  className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-full px-7 py-3.5 transition-all shadow-xl hover:scale-[1.02]"
                >
                  Create your store
                </Link>
                <Link
                  href="/login"
                  className="border border-white/30 hover:border-white bg-black/40 hover:bg-black/60 text-white text-sm font-bold rounded-full px-7 py-3.5 transition-all backdrop-blur-md"
                >
                  Log in
                </Link>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-gray-300 pt-1">
                {shops.length} {shops.length === 1 ? "store" : "stores"} open right now
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Browse Stores Section */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-gray-100 pb-5 mb-8 gap-2">
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Browse stores</h2>
            <p className="text-gray-500 text-sm mt-0.5">
              Discover verified shops selling phones and accessories near you.
            </p>
          </div>
          <span className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">
            {shops.length} Active Stores
          </span>
        </div>

        {shops.length === 0 ? (
          <div className="border border-dashed border-gray-200 rounded-3xl p-16 text-center bg-gray-50">
            <p className="text-gray-500 font-medium">No stores available yet. Be the first!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {shops.map((s) => (
              <Link
                key={s.id}
                href={`/store/${s.slug}`}
                className="group bg-white border border-gray-200/90 hover:border-black rounded-2xl p-6 transition-all duration-200 shadow-sm hover:shadow-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-4 mb-4">
                    {s.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={s.logoUrl}
                        alt={s.name}
                        className="w-12 h-12 rounded-full object-cover border border-gray-100 shadow-sm"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center font-black text-lg shadow-sm">
                        {(s.name || "?").charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors text-base">
                        {s.name || "Unnamed store"}
                      </h3>
                      {s.location && (
                        <p className="text-xs font-medium text-gray-400 mt-0.5">📍 {s.location}</p>
                      )}
                    </div>
                  </div>

                  {(s.shopCategory || s.sellerType) && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {s.shopCategory && (
                        <span className="text-[11px] font-bold text-blue-700 bg-blue-50 rounded-md px-2.5 py-1">
                          {categoryLabels[s.shopCategory] || s.shopCategory}
                        </span>
                      )}
                      {s.sellerType && (
                        <span className="text-[11px] font-semibold text-gray-600 bg-gray-100 rounded-md px-2.5 py-1">
                          {s.sellerType === "business" ? "Registered business" : "Individual seller"}
                        </span>
                      )}
                    </div>
                  )}

                  {s.description && (
                    <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                      {s.description}
                    </p>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-gray-900 group-hover:text-blue-600">
                  <span>Visit Store</span>
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Ads Section */}
      <div className="w-full px-2 sm:px-4 mb-24">
        <AdCarousel ads={ads} />
      </div>
{/* Customer Stories Section */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-24">
        {/* Left-aligned Title */}
        <div className="mb-10 text-left">
          <span className="text-xs font-extrabold uppercase tracking-widest text-blue-600 block mb-2">
            Real Impact
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 tracking-tight">
            Customer Stories
          </h2>
        </div>

        {/* 60% / 40% Split Outer Container */}
        <div className="bg-gray-50 border border-gray-200/80 rounded-[28px] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[440px]">
          {/* Left Side (~60% width): Quote, Name, Occupation with padding */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-8 p-8 sm:p-12">
            <div className="space-y-4">
              <span className="text-5xl text-blue-600 font-serif leading-none block">“</span>
              <p className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 leading-snug tracking-tight">
                Setting up our storefront on Cronos Shop doubled our monthly accessory sales within 30 days. It eliminated all technical hassle so we could focus purely on fulfilling orders.
              </p>
            </div>

            <div className="pt-4 border-t border-gray-200/80">
              <h3 className="text-lg font-black text-gray-900">Sibusiso Nkosi</h3>
              <p className="text-sm font-semibold text-gray-500">Founder & CEO, TechGear SA</p>
            </div>
          </div>

          {/* Right Side (~40% width): Image spanning 100% height and touching container top/right/bottom edges */}
          <div className="lg:col-span-5 relative w-full min-h-[320px] lg:min-h-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=1000"
              alt="Customer Story - Sibusiso Nkosi"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    </main>
  );
}