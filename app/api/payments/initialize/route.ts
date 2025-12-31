import { NextRequest, NextResponse } from "next/server";
import { initializeBillingPayment } from "@/lib/actions/payment.actions";

export async function POST(request: NextRequest) {
  try {
    const { storeId, amount, email } = await request.json();

    if (!storeId || !amount || !email) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    const result = await initializeBillingPayment(storeId, amount, email);
    
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Payment initialization API error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}