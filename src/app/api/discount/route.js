import { NextResponse } from "next/server";
import { checkDiscount } from "@/lib/discount";

export async function POST(request) {
  const { code, subtotal } = await request.json();
  const result = await checkDiscount(code, Number(subtotal) || 0);
  if (!result.ok) return NextResponse.json({ valid: false, message: result.message });
  return NextResponse.json({ valid: true, amount: result.amount, code: result.code, message: result.message });
}