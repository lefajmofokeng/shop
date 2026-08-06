"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { getShopByOwnerId, updateShopDetails, uploadShopLogo } from "@/lib/shops";
import { Shop } from "@/lib/types";

export default function StoreDetailsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);

  const [businessType, setBusinessType] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [savingDetails, setSavingDetails] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const [name, setName] = useState("");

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
        setName(myShop.name);
        setBusinessType(myShop.businessType || "");
        setDescription(myShop.description || "");
        setLocation(myShop.location || "");
      }
      setLoading(false);
    }
    load();
  }, [user]);

  async function handleSaveDetails(e: React.FormEvent) {
    e.preventDefault();
    if (!shop) return;
    setSavingDetails(true);
    try {
      await updateShopDetails(shop.id, { name, businessType, description, location });
      setShop({ ...shop, name, businessType, description, location });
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

  if (authLoading || loading) {
    return <main className="p-8">Loading...</main>;
  }

  if (!shop) {
    return <main className="p-8">You don&apos;t own a shop yet.</main>;
  }

  return (
    <main className="p-8 max-w-lg">
      <h1 className="text-3xl font-bold mb-1">Store Details</h1>
      <p className="text-sm text-gray-500 mb-8">
        Your store URL is <span className="font-mono">/store/{shop.slug}</span> — this cannot be changed.
      </p>

      <div className="mb-4">
        <label className="text-sm block mb-1">Store logo</label>
        {shop.logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shop.logoUrl} alt={shop.name} className="w-20 h-20 object-cover rounded border mb-2" />
        )}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleLogoUpload(file);
          }}
          disabled={uploadingLogo}
        />
        {uploadingLogo && <p className="text-sm text-gray-500 mt-1">Uploading...</p>}
      </div>

      <form onSubmit={handleSaveDetails} className="flex flex-col gap-4">
        <input
          type="text"
          placeholder="Store name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="border rounded px-3 py-2"
        />
        
        <input
          type="text"
          placeholder="Business type (e.g. Phone Retailer)"
          value={businessType}
          onChange={(e) => setBusinessType(e.target.value)}
          className="border rounded px-3 py-2"
        />
        <textarea
          placeholder="Short description of your store"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="border rounded px-3 py-2"
        />
        <input
          type="text"
          placeholder="Location (e.g. Durban, KZN)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="border rounded px-3 py-2"
        />
        <button
          type="submit"
          disabled={savingDetails}
          className="bg-black text-white rounded px-3 py-2 disabled:opacity-50"
        >
          {savingDetails ? "Saving..." : "Save Store Details"}
        </button>
      </form>
    </main>
  );
}