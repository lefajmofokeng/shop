import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  getDoc,
} from "firebase/firestore";
import { db } from "./firebase";
import { WishlistItem } from "./types";

export async function addToWishlist(
  userId: string,
  productId: string,
  shopId: string
): Promise<void> {
  const ref = doc(db, "users", userId, "wishlist", productId);
  await setDoc(ref, {
    productId,
    shopId,
    addedAt: Date.now(),
  });
}

export async function removeFromWishlist(
  userId: string,
  productId: string
): Promise<void> {
  const ref = doc(db, "users", userId, "wishlist", productId);
  await deleteDoc(ref);
}

export async function isInWishlist(
  userId: string,
  productId: string
): Promise<boolean> {
  const ref = doc(db, "users", userId, "wishlist", productId);
  const snap = await getDoc(ref);
  return snap.exists();
}

export async function getWishlist(userId: string): Promise<WishlistItem[]> {
  const snapshot = await getDocs(collection(db, "users", userId, "wishlist"));
  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      productId: data.productId,
      shopId: data.shopId,
      addedAt: data.addedAt,
    };
  });
}

import { getProductById } from "./products";
import { Product } from "./types";

export interface WishlistProductEntry {
  product: Product;
  addedAt: number;
}

export async function getWishlistWithProducts(
  userId: string
): Promise<WishlistProductEntry[]> {
  const items = await getWishlist(userId);

  const results = await Promise.all(
    items.map(async (item) => {
      const product = await getProductById(item.shopId, item.productId);
      return product ? { product, addedAt: item.addedAt } : null;
    })
  );

  return results.filter((entry): entry is WishlistProductEntry => entry !== null);
}