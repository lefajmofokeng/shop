import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { adminDb } from "@/lib/firebaseAdmin";

function generateITNSignature(data: Record<string, string>, passphrase: string): string {
  const queryString = Object.entries(data)
    .map(([key, value]) => `${key}=${encodeURIComponent(value).replace(/%20/g, "+")}`)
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

    console.log("Subscription ITN received:", data);

    const { signature, ...fields } = data;
    const expectedSignature = generateITNSignature(fields, process.env.PAYFAST_PASSPHRASE!);

    if (signature !== expectedSignature) {
      console.error("Subscription ITN signature mismatch");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const paymentStatus = data.payment_status;
    const token = data.token;

    const shopRef = adminDb.collection("shops").doc(shopId);

    if (paymentStatus === "COMPLETE") {
      await shopRef.update({
        subscriptionStatus: "active",
        payfastToken: token || null,
      });
      console.log(`Shop ${shopId} subscription activated`);
    } else if (paymentStatus === "FAILED") {
      await shopRef.update({
        subscriptionStatus: "past_due",
      });
      console.log(`Shop ${shopId} subscription payment failed`);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Subscription ITN processing error:", err);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
}