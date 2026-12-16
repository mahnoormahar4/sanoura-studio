import { supabaseAdmin as db } from "@/lib/supabaseAdmin";

const bad = (message) => ({ ok: false, message });

export async function checkDiscount(rawCode, subtotal) {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) return bad("Please enter a code.");

  const { data: row } = await db
    .from("discount_codes")
    .select("*")
    .eq("code", code)
    .maybeSingle();

  if (!row || !row.is_active) return bad("This code is not valid.");

  const today = new Date().toISOString().slice(0, 10);
  if (row.expiry_date && row.expiry_date < today) return bad("This code has expired.");
  if (row.usage_limit !== null && row.times_used >= row.usage_limit)
    return bad("This code has reached its usage limit.");
  if (subtotal < row.min_order)
    return bad(`This code needs an order of at least Rs. ${row.min_order.toLocaleString("en-PK")}.`);

  const amount =
    row.type === "percent"
      ? Math.floor((subtotal * row.value) / 100)
      : Math.min(row.value, subtotal);

  return {
    ok: true,
    amount,
    code,
    row,
    message: `Code ${code} applied. You save Rs. ${amount.toLocaleString("en-PK")}.`,
  };
}