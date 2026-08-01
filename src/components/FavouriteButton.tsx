"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { addToWishlist, removeFromWishlist, isInWishlist } from "@/lib/wishlist";
import { useRouter } from "next/navigation";

export default function FavouriteButton({
  productId,
  shopId,
}: {
  productId: string;
  shopId: string;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function check() {
      if (!user) {
        setChecking(false);
        return;
      }
      const result = await isInWishlist(user.uid, productId);
      setSaved(result);
      setChecking(false);
    }
    check();
  }, [user, productId]);

  async function handleClick() {
    if (!user) {
      router.push("/login");
      return;
    }

    if (saved) {
      await removeFromWishlist(user.uid, productId);
      setSaved(false);
    } else {
      await addToWishlist(user.uid, productId, shopId);
      setSaved(true);
    }
  }

  if (loading || checking) {
    return null;
  }

  return (
    <button
      onClick={handleClick}
      className="border rounded px-4 py-2 mt-4 ml-3"
    >
      {saved ? "♥ Saved" : "♡ Save to Favourites"}
    </button>
  );
}