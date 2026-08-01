"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { getShopByOwnerId } from "@/lib/shops";
import { getAllProducts, addProduct } from "@/lib/products";
import { Shop, Product } from "@/lib/types";
import Link from "next/link";

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingShop, setLoadingShop] = useState(true);

  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState<"phone" | "accessory">("phone");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const myShop = await getShopByOwnerId(user.uid);
      setShop(myShop);
      if (myShop) {
        const shopProducts = await getAllProducts(myShop.id);
        setProducts(shopProducts);
      }
      setLoadingShop(false);
    }
    load();
  }, [user]);

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!shop) return;

    const priceInCents = Math.round(parseFloat(price) * 100);
    if (isNaN(priceInCents) || priceInCents <= 0) {
      setError("Please enter a valid price.");
      return;
    }

    setSubmitting(true);
    try {
      await addProduct(shop.id, {
        name,
        brand,
        category,
        description,
        basePrice: priceInCents,
        inStock: true,
      });

      const updated = await getAllProducts(shop.id);
      setProducts(updated);

      setName("");
      setBrand("");
      setDescription("");
      setPrice("");
    } catch {
      setError("Failed to add product. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || loadingShop) {
    return <main className="p-8">Loading...</main>;
  }

  if (!shop) {
    return (
      <main className="p-8">
        <p>You don&apos;t own a shop yet.</p>
      </main>
    );
  }

  return (
    <main className="p-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-1">{shop.name} — Dashboard</h1>
      <Link href="/dashboard/billing" className="text-sm underline">
        Manage billing
      </Link>
      <p className="text-sm text-gray-500 mb-8">
        Manage your products below.
      </p>

      <section className="mb-12">
        <h2 className="text-xl font-semibold mb-4">Add a product</h2>
        <form onSubmit={handleAddProduct} className="flex flex-col gap-4 max-w-sm">
          <input
            type="text"
            placeholder="Product name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="border rounded px-3 py-2"
          />
          <input
            type="text"
            placeholder="Brand"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            required
            className="border rounded px-3 py-2"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as "phone" | "accessory")}
            className="border rounded px-3 py-2"
          >
            <option value="phone">Phone</option>
            <option value="accessory">Accessory</option>
          </select>
          <textarea
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className="border rounded px-3 py-2"
          />
          <input
            type="number"
            step="0.01"
            placeholder="Price (Rands, e.g. 4999.00)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            className="border rounded px-3 py-2"
          />

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="bg-black text-white rounded px-3 py-2 disabled:opacity-50"
          >
            {submitting ? "Adding..." : "Add Product"}
          </button>
        </form>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">
          Your products ({products.length})
        </h2>
        <div className="flex flex-col gap-3">
          {products.map((p) => (
            <div key={p.id} className="border rounded p-4 flex justify-between items-center">
              <div>
                <p className="font-semibold">{p.name}</p>
                <p className="text-sm text-gray-500">{p.brand} — {p.category}</p>
              </div>
              <p className="font-bold">R{(p.basePrice / 100).toFixed(2)}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}