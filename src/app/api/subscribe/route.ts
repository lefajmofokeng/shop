import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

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

const MONTHLY_PLAN_PRICE = "299.00";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { shopId, ownerEmail } = body;

    if (!shopId || !ownerEmail) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    const payfastData: Record<string, string> = {
      merchant_id: process.env.PAYFAST_MERCHANT_ID!,
      merchant_key: process.env.PAYFAST_MERCHANT_KEY!,
      return_url: `${baseUrl}/dashboard/billing/success?shopId=${shopId}`,
      cancel_url: `${baseUrl}/dashboard/billing/cancelled`,
      notify_url: `${baseUrl}/api/payfast-subscribe-notify?shopId=${shopId}`,
      email_address: ownerEmail,
      m_payment_id: shopId,
      amount: MONTHLY_PLAN_PRICE,
      item_name: "Cronos Shop - Monthly Subscription",
      subscription_type: "1",
      billing_date: new Date().toISOString().split("T")[0],
      recurring_amount: MONTHLY_PLAN_PRICE,
      frequency: "3",
      cycles: "0",
    };

    const signature = generateSignature(payfastData, process.env.PAYFAST_PASSPHRASE!);

    return NextResponse.json({
      payfastUrl:
        process.env.PAYFAST_MODE === "live"
          ? "https://www.payfast.co.za/eng/process"
          : "https://sandbox.payfast.co.za/eng/process",
      fields: { ...payfastData, signature },
    });
  } catch (err) {
    console.error("Subscription checkout error:", err);
    return NextResponse.json({ error: "Subscription setup failed" }, { status: 500 });
  }
}