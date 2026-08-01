import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createOrderAdmin } from "@/lib/ordersAdmin";
import { getShopById } from "@/lib/shops";

function generateSignature(data: Record<string, string>, passphrase: string): string {
  const queryString = Object.entries(data)
    .filter(([, value]) => value !== "" && value !== undefined && value !== null)
    .map(([key, value]) => `${key}=${encodeURIComponent(value.toString().trim()).replace(/%20/g, "+")}`)
    .join("&");

  const fullString = passphrase
    ? `${queryString}&passphrase=${encodeURIComponent(passphrase.trim()).replace(/%20/g, "+")}`
    : queryString;

  return crypto.createHash("md5").update(fullString).digest("hex");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { shopId, userId, items, userEmail } = body;

    if (!shopId || !userId || !items || items.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const shop = await getShopById(shopId);
    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }

    const orderId = await createOrderAdmin(shopId, userId, items);

    const totalAmount = items.reduce(
      (sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity,
      0
    );
    const amountInRands = (totalAmount / 100).toFixed(2);

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    const payfastData: Record<string, string> = {
      merchant_id: process.env.PAYFAST_MERCHANT_ID!,
      merchant_key: process.env.PAYFAST_MERCHANT_KEY!,
      return_url: `${baseUrl}/store/checkout/success?orderId=${orderId}&shopId=${shopId}`,
      cancel_url: `${baseUrl}/store/checkout/cancelled`,
      notify_url: `${baseUrl}/api/payfast-notify?shopId=${shopId}`,
      email_address: userEmail,
      m_payment_id: orderId,
      amount: amountInRands,
      item_name: `Order from ${shop.name}`,
    };

    const signature = generateSignature(payfastData, process.env.PAYFAST_PASSPHRASE!);
    console.log("PayFast fields being sent:", { ...payfastData, signature });

    return NextResponse.json({
      orderId,
      payfastUrl:
        process.env.PAYFAST_MODE === "live"
          ? "https://www.payfast.co.za/eng/process"
          : "https://sandbox.payfast.co.za/eng/process",
      fields: { ...payfastData, signature },
    });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}