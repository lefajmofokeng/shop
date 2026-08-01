"use client";

import { useEffect, useState } from "react";
import { useAuth } from "./AuthContext";

export function usePlatformAdmin() {
  const { user, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function check() {
      if (!user) {
        setIsAdmin(false);
        setChecking(false);
        return;
      }
      const tokenResult = await user.getIdTokenResult();
      setIsAdmin(tokenResult.claims.platformAdmin === true);
      setChecking(false);
    }
    if (!authLoading) {
      check();
    }
  }, [user, authLoading]);

  return { isAdmin, loading: authLoading || checking };
}