"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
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

  async function handleLogout() {
    await signOut(auth);
    router.push("/");
  }

  return (
    <header className="border-b sticky top-0 bg-white z-10">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
        <Link href="/" className="text-xl font-bold">
          Cronos Shop
        </Link>

        <nav className="flex items-center gap-6">
          <Link href="/" className="hover:underline">
            Home
          </Link>
          <Link href="/favourites" className="hover:underline">
            Favourites
          </Link>
          <Link href="/my-orders" className="hover:underline">
            My Orders
          </Link>
          <Link
            href={items.length > 0 ? `/store/${items[0].shopSlug}/cart` : "/"}
            className="hover:underline"
          >
            Cart {totalItems > 0 && `(${totalItems})`}
          </Link>

          {!loading && (
            <>
              {user ? (
                <div className="flex items-center gap-4">
                  {shop && (
                    <Link href="/dashboard" className="text-sm font-medium underline">
                      {shop.name} Dashboard
                    </Link>
                  )}
                  {user.photoURL ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.photoURL}
                      alt={user.email || "Profile"}
                      className="w-8 h-8 rounded-full"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="text-sm text-gray-600">{user.email}</span>
                  )}
                  <button onClick={handleLogout} className="hover:underline">
                    Log out
                  </button>
                </div>
              ) : (
                <Link href="/login" className="hover:underline">
                  Login
                </Link>
              )}
            </>
          )}
        </nav>
      </div>
    </header>
  );
}