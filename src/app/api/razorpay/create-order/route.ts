import Razorpay from "razorpay";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  console.log("Create Order API hit");
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      console.error("Razorpay keys missing in environment variables");
      return NextResponse.json(
        { 
          error: "Razorpay API keys are not configured", 
          details: "RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be set in your environment variables." 
        },
        { status: 500 }
      );
    }

    // Initialize inside the handler to prevent top-level crashes
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const body = await request.json();
    const { amount, currency = "INR", receipt } = body;

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: "Invalid amount provided" },
        { status: 400 }
      );
    }

    const options = {
      amount: Math.round(amount * 100), // Razorpay expects amount in paise
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (error: any) {
    console.error("Razorpay order creation error:", error);
    return NextResponse.json(
      { 
        error: error.message || "Failed to create payment order",
        details: error.description || "Check your Razorpay dashboard for more details."
      },
      { status: 500 }
    );
  }
}
