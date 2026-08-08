"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, Heart } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import { useCart } from "@/lib/CartContext";

export default function FloatingNav() {
  const { user, loading } = useAuth();
  const { items, totalItems } = useCart();
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setIsScrolled(window.scrollY > 180);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function handleLogout() {
    await signOut(auth);
    router.push("/");
  }

  const cartHref = items.length > 0 ? `/store/${items[0].shopSlug}/cart` : "/";

  if (!isScrolled) return null;

  return (
    <div className="fixed top-4 left-0 right-0 z-50 px-4 transition-all duration-300">
      <div className="max-w-[1200px] mx-auto">
        <nav className="bg-white/95 backdrop-blur-md text-gray-900 rounded-full border border-gray-200/90 shadow-xl px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              <span className="text-base font-black tracking-tighter text-gray-900">
                Cronos Shop
              </span>
            </Link>
            <div className="hidden sm:flex items-center gap-4 text-xs font-bold text-gray-700">
              <Link href="/" className="hover:text-black">Products</Link>
              <Link href="/my-orders" className="hover:text-black">My Orders</Link>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/favourites" className="p-2 text-gray-700 hover:bg-gray-100 rounded-full">
              <Heart size={18} />
            </Link>
            <Link href={cartHref} className="relative p-2 text-gray-700 hover:bg-gray-100 rounded-full">
              <ShoppingCart size={18} />
              {totalItems > 0 && (
                <span className="absolute top-0.5 right-0.5 flex items-center justify-center h-4 w-4 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                  {totalItems}
                </span>
              )}
            </Link>
            {!loading && (
              user ? (
                <button onClick={handleLogout} className="text-xs font-bold text-gray-600 hover:text-black ml-2">
                  Log out
                </button>
              ) : (
                <Link href="/login" className="bg-black text-white text-xs font-bold px-4 py-1.5 rounded-full ml-2">
                  Sign in
                </Link>
              )
            )}
          </div>
        </nav>
      </div>
    </div>
  );
}