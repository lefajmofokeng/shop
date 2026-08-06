"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { createShop, getShopBySlug } from "@/lib/shops";
import { useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { getShopByOwnerId } from "@/lib/shops";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
}

export default function SignupShopPage() {
  const router = useRouter();
  const [shopName, setShopName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();

    useEffect(() => {
        async function checkExistingShop() {
          if (!user) return;
          const existingShop = await getShopByOwnerId(user.uid);
          if (existingShop) {
            router.push("/dashboard");
          }
        }
        checkExistingShop();
      }, [user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const slug = slugify(shopName);

      if (!slug) {
        setError("Please enter a valid store name.");
        setLoading(false);
        return;
      }

      const existing = await getShopBySlug(slug);
      if (existing) {
        setError("A store with a similar name already exists. Please choose a different name.");
        setLoading(false);
        return;
      }

      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const shopId = await createShop(userCredential.user.uid, shopName, slug);

      router.push(`/store/${slug}`);
      void shopId;
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="p-8 max-w-sm mx-auto">
      <h1 className="text-2xl font-bold mb-2">Create your store</h1>
      <p className="text-sm text-gray-600 mb-6">
        Set up your shop and start selling in minutes.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <input
            type="text"
            placeholder="Store name (e.g. Jane's Phones)"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            required
            className="border rounded px-3 py-2 w-full"
          />
          {shopName && (
            <p className="text-xs text-gray-500 mt-1">
              Your store URL will be:{" "}
              <span className="font-mono">/store/{slugify(shopName)}</span>
            </p>
          )}
        </div>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="border rounded px-3 py-2"
        />
        <input
          type="password"
          placeholder="Password (min 6 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          className="border rounded px-3 py-2"
        />
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
          ⚠️ Your store name can be changed later, but your store URL cannot. Choose carefully.
        </p>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="bg-black text-white rounded px-3 py-2 disabled:opacity-50"
        >
          {loading ? "Creating your store..." : "Create Store"}
        </button>
      </form>
    </main>
  );
}