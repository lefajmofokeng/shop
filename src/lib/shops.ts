import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  addDoc,
  limit,
  updateDoc,
} from "firebase/firestore";
import { db } from "./firebase";
import { Shop } from "./types";
import { storage } from "./firebase";
import { ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";

export async function getShopBySlug(slug: string): Promise<Shop | null> {
  const q = query(
    collection(db, "shops"),
    where("slug", "==", slug),
    limit(1)
  );
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  const docSnap = snapshot.docs[0];
  const data = docSnap.data();

  return {
    id: docSnap.id,
    ownerId: data.ownerId,
    name: data.name,
    slug: data.slug,
    createdAt: data.createdAt,
    subscriptionStatus: data.subscriptionStatus,
    trialEndsAt: data.trialEndsAt,
    payfastToken: data.payfastToken,
    logoUrl: data.logoUrl,
    businessType: data.businessType,
    description: data.description,
    location: data.location,
    shopCategory: data.shopCategory,
    sellerType: data.sellerType,
  };
}

export async function getShopById(shopId: string): Promise<Shop | null> {
  const docRef = doc(db, "shops", shopId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  const data = docSnap.data();
  return {
    id: docSnap.id,
    ownerId: data.ownerId,
    name: data.name,
    slug: data.slug,
    createdAt: data.createdAt,
    subscriptionStatus: data.subscriptionStatus,
    trialEndsAt: data.trialEndsAt,
    payfastToken: data.payfastToken,
    logoUrl: data.logoUrl,
    businessType: data.businessType,
    description: data.description,
    location: data.location,
    shopCategory: data.shopCategory,
    sellerType: data.sellerType,
  };
}

export async function createShop(
  ownerId: string,
  name: string,
  slug: string,
  shopCategory: string,
  sellerType: "individual" | "business",
  location: string
): Promise<string> {
  const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

  const docRef = await addDoc(collection(db, "shops"), {
    ownerId,
    name,
    slug,
    createdAt: Date.now(),
    subscriptionStatus: "trialing",
    trialEndsAt: Date.now() + FOURTEEN_DAYS_MS,
    shopCategory,
    sellerType,
    location,
  });
  return docRef.id;
}

export async function getShopByOwnerId(ownerId: string): Promise<Shop | null> {
  const q = query(
    collection(db, "shops"),
    where("ownerId", "==", ownerId),
    limit(1)
  );
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  const docSnap = snapshot.docs[0];
  const data = docSnap.data();

  return {
    id: docSnap.id,
    ownerId: data.ownerId,
    name: data.name,
    slug: data.slug,
    createdAt: data.createdAt,
    subscriptionStatus: data.subscriptionStatus,
    trialEndsAt: data.trialEndsAt,
    payfastToken: data.payfastToken,
    logoUrl: data.logoUrl,
    businessType: data.businessType,
    description: data.description,
    location: data.location,
    shopCategory: data.shopCategory,
    sellerType: data.sellerType,
  };
}

export function isShopActive(shop: Shop): boolean {
  if (shop.subscriptionStatus === "active") {
    return true;
  }
  if (shop.subscriptionStatus === "trialing" && shop.trialEndsAt > Date.now()) {
    return true;
  }
  return false;
}

export async function getAllShops(): Promise<Shop[]> {
  const snapshot = await getDocs(collection(db, "shops"));
  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
    id: docSnap.id,
    ownerId: data.ownerId,
    name: data.name,
    slug: data.slug,
    createdAt: data.createdAt,
    subscriptionStatus: data.subscriptionStatus,
    trialEndsAt: data.trialEndsAt,
    payfastToken: data.payfastToken,
    logoUrl: data.logoUrl,
    businessType: data.businessType,
    description: data.description,
    location: data.location,
    shopCategory: data.shopCategory,
    sellerType: data.sellerType,
  };
  });
}

export async function updateShopStatus(
  shopId: string,
  status: Shop["subscriptionStatus"]
): Promise<void> {
  const ref = doc(db, "shops", shopId);
  await updateDoc(ref, { subscriptionStatus: status });
}

export async function updateShopDetails(
  shopId: string,
  updates: Partial<{
    name: string;
    logoUrl: string;
    businessType: string;
    description: string;
    location: string;
  }>
): Promise<void> {
  const ref = doc(db, "shops", shopId);
  await updateDoc(ref, updates);
}

export async function uploadShopLogo(shopId: string, file: File): Promise<string> {
  const fileRef = storageRef(storage, `shops/${shopId}/logo/${file.name}`);
  await uploadBytes(fileRef, file);
  return await getDownloadURL(fileRef);
}

export async function getActiveShops(): Promise<Shop[]> {
  const allShops = await getAllShops();
  return allShops.filter((shop) => isShopActive(shop));
}