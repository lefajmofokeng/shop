"use client";

import { useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { getShopByOwnerId } from "./shops";
import { Shop } from "./types";

export function useOwnedShop() {
  const { user, loading: authLoading } = useAuth();
  const [shop, setShop] = useState<Shop | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function check() {
      if (!user) {
        setShop(null);
        setChecking(false);
        return;
      }
      const myShop = await getShopByOwnerId(user.uid);
      setShop(myShop);
      setChecking(false);
    }
    if (!authLoading) {
      check();
    }
  }, [user, authLoading]);

  return { shop, loading: authLoading || checking };
}