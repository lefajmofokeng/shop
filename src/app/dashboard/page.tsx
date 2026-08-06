"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { getShopByOwnerId, updateShopDetails, uploadShopLogo } from "@/lib/shops";
import { getAllProducts, addProduct, updateProduct, deleteProduct, uploadProductImage } from "@/lib/products";
import { Shop, Product } from "@/lib/types";

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingShop, setLoadingShop] = useState(true);

  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState<"phone" | "accessory" | "electronics" | "laptop" | "furniture" | "home" | "beauty" | "other">("phone");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editBrand, setEditBrand] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editInStock, setEditInStock] = useState(true);
  const [editSaving, setEditSaving] = useState(false);

  const [uploadingImage, setUploadingImage] = useState(false);
  
  const [businessType, setBusinessType] = useState("");
  const [location, setLocation] = useState("");
  const [savingDetails, setSavingDetails] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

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
        setBusinessType(myShop.businessType || "");
        setDescription(myShop.description || "");
        setLocation(myShop.location || "");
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

  function startEditing(product: Product) {
    setEditingId(product.id);
    setEditName(product.name);
    setEditBrand(product.brand);
    setEditDescription(product.description);
    setEditPrice((product.basePrice / 100).toFixed(2));
    setEditInStock(product.inStock);
  }

  function cancelEditing() {
    setEditingId(null);
  }

  async function handleSaveEdit(productId: string) {
    if (!shop) return;

    const priceInCents = Math.round(parseFloat(editPrice) * 100);
    if (isNaN(priceInCents) || priceInCents <= 0) {
      alert("Please enter a valid price.");
      return;
    }

    setEditSaving(true);
    try {
      await updateProduct(shop.id, productId, {
        name: editName,
        brand: editBrand,
        description: editDescription,
        basePrice: priceInCents,
        inStock: editInStock,
      });

      const updated = await getAllProducts(shop.id);
      setProducts(updated);
      setEditingId(null);
    } catch {
      alert("Failed to save changes. Please try again.");
    } finally {
      setEditSaving(false);
    }
  }


  async function handleImageUpload(productId: string, file: File) {
    if (!shop) return;
    setUploadingImage(true);
    try {
      const url = await uploadProductImage(shop.id, productId, file);
      const product = products.find((p) => p.id === productId);
      const newImages = product ? [...product.images, url] : [url];

      await updateProduct(shop.id, productId, { images: newImages });

      const updated = await getAllProducts(shop.id);
      setProducts(updated);
    } catch {
      alert("Failed to upload image. Please try again.");
    } finally {
      setUploadingImage(false);
    }
  }


  async function handleDelete(productId: string) {
    if (!shop) return;
    const confirmed = confirm("Delete this product? This cannot be undone.");
    if (!confirmed) return;

    try {
      await deleteProduct(shop.id, productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch {
      alert("Failed to delete product. Please try again.");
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

  async function handleSaveDetails(e: React.FormEvent) {
    e.preventDefault();
    if (!shop) return;
    setSavingDetails(true);
    try {
      await updateShopDetails(shop.id, { businessType, description, location });
      setShop({ ...shop, businessType, description, location });
    } catch {
      alert("Failed to save store details. Please try again.");
    } finally {
      setSavingDetails(false);
    }
  }

  async function handleLogoUpload(file: File) {
    if (!shop) return;
    setUploadingLogo(true);
    try {
      const url = await uploadShopLogo(shop.id, file);
      await updateShopDetails(shop.id, { logoUrl: url });
      setShop({ ...shop, logoUrl: url });
    } catch {
      alert("Failed to upload logo. Please try again.");
    } finally {
      setUploadingLogo(false);
    }
  }

  return (
    <main className="p-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-1">{shop.name} — Dashboard</h1>
      <p className="text-sm text-gray-500 mb-8 mt-2">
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
            onChange={(e) =>
              setCategory(
                e.target.value as
                  | "phone"
                  | "accessory"
                  | "electronics"
                  | "laptop"
                  | "furniture"
                  | "home"
                  | "beauty"
                  | "other"
              )
            }
            className="border rounded px-3 py-2"
          >
            <option value="phone">Phone</option>
            <option value="accessory">Accessory</option>
            <option value="electronics">Electronics</option>
            <option value="laptop">Laptop / Computer</option>
            <option value="furniture">Furniture</option>
            <option value="home">Home & Garden</option>
            <option value="beauty">Beauty & Health</option>
            <option value="other">Other</option>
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
            <div key={p.id} className="border rounded p-4">
              {editingId === p.id ? (
                <div className="flex flex-col gap-3">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="border rounded px-3 py-2"
                    placeholder="Name"
                  />
                  <input
                    type="text"
                    value={editBrand}
                    onChange={(e) => setEditBrand(e.target.value)}
                    className="border rounded px-3 py-2"
                    placeholder="Brand"
                  />
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="border rounded px-3 py-2"
                    placeholder="Description"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="border rounded px-3 py-2"
                    placeholder="Price"
                  />
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={editInStock}
                      onChange={(e) => setEditInStock(e.target.checked)}
                    />
                    In stock
                  </label>

                  <div>
                    <label className="text-sm block mb-1">Upload image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(p.id, file);
                      }}
                      disabled={uploadingImage}
                    />
                    {uploadingImage && <p className="text-sm text-gray-500 mt-1">Uploading...</p>}

                    {p.images.length > 0 && (
                      <div className="flex gap-2 mt-2">
                        {p.images.map((img, i) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img key={i} src={img} alt="" className="w-16 h-16 object-cover rounded border" />
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSaveEdit(p.id)}
                      disabled={editSaving}
                      className="bg-black text-white rounded px-3 py-2 disabled:opacity-50"
                    >
                      {editSaving ? "Saving..." : "Save"}
                    </button>
                    <button
                      onClick={cancelEditing}
                      className="border rounded px-3 py-2"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-sm text-gray-500">
                      {p.brand} — {p.category} — {p.inStock ? "In stock" : "Out of stock"}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="font-bold">R{(p.basePrice / 100).toFixed(2)}</p>
                    <button
                      onClick={() => startEditing(p)}
                      className="text-sm underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-sm underline text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}