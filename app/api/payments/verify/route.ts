import { NextRequest, NextResponse } from "next/server";
import { verifyBillingPayment } from "@/lib/actions/payment.actions";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reference = searchParams.get('reference');

    if (!reference) {
      return NextResponse.json(
        { success: false, error: "Payment reference is required" },
        { status: 400 }
      );
    }

    const result = await verifyBillingPayment(reference);
    
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Payment verification API error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}