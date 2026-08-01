import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  addDoc,
  limit,
} from "firebase/firestore";
import { db } from "./firebase";
import { Shop } from "./types";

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
  };
}

export async function createShop(
  ownerId: string,
  name: string,
  slug: string
): Promise<string> {
  const docRef = await addDoc(collection(db, "shops"), {
    ownerId,
    name,
    slug,
    createdAt: Date.now(),
    subscriptionStatus: "trialing",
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
  };
}