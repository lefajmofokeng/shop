"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePlatformAdmin } from "@/lib/usePlatformAdmin";
import { getAllAdApplications, updateAdStatus } from "@/lib/ads";
import { AdApplication } from "@/lib/types";

export default function AdApplicationsPage() {
  const { isAdmin, loading } = usePlatformAdmin();
  const router = useRouter();
  const [ads, setAds] = useState<AdApplication[]>([]);
  const [loadingAds, setLoadingAds] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.push("/");
    }
  }, [loading, isAdmin, router]);

  useEffect(() => {
    async function load() {
      if (!isAdmin) return;
      const applications = await getAllAdApplications();
      setAds(applications);
      setLoadingAds(false);
    }
    load();
  }, [isAdmin]);

  async function handleStatusChange(adId: string, status: AdApplication["status"]) {
    setUpdatingId(adId);
    try {
      await updateAdStatus(adId, status);
      setAds((prev) => prev.map((ad) => (ad.id === adId ? { ...ad, status } : ad)));
    } catch {
      alert("Failed to update status. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading || loadingAds) {
    return <main className="p-8">Loading...</main>;
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold mb-1">Ad Applications</h1>
      <p className="text-gray-600 mb-8">{ads.length} total submissions</p>

      <div className="flex flex-col gap-4">
        {ads.map((ad) => (
          <div key={ad.id} className="border rounded-lg p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="font-semibold">{ad.businessName}</p>
                <p className="text-sm text-gray-500">
                  {ad.contactName} — {ad.contactEmail}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(ad.createdAt).toLocaleString()}
                </p>
              </div>
              <span
                className={`text-xs px-2 py-1 rounded ${
                  ad.status === "active"
                    ? "bg-green-100 text-green-700"
                    : ad.status === "approved"
                    ? "bg-blue-100 text-blue-700"
                    : ad.status === "rejected"
                    ? "bg-red-100 text-red-700"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {ad.status}
              </span>
            </div>

            <p className="text-sm mb-3">{ad.description}</p>

            <div className="mb-3">
              {ad.mediaType === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ad.mediaUrl} alt={ad.businessName} className="max-w-xs rounded border" />
              ) : (
                <a href={ad.mediaUrl} target="_blank" rel="noopener noreferrer" className="text-sm underline">
                  View video link
                </a>
              )}
            </div>

            <p className="text-xs text-gray-500 mb-3">
              Links to:{" "}
              <a href={ad.linkUrl} target="_blank" rel="noopener noreferrer" className="underline">
                {ad.linkUrl}
              </a>
            </p>

            <div className="flex gap-3">
              {ad.status === "pending" && (
                <>
                  <button
                    onClick={() => handleStatusChange(ad.id, "approved")}
                    disabled={updatingId === ad.id}
                    className="text-sm underline text-green-700"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleStatusChange(ad.id, "rejected")}
                    disabled={updatingId === ad.id}
                    className="text-sm underline text-red-600"
                  >
                    Reject
                  </button>
                </>
              )}
              {ad.status === "approved" && (
                <button
                  onClick={() => handleStatusChange(ad.id, "active")}
                  disabled={updatingId === ad.id}
                  className="text-sm underline text-green-700"
                >
                  Mark as Active (paid)
                </button>
              )}
              {ad.status === "active" && (
                <button
                  onClick={() => handleStatusChange(ad.id, "approved")}
                  disabled={updatingId === ad.id}
                  className="text-sm underline text-gray-600"
                >
                  Deactivate
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}