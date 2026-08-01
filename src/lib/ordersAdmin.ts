import { adminDb } from "./firebaseAdmin";
import { OrderItem } from "./types";

export async function createOrderAdmin(
  shopId: string,
  userId: string,
  items: OrderItem[]
): Promise<string> {
  const totalAmount = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const docRef = await adminDb
    .collection("shops")
    .doc(shopId)
    .collection("orders")
    .add({
      shopId,
      userId,
      items,
      totalAmount,
      status: "pending",
      createdAt: Date.now(),
    });

  return docRef.id;
}