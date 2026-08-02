import { collection, addDoc, doc, updateDoc, getDoc, getDocs, collectionGroup, query, where } from "firebase/firestore";
import { db } from "./firebase";
import { Order, OrderItem } from "./types";

export async function createOrder(
  shopId: string,
  userId: string,
  items: OrderItem[]
): Promise<string> {
  const totalAmount = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const docRef = await addDoc(collection(db, "shops", shopId, "orders"), {
    shopId,
    userId,
    items,
    totalAmount,
    status: "pending",
    createdAt: Date.now(),
  });

  return docRef.id;
}

export async function getOrderById(
  shopId: string,
  orderId: string
): Promise<Order | null> {
  const docRef = doc(db, "shops", shopId, "orders", orderId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  const data = docSnap.data();
  return {
    id: docSnap.id,
    shopId: data.shopId,
    userId: data.userId,
    items: data.items,
    totalAmount: data.totalAmount,
    status: data.status,
    createdAt: data.createdAt,
    paymentRef: data.paymentRef,
  };
}

export async function markOrderPaid(
  shopId: string,
  orderId: string,
  paymentRef: string
): Promise<void> {
  const docRef = doc(db, "shops", shopId, "orders", orderId);
  await updateDoc(docRef, {
    status: "paid",
    paymentRef,
  });
}

export async function getOrdersByShop(shopId: string): Promise<Order[]> {
  const snapshot = await getDocs(collection(db, "shops", shopId, "orders"));
  return snapshot.docs
    .map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        shopId: data.shopId,
        userId: data.userId,
        items: data.items,
        totalAmount: data.totalAmount,
        status: data.status,
        createdAt: data.createdAt,
        paymentRef: data.paymentRef,
      };
    })
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function markOrderFulfilled(
  shopId: string,
  orderId: string
): Promise<void> {
  const docRef = doc(db, "shops", shopId, "orders", orderId);
  await updateDoc(docRef, { status: "fulfilled" });
}

export async function getOrdersByUser(userId: string): Promise<Order[]> {
  const q = query(collectionGroup(db, "orders"), where("userId", "==", userId));
  const snapshot = await getDocs(q);

  return snapshot.docs
    .map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        shopId: data.shopId,
        userId: data.userId,
        items: data.items,
        totalAmount: data.totalAmount,
        status: data.status,
        createdAt: data.createdAt,
        paymentRef: data.paymentRef,
      };
    })
    .sort((a, b) => b.createdAt - a.createdAt);
}