"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Package, Search } from "lucide-react";
import { formatPrice } from "@/lib/format";

const STEPS = [
  { status: "Received", text: "We have your order" },
  { status: "Making", text: "Your pieces are being handmade" },
  { status: "Packed", text: "Packed with love" },
  { status: "Shipped", text: "On its way to you" },
  { status: "Delivered", text: "Delivered. Enjoy!" },
];

const PAYMENT_LABELS = {
  cod: "Cash on Delivery",
  bank_transfer: "Bank Transfer",
  jazzcash: "JazzCash",
  easypaisa: "Easypaisa",
};

const inputCls =
  "w-full rounded-xl bg-cream px-4 py-2.5 text-sm outline-none ring-1 ring-blush/60 focus:ring-lavender-deep";

const fmtDate = (d) =>
  new Date(d).toLocaleString("en-PK", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

function TrackForm() {
  const params = useSearchParams();
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const c = params.get("code");
    if (c) setCode(c);
  }, [params]);

  const search = async (e) => {
    e.preventDefault();
    setError("");
    setOrder(null);
    setLoading(true);
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, phone }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Something went wrong.");
      else setOrder(data.order);
    } catch {
      setError("Network error. Please try again.");
    }
    setLoading(false);
  };

  const doneAt = (status) =>
    order?.history.find((h) => h.status === status)?.changed_at;
  const currentIdx = order ? STEPS.findIndex((s) => s.status === order.status) : -1;
  const cancelled = order?.status === "Cancelled";

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-center font-script text-5xl font-bold text-lavender-deep">Track Your Order</h1>
      <p className="mt-2 text-center text-sm text-plum/70">
        Enter the order ID from your confirmation and the phone number you ordered with.
      </p>

      <form onSubmit={search} className="mt-8 space-y-3 rounded-3xl bg-white p-5 ring-1 ring-blush/60">
        <div>
          <label htmlFor="code" className="mb-1 block text-xs font-medium">Order ID</label>
          <input id="code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="SAN-1001" className={inputCls} />
        </div>
        <div>
          <label htmlFor="phone" className="mb-1 block text-xs font-medium">Phone number</label>
          <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0300-1234567" inputMode="tel" className={inputCls} />
        </div>
        {error && <p className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
        <button
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-lavender-deep py-3 text-sm font-semibold text-white shadow-lg shadow-lavender-deep/30 disabled:opacity-50"
        >
          <Search size={16} /> {loading ? "Searching..." : "Track order"}
        </button>
      </form>

      {order && (
        <div className="mt-8 space-y-6">
          <div className="rounded-3xl bg-white p-5 ring-1 ring-blush/60">
            <p className="text-sm">
              Hi {order.first_name}! Here is the status of order{" "}
              <span className="font-semibold text-lavender-deep">{order.order_code}</span>.
            </p>

            {cancelled ? (
              <p className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
                This order was cancelled. Please contact us if you have any questions.
              </p>
            ) : (
              <ol className="mt-6">
                {STEPS.map((s, i) => {
                  const reached = i <= currentIdx;
                  const current = i === currentIdx;
                  const when = doneAt(s.status);
                  return (
                    <li key={s.status} className="relative flex gap-4 pb-6 last:pb-0">
                      {i < STEPS.length - 1 && (
                        <span
                          className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 ${
                            i < currentIdx ? "bg-lavender-deep" : "bg-blush"
                          }`}
                        />
                      )}
                      <span
                        className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                          reached ? "bg-lavender-deep text-white" : "bg-blush/60 text-plum/40"
                        } ${current ? "ring-4 ring-lavender" : ""}`}
                      >
                        {reached ? <Check size={16} /> : <Package size={14} />}
                      </span>
                      <div>
                        <p className={`text-sm font-semibold ${reached ? "" : "text-plum/50"}`}>{s.status}</p>
                        <p className="text-xs text-plum/60">{s.text}</p>
                        {when && <p className="mt-0.5 text-[11px] text-lavender-deep">{fmtDate(when)}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          <div className="rounded-3xl bg-white p-5 ring-1 ring-blush/60">
            <h2 className="font-semibold">Order details</h2>
            <p className="mt-1 text-xs text-plum/60">
              Placed {fmtDate(order.created_at)} · {PAYMENT_LABELS[order.payment_method]} · {order.city}
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {order.items.map((i, idx) => (
                <li key={idx} className="flex justify-between gap-3">
                  <span>{i.item_name} <span className="text-plum/60">x{i.quantity}</span></span>
                  <span>{formatPrice(i.unit_price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-1 border-t border-blush/60 pt-3 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-green-700"><span>Discount</span><span>- {formatPrice(order.discount_amount)}</span></div>
              )}
              <div className="flex justify-between"><span>Delivery</span><span>{order.delivery_fee === 0 ? "Free" : formatPrice(order.delivery_fee)}</span></div>
              <div className="flex justify-between border-t border-blush/60 pt-2 font-semibold">
                <span>Total</span><span className="text-lavender-deep">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<p className="py-32 text-center text-plum/70">Loading...</p>}>
      <TrackForm />
    </Suspense>
  );
}