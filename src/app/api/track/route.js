import { NextResponse } from "next/server";
import { supabaseAdmin as db } from "@/lib/supabaseAdmin";

export async function POST(request) {
  const { code, phone } = await request.json();

  const orderCode = String(code || "").trim().toUpperCase();
  const digits = String(phone || "").replace(/\D/g, "");

  if (!/^SAN-\d+$/.test(orderCode) || !/^03\d{9}$/.test(digits)) {
    return NextResponse.json(
      { error: "Please enter a valid order ID (like SAN-1001) and phone number." },
      { status: 400 }
    );
  }

  const formatted = `${digits.slice(0, 4)}-${digits.slice(4)}`;

  const { data: order } = await db
    .from("orders")
    .select("*, customers(full_name, phone, city), order_items(*), order_status_history(*)")
    .eq("order_code", orderCode)
    .maybeSingle();

  if (!order || order.customers?.phone !== formatted) {
    return NextResponse.json(
      { error: "We could not find an order with those details. Please check and try again." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    order: {
      order_code: order.order_code,
      status: order.status,
      created_at: order.created_at,
      payment_method: order.payment_method,
      subtotal: order.subtotal,
      discount_amount: order.discount_amount,
      delivery_fee: order.delivery_fee,
      total: order.total,
      first_name: order.customers.full_name.split(" ")[0],
      city: order.customers.city,
      items: order.order_items.map((i) => ({
        item_name: i.item_name,
        quantity: i.quantity,
        unit_price: i.unit_price,
      })),
      history: order.order_status_history.map((h) => ({
        status: h.status,
        changed_at: h.changed_at,
      })),
    },
  });
}