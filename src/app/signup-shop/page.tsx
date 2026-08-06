"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { createShop, getShopBySlug } from "@/lib/shops";
import { useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { getShopByOwnerId } from "@/lib/shops";
import { signInWithPopup } from "firebase/auth";
import { googleProvider } from "@/lib/firebase";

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
  const [shopCategory, setShopCategory] = useState("");
  const [sellerType, setSellerType] = useState<"individual" | "business">("individual");
  const [location, setLocation] = useState("");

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

      if (!shopCategory) {
        setError("Please select a store category.");
        setLoading(false);
        return;
      }

      if (!location) {
        setError("Please enter your store's location.");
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
      const shopId = await createShop(
        userCredential.user.uid,
        shopName,
        slug,
        shopCategory,
        sellerType,
        location
      );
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

  async function handleGoogleSignup() {
    setError("");

    const slug = slugify(shopName);

    if (!slug) {
      setError("Please enter a valid store name.");
      return;
    }
    if (!shopCategory) {
      setError("Please select a store category.");
      return;
    }
    if (!location) {
      setError("Please enter your store's location.");
      return;
    }

    setLoading(true);
    try {
      const existing = await getShopBySlug(slug);
      if (existing) {
        setError("A store with a similar name already exists. Please choose a different name.");
        setLoading(false);
        return;
      }

      const userCredential = await signInWithPopup(auth, googleProvider);
      const shopId = await createShop(
        userCredential.user.uid,
        shopName,
        slug,
        shopCategory,
        sellerType,
        location
      );

      router.push(`/store/${slug}`);
      void shopId;
    } catch {
      setError("Google sign-up failed. Please try again.");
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

        <select
          value={shopCategory}
          onChange={(e) => setShopCategory(e.target.value)}
          required
          className="border rounded px-3 py-2"
        >
          <option value="">Select a category</option>
          <option value="phone">Phone</option>
          <option value="accessory">Accessory</option>
          <option value="electronics">Electronics</option>
          <option value="laptop">Laptop</option>
          <option value="furniture">Furniture</option>
          <option value="home">Home</option>
          <option value="beauty">Beauty</option>
          <option value="other">Other</option>
        </select>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="sellerType"
              checked={sellerType === "individual"}
              onChange={() => setSellerType("individual")}
            />
            Individual
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="sellerType"
              checked={sellerType === "business"}
              onChange={() => setSellerType("business")}
            />
            Business
          </label>
        </div>

        <input
          type="text"
          placeholder="Store location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          required
          className="border rounded px-3 py-2"
        />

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

      <div className="my-4 text-center text-sm text-gray-400">or</div>

      <button
        onClick={handleGoogleSignup}
        disabled={loading}
        className="border rounded px-3 py-2 w-full disabled:opacity-50"
      >
        Continue with Google
      </button>
    </main>
  );
}