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
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        <Link href="/" className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-blue-600" />
          <span className="text-[15px] font-semibold tracking-tight text-gray-900">
            Cronos Shop
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          <Link
            href="/"
            className="rounded-full px-3 py-1.5 text-sm text-gray-600 transition-colors hover:bg-blue-50 hover:text-gray-900"
          >
            Home
          </Link>
          <Link
            href="/favourites"
            className="rounded-full px-3 py-1.5 text-sm text-gray-600 transition-colors hover:bg-blue-50 hover:text-gray-900"
          >
            Favourites
          </Link>
          <Link
            href="/my-orders"
            className="rounded-full px-3 py-1.5 text-sm text-gray-600 transition-colors hover:bg-blue-50 hover:text-gray-900"
          >
            My Orders
          </Link>
          <Link
            href={items.length > 0 ? `/store/${items[0].shopSlug}/cart` : "/"}
            className="rounded-full px-3 py-1.5 text-sm text-gray-600 transition-colors hover:bg-blue-50 hover:text-gray-900"
          >
            Cart
            {totalItems > 0 && (
              <span className="ml-1.5 rounded-full bg-blue-600 px-1.5 py-0.5 text-xs font-medium text-white">
                {totalItems}
              </span>
            )}
          </Link>

          <div className="ml-3 flex items-center gap-3 border-l border-gray-200 pl-3">
            {!loading && (
              <>
                {user ? (
                  <div className="flex items-center gap-3">
                    {shop && (
                      <Link
                        href="/dashboard"
                        className="flex flex-col leading-tight rounded-lg bg-blue-50 px-3 py-1.5 transition-colors hover:bg-blue-100"
                      >
                        <span className="text-[10px] font-medium uppercase tracking-wide text-blue-500">
                          Managing
                        </span>
                        <span className="text-sm font-semibold text-gray-900">
                          {shop.name}
                        </span>
                      </Link>
                    )}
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
                        className="text-sm text-gray-500"
                      >
                        {user.email}
                      </span>
                    )}
                    <button
                      onClick={handleLogout}
                      className="text-sm text-gray-400 transition-colors hover:text-gray-900"
                    >
                      Log out
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    className="rounded-full bg-blue-600 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                  >
                    Login
                  </Link>
                )}
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}