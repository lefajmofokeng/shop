import { collection, addDoc, doc, updateDoc, getDoc } from "firebase/firestore";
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