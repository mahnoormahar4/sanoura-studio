import { NextResponse } from "next/server";
import { supabaseAdmin as db } from "@/lib/supabaseAdmin";
import { checkDiscount } from "@/lib/discount";

const CUSTOM_BASE_PRICE = 700; // must match BASE_PRICE in the builder page
const PAYMENTS = ["cod", "bank_transfer", "jazzcash", "easypaisa"];
const SIZE_SLOTS = { Small: 15, Medium: 17, Large: 19 };
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const fail = (message, status = 400) => NextResponse.json({ error: message }, { status });

export async function POST(request) {
  try {
    const form = await request.formData();
    const get = (k) => String(form.get(k) || "").trim();

    const name = get("name");
    const phoneRaw = get("phone");
    const email = get("email");
    const city = get("city");
    const address = get("address");
    const postal = get("postal");
    const payment = get("payment");
    const gift = get("gift");
    const notes = get("notes");
    const discountCode = get("discount");

    // ---------- validate customer details ----------
    if (name.length < 3) return fail("Please enter your full name.");
    const digits = phoneRaw.replace(/\D/g, "");
    if (!/^03\d{9}$/.test(digits)) return fail("Enter a valid phone number like 0300-1234567.");
    const phone = `${digits.slice(0, 4)}-${digits.slice(4)}`;
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return fail("Enter a valid email or leave it empty.");
    if (!city) return fail("Please enter your city.");
    if (address.length < 10) return fail("Please enter your complete address.");
    if (!PAYMENTS.includes(payment)) return fail("Please choose a payment method.");

    let proof = form.get("proof");
    if (payment !== "cod") {
      if (!(proof instanceof File) || proof.size === 0) return fail("Please upload your payment screenshot.");
      if (!IMAGE_TYPES.includes(proof.type)) return fail("The screenshot must be a JPG, PNG or WebP image.");
      if (proof.size > 4 * 1024 * 1024) return fail("The screenshot must be smaller than 4 MB.");
    } else {
      proof = null;
    }

    // ---------- load items ----------
    let rawItems;
    try {
      rawItems = JSON.parse(get("items"));
    } catch {
      return fail("Your cart could not be read.");
    }
    if (!Array.isArray(rawItems) || rawItems.length === 0) return fail("Your cart is empty.");
    if (rawItems.length > 30) return fail("Too many items in one order.");

    const { data: optionRows } = await db.from("builder_options").select("*");
    const { data: settingRows } = await db.from("settings").select("*");
    const settings = Object.fromEntries((settingRows || []).map((r) => [r.key, Number(r.value)]));

    const productIds = rawItems.filter((i) => !i.custom_design).map((i) => i.product_id);
    const { data: productRows } = productIds.length
      ? await db.from("products").select("*").in("product_id", productIds)
      : { data: [] };

    // ---------- price everything on the server ----------
    const items = [];
    for (const it of rawItems) {
      const qty = Math.floor(Number(it.quantity));
      if (!(qty >= 1 && qty <= 20)) return fail("Invalid quantity in your cart.");

      if (it.custom_design) {
        const d = it.custom_design;
        const needed = SIZE_SLOTS[d.size];
        if (!needed || !Array.isArray(d.beads) || d.beads.length !== needed)
          return fail("A custom bracelet design is incomplete.");

        const find = (type, n) => optionRows.find((o) => o.type === type && o.name === n);
        const str = find("string", d.string);
        if (!str) return fail("Unknown string option.");
        let unit = CUSTOM_BASE_PRICE + str.extra_price;

        const beads = [];
        for (const b of d.beads) {
          const o = find(b.type, b.name);
          if (!o) return fail("Unknown bead in a custom design.");
          unit += o.extra_price;
          beads.push({ type: o.type, name: o.name, colour: o.colour_hex });
        }
        let charm = null;
        if (d.charm) {
          const c = find("charm", d.charm);
          if (!c) return fail("Unknown charm option.");
          unit += c.extra_price;
          charm = c.name;
        }
        const letters = beads.filter((b) => b.type === "letter").map((b) => b.name).join("");

        items.push({
          product_id: null,
          item_name: letters ? `Custom Bracelet (${letters})` : "Custom Bracelet",
          quantity: qty,
          unit_price: unit,
          custom_design: { size: d.size, string: str.name, beads, charm, letters },
          product: null,
        });
      } else {
        const p = productRows.find((r) => r.product_id === it.product_id);
        if (!p || !p.is_active) return fail("A product in your cart is no longer available.");
        if (!p.is_customizable && p.stock_qty < qty)
          return fail(`Sorry, only ${p.stock_qty} of "${p.name}" left in stock.`);
        items.push({
          product_id: p.product_id,
          item_name: p.name,
          quantity: qty,
          unit_price: p.price,
          custom_design: null,
          product: p,
        });
      }
    }

    const subtotal = items.reduce((n, i) => n + i.unit_price * i.quantity, 0);

    // ---------- discount and delivery ----------
    let discountAmount = 0;
    let discountRow = null;
    if (discountCode) {
      const d = await checkDiscount(discountCode, subtotal);
      if (!d.ok) return fail(d.message);
      discountAmount = d.amount;
      discountRow = d.row;
    }
    const threshold = settings.free_delivery_threshold ?? 3000;
    const deliveryFee = subtotal >= threshold ? 0 : settings.delivery_fee ?? 250;
    const total = subtotal - discountAmount + deliveryFee;

    // ---------- upload payment proof ----------
    let proofPath = null;
    if (proof) {
      const ext = proof.type === "image/png" ? "png" : proof.type === "image/webp" ? "webp" : "jpg";
      proofPath = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await db.storage
        .from("payment-proofs")
        .upload(proofPath, Buffer.from(await proof.arrayBuffer()), { contentType: proof.type });
      if (upErr) return fail("Could not upload your screenshot. Please try again.", 500);
    }

    // ---------- save to database ----------
    const { data: customer, error: cErr } = await db
      .from("customers")
      .insert({ full_name: name, phone, email: email || null, city, address, postal_code: postal || null })
      .select()
      .single();
    if (cErr) return fail("Could not save your details. Please try again.", 500);

    const { data: order, error: oErr } = await db
      .from("orders")
      .insert({
        customer_id: customer.customer_id,
        payment_method: payment,
        payment_proof_url: proofPath,
        subtotal,
        discount_amount: discountAmount,
        delivery_fee: deliveryFee,
        total,
        discount_code: discountRow ? discountRow.code : null,
        gift_message: gift || null,
        notes: notes || null,
      })
      .select()
      .single();
    if (oErr) return fail("Could not create your order. Please try again.", 500);

    const { error: iErr } = await db.from("order_items").insert(
      items.map((i) => ({
        order_id: order.order_id,
        product_id: i.product_id,
        item_name: i.item_name,
        quantity: i.quantity,
        unit_price: i.unit_price,
        custom_design: i.custom_design,
      }))
    );
    if (iErr) {
      await db.from("orders").delete().eq("order_id", order.order_id);
      return fail("Could not save your items. Please try again.", 500);
    }

    await db.from("order_status_history").insert({ order_id: order.order_id, status: "Received" });

    // reduce stock and count the discount use
    for (const i of items) {
      if (i.product && !i.product.is_customizable) {
        await db
          .from("products")
          .update({ stock_qty: i.product.stock_qty - i.quantity })
          .eq("product_id", i.product_id);
      }
    }
    if (discountRow) {
      await db
        .from("discount_codes")
        .update({ times_used: discountRow.times_used + 1 })
        .eq("code_id", discountRow.code_id);
    }

    return NextResponse.json({ order_code: order.order_code, total });
  } catch (e) {
    console.error(e);
    return fail("Something went wrong. Please try again.", 500);
  }
}