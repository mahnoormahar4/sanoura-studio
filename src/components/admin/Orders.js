"use client";

import { useEffect, useState } from "react";
import { ChevronDown, MessageCircle, Image as ImageIcon } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { formatPrice } from "@/lib/format";
import { fmtDate, btnGhost } from "@/components/admin/ui";

const STATUSES = ["Received", "Making", "Packed", "Shipped", "Delivered", "Cancelled"];
const FILTERS = ["All", ...STATUSES];

const PAYMENT = {
  cod: "Cash on Delivery",
  bank_transfer: "Bank Transfer",
  jazzcash: "JazzCash",
  easypaisa: "Easypaisa",
};

const BADGE = {
  Received: "bg-blush text-plum",
  Making: "bg-amber-100 text-amber-800",
  Packed: "bg-sky-100 text-sky-800",
  Shipped: "bg-indigo-100 text-indigo-800",
  Delivered: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-700",
};

const waLink = (phone, code) =>
  `https://wa.me/92${phone.replace(/\D/g, "").slice(1)}?text=${encodeURIComponent(
    `Hi! This is Sanoura Studio about your order ${code}.`
  )}`;

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState(null);
  const [proofs, setProofs] = useState({});
  const [msg, setMsg] = useState("");

  useEffect(() => {
    supabase
      .from("orders")
      .select("*, customers(*), order_items(*)")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setMsg(error.message);
        setOrders(data || []);
        setLoading(false);
      });
  }, []);

  const changeStatus = async (o, status) => {
    setMsg("");
    const { error } = await supabase.from("orders").update({ status }).eq("order_id", o.order_id);
    if (error) return setMsg(error.message);
    await supabase.from("order_status_history").insert({ order_id: o.order_id, status });
    setOrders(orders.map((x) => (x.order_id === o.order_id ? { ...x, status } : x)));
  };

  const showProof = async (o) => {
    const { data, error } = await supabase.storage
      .from("payment-proofs")
      .createSignedUrl(o.payment_proof_url, 600);
    if (error) return setMsg(error.message);
    setProofs({ ...proofs, [o.order_id]: data.signedUrl });
  };

  const shown = filter === "All" ? orders : orders.filter((o) => o.status === filter);

  if (loading) return <p className="text-sm text-plum/70">Loading orders...</p>;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium ${
              filter === f ? "bg-lavender-deep text-white" : "bg-white ring-1 ring-blush/60"
            }`}
          >
            {f}
            {f !== "All" && ` (${orders.filter((o) => o.status === f).length})`}
          </button>
        ))}
      </div>

      {msg && <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs text-red-700">{msg}</p>}

      {shown.length === 0 && <p className="mt-6 text-sm text-plum/60">No orders here.</p>}

      <div className="mt-4 space-y-3">
        {shown.map((o) => {
          const c = o.customers;
          const isOpen = open === o.order_id;
          return (
            <div key={o.order_id} className="rounded-3xl bg-white ring-1 ring-blush/60">
              <button
                onClick={() => setOpen(isOpen ? null : o.order_id)}
                className="flex w-full items-center justify-between gap-3 p-4 text-left"
              >
                <span>
                  <span className="font-semibold">{o.order_code}</span>{" "}
                  <span className="text-sm text-plum/70">{c?.full_name}</span>
                  <span className="block text-[11px] text-plum/50">{fmtDate(o.created_at)}</span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="text-sm font-semibold">{formatPrice(o.total)}</span>
                  <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${BADGE[o.status]}`}>
                    {o.status}
                  </span>
                  <ChevronDown size={16} className={isOpen ? "rotate-180" : ""} />
                </span>
              </button>

              {isOpen && (
                <div className="space-y-4 border-t border-blush/60 p-4 text-sm">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold uppercase text-plum/50">Customer</p>
                      <p className="mt-1">{c?.full_name}</p>
                      <p>{c?.phone}</p>
                      {c?.email && <p>{c.email}</p>}
                      <p className="mt-1">
                        {c?.address}, {c?.city} {c?.postal_code}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase text-plum/50">Payment</p>
                      <p className="mt-1">{PAYMENT[o.payment_method]}</p>
                      <p>
                        Subtotal {formatPrice(o.subtotal)}
                        {o.discount_amount > 0 && ` | Discount ${formatPrice(o.discount_amount)} (${o.discount_code})`}
                        {" | "}Delivery {o.delivery_fee === 0 ? "Free" : formatPrice(o.delivery_fee)}
                      </p>
                      {o.payment_proof_url && (
                        <div className="mt-2">
                          {proofs[o.order_id] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <a href={proofs[o.order_id]} target="_blank" rel="noreferrer">
                              <img src={proofs[o.order_id]} alt="Payment proof" className="max-h-56 rounded-xl ring-1 ring-blush/60" />
                            </a>
                          ) : (
                            <button onClick={() => showProof(o)} className={`${btnGhost} flex items-center gap-1`}>
                              <ImageIcon size={14} /> View payment screenshot
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase text-plum/50">Items</p>
                    <ul className="mt-2 space-y-3">
                      {o.order_items.map((i) => (
                        <li key={i.item_id}>
                          <div className="flex justify-between gap-3">
                            <span>
                              {i.item_name} <span className="text-plum/60">x{i.quantity}</span>
                            </span>
                            <span>{formatPrice(i.unit_price * i.quantity)}</span>
                          </div>
                          {i.custom_design && (
                            <div className="mt-1 rounded-2xl bg-lavender/40 p-3">
                              <p className="text-xs">
                                {i.custom_design.size} size, {i.custom_design.string}
                                {i.custom_design.charm ? `, ${i.custom_design.charm} charm` : ""}
                                {i.custom_design.letters ? `, letters: ${i.custom_design.letters}` : ""}
                              </p>
                              <div className="mt-2 flex flex-wrap gap-1">
                                {i.custom_design.beads.map((b, idx) => (
                                  <span
                                    key={idx}
                                    title={b.name}
                                    style={{ background: b.colour }}
                                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ring-1 ring-plum/20"
                                  >
                                    {b.type === "letter" ? b.name : ""}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {(o.gift_message || o.notes) && (
                    <div className="rounded-2xl bg-cream p-3 text-xs">
                      {o.gift_message && <p><b>Gift message:</b> {o.gift_message}</p>}
                      {o.notes && <p><b>Notes:</b> {o.notes}</p>}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="text-xs font-medium">Status</label>
                    <select
                      value={o.status}
                      onChange={(e) => changeStatus(o, e.target.value)}
                      className="rounded-xl bg-cream px-3 py-2 text-sm ring-1 ring-blush/60"
                    >
                      {STATUSES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    {c?.phone && (
                      <a href={waLink(c.phone, o.order_code)} target="_blank" rel="noreferrer" className={`${btnGhost} flex items-center gap-1`}>
                        <MessageCircle size={14} /> WhatsApp customer
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}