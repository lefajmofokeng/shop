"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShoppingCart, Heart } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import { useCart } from "@/lib/CartContext";
import { useOwnedShop } from "@/lib/useOwnedShop";
import TopAnnouncementBar from "./TopAnnouncementBar";

export default function Header() {
  const { user, loading } = useAuth();
  const { items, totalItems } = useCart();
  const { shop } = useOwnedShop();
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    if (!isHome) return;
    function onScroll() {
      setPastHero(window.scrollY > window.innerHeight * 0.75);
    }
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  async function handleLogout() {
    await signOut(auth);
    router.push("/");
  }

  const transparent = isHome && !pastHero;
  const cartHref = items.length > 0 ? `/store/${items[0].shopSlug}/cart` : "/";

  return (
    <>
      {isHome && <TopAnnouncementBar />}

      <header
        className={`sticky top-0 z-50 transition-colors duration-300 ${
          transparent
            ? "bg-transparent"
            : "bg-white/95 backdrop-blur-md border-b border-gray-200"
        }`}
      >
        <div className="max-w-[1200px] mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              <span
                className={`text-[15px] font-semibold tracking-tight transition-colors duration-300 ${
                  transparent ? "text-white" : "text-gray-900"
                }`}
              >
                Cronos Shop
              </span>
            </Link>

            <nav className="hidden sm:flex items-center gap-1">
              <Link
                href="/"
                className={`rounded-full px-3 py-1.5 text-sm transition-colors duration-300 ${
                  transparent
                    ? "text-white/80 hover:text-white hover:bg-white/10"
                    : "text-gray-600 hover:text-gray-900 hover:bg-blue-50"
                }`}
              >
                Home
              </Link>
              <Link
                href="/my-orders"
                className={`rounded-full px-3 py-1.5 text-sm transition-colors duration-300 ${
                  transparent
                    ? "text-white/80 hover:text-white hover:bg-white/10"
                    : "text-gray-600 hover:text-gray-900 hover:bg-blue-50"
                }`}
              >
                My Orders
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {shop && (
              <Link
                href="/dashboard"
                className={`hidden sm:flex flex-col leading-tight rounded-lg px-3 py-1.5 mr-1 transition-colors duration-300 ${
                  transparent ? "bg-white/10 hover:bg-white/20" : "bg-blue-50 hover:bg-blue-100"
                }`}
              >
                <span
                  className={`text-[10px] font-medium uppercase tracking-wide transition-colors duration-300 ${
                    transparent ? "text-white/70" : "text-blue-500"
                  }`}
                >
                  Managing
                </span>
                <span
                  className={`text-sm font-semibold transition-colors duration-300 ${
                    transparent ? "text-white" : "text-gray-900"
                  }`}
                >
                  {shop.name}
                </span>
              </Link>
            )}

            <Link
              href="/favourites"
              aria-label="Favourites"
              className={`relative p-2 rounded-full transition-colors duration-300 ${
                transparent ? "text-white/90 hover:bg-white/10" : "text-gray-600 hover:bg-blue-50"
              }`}
            >
              <Heart size={19} />
            </Link>

            <Link
              href={cartHref}
              aria-label="Cart"
              className={`relative p-2 rounded-full transition-colors duration-300 ${
                transparent ? "text-white/90 hover:bg-white/10" : "text-gray-600 hover:bg-blue-50"
              }`}
            >
              <ShoppingCart size={19} />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center h-4 w-4 rounded-full bg-blue-600 text-white text-[10px] font-medium">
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
                        className="h-8 w-8 rounded-full ring-2 ring-blue-100"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span
                        title={user.email || "Signed in"}
                        className={`text-sm transition-colors duration-300 ${
                          transparent ? "text-white/80" : "text-gray-500"
                        }`}
                      >
                        {user.email}
                      </span>
                    )}
                    <button
                      onClick={handleLogout}
                      className={`text-sm transition-colors duration-300 ${
                        transparent ? "text-white/60 hover:text-white" : "text-gray-400 hover:text-gray-900"
                      }`}
                    >
                      Log out
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    className={`ml-1 rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-300 ${
                      transparent
                        ? "bg-white text-gray-900 hover:bg-white/90"
                        : "bg-blue-600 text-white hover:bg-blue-700"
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
    </>
  );
}