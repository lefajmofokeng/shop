import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { adminDb } from "@/lib/firebaseAdmin";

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
    const shopId = req.nextUrl.searchParams.get("shopId");
    if (!shopId) {
      return NextResponse.json({ error: "Missing shopId" }, { status: 400 });
    }

    const formData = await req.formData();
    const data: Record<string, string> = {};
    formData.forEach((value, key) => {
      data[key] = value.toString();
    });

    console.log("ITN received:", data);

    const { signature, ...fields } = data;
    const expectedSignature = generateSignature(fields, process.env.PAYFAST_PASSPHRASE!);

    if (signature !== expectedSignature) {
      console.error("ITN signature mismatch");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const orderId = data.m_payment_id;
    const paymentStatus = data.payment_status;
    const pfPaymentId = data.pf_payment_id;

    if (paymentStatus !== "COMPLETE") {
      console.log(`Order ${orderId} not complete, status: ${paymentStatus}`);
      return NextResponse.json({ received: true });
    }

    const orderRef = adminDb
      .collection("shops")
      .doc(shopId)
      .collection("orders")
      .doc(orderId);

    const orderSnap = await orderRef.get();
    if (!orderSnap.exists) {
      console.error(`Order ${orderId} not found in shop ${shopId}`);
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    await orderRef.update({
      status: "paid",
      paymentRef: pfPaymentId,
    });

    console.log(`Order ${orderId} marked as paid`);

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("ITN processing error:", err);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
}