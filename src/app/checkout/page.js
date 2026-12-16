"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/components/StoreProvider";
import { useDeliverySettings } from "@/lib/useDeliverySettings";
import { PAYMENT_ACCOUNTS } from "@/lib/config";
import { formatPrice } from "@/lib/format";

const inputCls =
  "w-full rounded-xl bg-cream px-4 py-2.5 text-sm outline-none ring-1 ring-blush/60 focus:ring-lavender-deep";

const PAYMENT_OPTIONS = [
  { id: "cod", label: "Cash on Delivery" },
  { id: "bank_transfer", label: "Bank Transfer" },
  { id: "jazzcash", label: "JazzCash" },
  { id: "easypaisa", label: "Easypaisa" },
];

function Field({ label, id, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, ready, cartSubtotal, clearCart } = useStore();
  const { fee, threshold } = useDeliverySettings();

  const [form, setForm] = useState({
    name: "", phone: "", email: "", city: "", address: "", postal: "", gift: "", notes: "",
  });
  const [payment, setPayment] = useState("cod");
  const [proof, setProof] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const [codeInput, setCodeInput] = useState("");
  const [discount, setDiscount] = useState(null); // { code, amount }
  const [codeMsg, setCodeMsg] = useState({ text: "", ok: false });

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (!ready) return <p className="py-32 text-center text-plum/70">Loading...</p>;

  if (cart.length === 0 && !done) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <p className="text-plum/70">Your cart is empty.</p>
        <Link href="/shop" className="mt-5 inline-block rounded-full bg-lavender-deep px-7 py-3 text-sm font-semibold text-white">
          Go to the shop
        </Link>
      </div>
    );
  }

  const delivery = cartSubtotal >= threshold ? 0 : fee;
  const discountAmount = discount?.amount || 0;
  const total = cartSubtotal - discountAmount + delivery;

  const applyCode = async () => {
    if (!codeInput.trim()) return;
    const res = await fetch("/api/discount", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: codeInput, subtotal: cartSubtotal }),
    });
    const data = await res.json();
    if (data.valid) {
      setDiscount({ code: data.code, amount: data.amount });
      setCodeMsg({ text: data.message, ok: true });
    } else {
      setDiscount(null);
      setCodeMsg({ text: data.message, ok: false });
    }
  };

  const removeCode = () => {
    setDiscount(null);
    setCodeInput("");
    setCodeMsg({ text: "", ok: false });
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 3) e.name = "Please enter your full name.";
    if (!/^03\d{2}-?\d{7}$/.test(form.phone.trim())) e.phone = "Enter a valid number like 0300-1234567.";
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = "Enter a valid email or leave it empty.";
    if (!form.city.trim()) e.city = "Please enter your city.";
    if (form.address.trim().length < 10) e.address = "Please enter your complete address.";
    if (payment !== "cod") {
      if (!proof) e.proof = "Please upload your payment screenshot.";
      else if (!["image/jpeg", "image/png", "image/webp"].includes(proof.type)) e.proof = "Use a JPG, PNG or WebP image.";
      else if (proof.size > 4 * 1024 * 1024) e.proof = "The image must be smaller than 4 MB.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError("");
    if (!validate()) return;

    setSubmitting(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append("payment", payment);
    fd.append("discount", discount?.code || "");
    fd.append(
      "items",
      JSON.stringify(
        cart.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
          custom_design: i.custom_design,
        }))
      )
    );
    if (proof && payment !== "cod") fd.append("proof", proof);

    try {
      const res = await fetch("/api/orders", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Something went wrong.");
        setSubmitting(false);
        return;
      }
      setDone(true);
      clearCart();
      router.push(`/order-success?code=${encodeURIComponent(data.order_code)}&total=${data.total}`);
    } catch {
      setServerError("Network error. Please check your connection and try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-center font-script text-5xl font-bold text-lavender-deep">Checkout</h1>

      <form onSubmit={submit} className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Contact and address */}
          <section className="rounded-3xl bg-white p-5 ring-1 ring-blush/60">
            <h2 className="font-semibold">Delivery details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Full name *" id="name" error={errors.name}>
                <input id="name" value={form.name} onChange={set("name")} className={inputCls} autoComplete="name" />
              </Field>
              <Field label="Phone number *" id="phone" error={errors.phone}>
                <input id="phone" value={form.phone} onChange={set("phone")} placeholder="0300-1234567" className={inputCls} inputMode="tel" autoComplete="tel" />
              </Field>
              <Field label="Email (optional)" id="email" error={errors.email}>
                <input id="email" value={form.email} onChange={set("email")} className={inputCls} autoComplete="email" />
              </Field>
              <Field label="City *" id="city" error={errors.city}>
                <input id="city" value={form.city} onChange={set("city")} className={inputCls} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Complete address *" id="address" error={errors.address}>
                  <textarea id="address" rows={3} value={form.address} onChange={set("address")} className={inputCls} placeholder="House no, street, area" />
                </Field>
              </div>
              <Field label="Postal code (optional)" id="postal">
                <input id="postal" value={form.postal} onChange={set("postal")} className={inputCls} />
              </Field>
            </div>
          </section>

          {/* Payment */}
          <section className="rounded-3xl bg-white p-5 ring-1 ring-blush/60">
            <h2 className="font-semibold">Payment method</h2>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {PAYMENT_OPTIONS.map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => { setPayment(p.id); setErrors({ ...errors, proof: undefined }); }}
                  className={`rounded-2xl px-3 py-3 text-xs font-semibold transition ${
                    payment === p.id ? "bg-lavender-deep text-white" : "bg-cream ring-1 ring-blush/60 hover:bg-blush/30"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {payment !== "cod" && (
              <div className="mt-4 rounded-2xl bg-lavender/50 p-4 text-sm">
                <p className="font-semibold">Send {formatPrice(total)} to:</p>
                <ul className="mt-2 space-y-1 text-xs">
                  {PAYMENT_ACCOUNTS[payment].details.map((d) => <li key={d}>{d}</li>)}
                </ul>
                <div className="mt-4">
                  <label htmlFor="proof" className="mb-1 block text-xs font-medium">
                    Upload your payment screenshot *
                  </label>
                  <input
                    id="proof"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => setProof(e.target.files?.[0] || null)}
                    className="block w-full text-xs file:mr-3 file:rounded-full file:border-0 file:bg-lavender-deep file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white"
                  />
                  {errors.proof && <p className="mt-1 text-xs text-red-600">{errors.proof}</p>}
                </div>
              </div>
            )}
            {payment === "cod" && (
              <p className="mt-4 text-xs text-plum/70">Pay in cash when your order arrives.</p>
            )}
          </section>

          {/* Extras */}
          <section className="rounded-3xl bg-white p-5 ring-1 ring-blush/60">
            <h2 className="font-semibold">Extras</h2>
            <div className="mt-4 space-y-4">
              <Field label="Gift message (optional)" id="gift">
                <textarea id="gift" rows={2} value={form.gift} onChange={set("gift")} className={inputCls} placeholder="We will write it on a note card" />
              </Field>
              <Field label="Order notes (optional)" id="notes">
                <textarea id="notes" rows={2} value={form.notes} onChange={set("notes")} className={inputCls} />
              </Field>
            </div>
          </section>
        </div>

        {/* Summary */}
        <div className="h-fit rounded-3xl bg-white p-5 ring-1 ring-blush/60 lg:sticky lg:top-24">
          <h2 className="font-semibold">Your order</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {cart.map((i) => (
              <li key={i.key} className="flex justify-between gap-3">
                <span>{i.name} <span className="text-plum/60">x{i.quantity}</span></span>
                <span className="shrink-0">{formatPrice(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-blush/60 pt-4">
            <p className="mb-1 text-xs font-medium">Discount code</p>
            {discount ? (
              <div className="flex items-center justify-between rounded-xl bg-lavender/50 px-3 py-2 text-xs">
                <span className="font-semibold">{discount.code}</span>
                <button type="button" onClick={removeCode} className="underline">Remove</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input value={codeInput} onChange={(e) => setCodeInput(e.target.value)} placeholder="Enter code" className={inputCls} />
                <button type="button" onClick={applyCode} className="rounded-xl bg-blush px-4 text-xs font-semibold">
                  Apply
                </button>
              </div>
            )}
            {codeMsg.text && (
              <p className={`mt-1 text-xs ${codeMsg.ok ? "text-green-700" : "text-red-600"}`}>{codeMsg.text}</p>
            )}
          </div>

          <div className="mt-4 space-y-2 border-t border-blush/60 pt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(cartSubtotal)}</span></div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-green-700"><span>Discount</span><span>- {formatPrice(discountAmount)}</span></div>
            )}
            <div className="flex justify-between"><span>Delivery</span><span>{delivery === 0 ? "Free" : formatPrice(delivery)}</span></div>
            <div className="flex justify-between border-t border-blush/60 pt-3 text-base font-semibold">
              <span>Total</span><span className="text-lavender-deep">{formatPrice(total)}</span>
            </div>
          </div>

          {serverError && <p className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">{serverError}</p>}

          <button
            disabled={submitting}
            className="mt-5 w-full rounded-full bg-lavender-deep py-3 text-sm font-semibold text-white shadow-lg shadow-lavender-deep/30 transition hover:-translate-y-0.5 disabled:opacity-50"
          >
            {submitting ? "Placing your order..." : `Place order - ${formatPrice(total)}`}
          </button>
          <Link href="/cart" className="mt-3 block text-center text-xs text-plum/70 hover:text-lavender-deep">
            Back to cart
          </Link>
        </div>
      </form>
    </div>
  );
}