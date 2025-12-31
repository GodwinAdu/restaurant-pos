import { NextRequest, NextResponse } from "next/server";
import { checkStoreAccess } from "@/lib/actions/subscription.actions";

export async function POST(request: NextRequest) {
  try {
    const { storeId } = await request.json();

    if (!storeId) {
      return NextResponse.json(
        { blocked: false },
        { status: 200 }
      );
    }

    const result = await checkStoreAccess(storeId);
    
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Store access check API error:", error);
    return NextResponse.json(
      { blocked: false },
      { status: 200 }
    );
  }
}