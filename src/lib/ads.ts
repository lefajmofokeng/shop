import {
  collection,
  addDoc,
  doc,
  updateDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "./firebase";
import { AdApplication } from "./types";

export async function submitAdApplication(data: {
  businessName: string;
  contactEmail: string;
  contactName: string;
  description: string;
  mediaType: "image" | "video";
  mediaUrl: string;
  linkUrl: string;
}): Promise<string> {
  const docRef = await addDoc(collection(db, "adApplications"), {
    ...data,
    status: "pending",
    createdAt: Date.now(),
  });
  return docRef.id;
}

export async function getAllAdApplications(): Promise<AdApplication[]> {
  const snapshot = await getDocs(collection(db, "adApplications"));
  return snapshot.docs
    .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() } as AdApplication))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function updateAdStatus(
  adId: string,
  status: AdApplication["status"]
): Promise<void> {
  const ref = doc(db, "adApplications", adId);
  await updateDoc(ref, { status });
}

export async function getActiveAds(): Promise<AdApplication[]> {
  const q = query(collection(db, "adApplications"), where("status", "==", "active"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() } as AdApplication));
}