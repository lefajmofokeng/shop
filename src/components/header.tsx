"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, Heart } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import { useCart } from "@/lib/CartContext";
import { useOwnedShop } from "@/lib/useOwnedShop";

export default function Header() {
  const { user, loading } = useAuth();
  const { items, totalItems } = useCart();
  const { shop } = useOwnedShop();
  const router = useRouter();

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      // Toggle floating navigation state when scrolling past 40px
      setIsScrolled(window.scrollY > 40);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function handleLogout() {
    await signOut(auth);
    router.push("/");
  }

  const cartHref = items.length > 0 ? `/store/${items[0].shopSlug}/cart` : "/";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pt-3 px-4 transition-all duration-300">
      <div
        className={`mx-auto max-w-[1200px] transition-all duration-300 flex items-center justify-between px-6 py-3.5 ${
          isScrolled
            ? "bg-white/90 backdrop-blur-md text-gray-900 rounded-full border border-gray-200/80 shadow-xl"
            : "bg-transparent text-white"
        }`}
      >
        {/* Left Navigation */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full transition-colors ${
                isScrolled ? "bg-blue-600" : "bg-blue-400"
              }`}
            />
            <span className="text-lg font-black tracking-tighter">
              Cronos Shop
            </span>
          </Link>

          <nav className="hidden sm:flex items-center gap-1">
            <Link
              href="/"
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                isScrolled
                  ? "text-gray-700 hover:text-black hover:bg-gray-100"
                  : "text-gray-200 hover:text-white hover:bg-white/10"
              }`}
            >
              Products
            </Link>
            <Link
              href="/my-orders"
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                isScrolled
                  ? "text-gray-700 hover:text-black hover:bg-gray-100"
                  : "text-gray-200 hover:text-white hover:bg-white/10"
              }`}
            >
              My Orders
            </Link>
          </nav>
        </div>

        {/* Right Nav & Action Icons */}
        <div className="flex items-center gap-2">
          {shop && (
            <Link
              href="/dashboard"
              className={`hidden sm:flex flex-col leading-tight rounded-lg px-3 py-1 mr-1 transition-colors border ${
                isScrolled
                  ? "bg-gray-100 border-gray-200 hover:bg-gray-200 text-gray-900"
                  : "bg-black/40 border-white/10 hover:bg-black/60 text-white backdrop-blur-md"
              }`}
            >
              <span className="text-[8px] font-bold uppercase tracking-wider text-blue-400">
                Managing
              </span>
              <span className="text-xs font-semibold">{shop.name}</span>
            </Link>
          )}

          <Link
            href="/favourites"
            aria-label="Favourites"
            className={`p-2 rounded-full transition-colors ${
              isScrolled
                ? "text-gray-700 hover:bg-gray-100 hover:text-black"
                : "text-gray-200 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Heart size={18} />
          </Link>

          <Link
            href={cartHref}
            aria-label="Cart"
            className={`relative p-2 rounded-full transition-colors ${
              isScrolled
                ? "text-gray-700 hover:bg-gray-100 hover:text-black"
                : "text-gray-200 hover:bg-white/10 hover:text-white"
            }`}
          >
            <ShoppingCart size={18} />
            {totalItems > 0 && (
              <span className="absolute top-0.5 right-0.5 flex items-center justify-center h-4 w-4 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                {totalItems}
              </span>
            )}
          </Link>

          {!loading && (
            <>
              {user ? (
                <div className="flex items-center gap-2 ml-1">
                  {user.photoURL ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.photoURL}
                      alt={user.email || "Profile"}
                      title={user.email || "Signed in"}
                      className="h-8 w-8 rounded-full ring-2 ring-blue-500/30 object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span
                      title={user.email || "Signed in"}
                      className={`text-xs font-medium truncate max-w-[100px] ${
                        isScrolled ? "text-gray-700" : "text-gray-200"
                      }`}
                    >
                      {user.email}
                    </span>
                  )}
                  <button
                    onClick={handleLogout}
                    className={`text-xs font-bold transition-colors ${
                      isScrolled
                        ? "text-gray-500 hover:text-black"
                        : "text-gray-300 hover:text-white"
                    }`}
                  >
                    Log out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className={`ml-1 rounded-full px-4 py-1.5 text-xs font-extrabold transition-all shadow-sm ${
                    isScrolled
                      ? "bg-black text-white hover:bg-gray-800"
                      : "bg-white text-black hover:bg-gray-200"
                  }`}
                >
                  Sign in
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}