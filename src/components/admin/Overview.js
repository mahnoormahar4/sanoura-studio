"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatPrice } from "@/lib/format";
import { fmtDate } from "@/components/admin/ui";

const OPEN = ["Received", "Making", "Packed", "Shipped"];

export default function Overview() {
  const [d, setD] = useState(null);

  useEffect(() => {
    Promise.all([
      supabase
        .from("orders")
        .select("order_code,total,status,created_at,customers(full_name)")
        .order("created_at", { ascending: false }),
      supabase.from("products").select("name,stock_qty,is_customizable").eq("is_active", true),
      supabase.from("reviews").select("review_id").eq("is_approved", false),
    ]).then(([o, p, r]) =>
      setD({ orders: o.data || [], products: p.data || [], pending: r.data?.length || 0 })
    );
  }, []);

  if (!d) return <p className="text-sm text-plum/70">Loading...</p>;

  const valid = d.orders.filter((o) => o.status !== "Cancelled");
  const revenue = valid.reduce((n, o) => n + o.total, 0);
  const open = d.orders.filter((o) => OPEN.includes(o.status)).length;
  const newOrders = d.orders.filter((o) => o.status === "Received").length;
  const low = d.products.filter((p) => !p.is_customizable && p.stock_qty <= 2);

  const cards = [
    { label: "Total orders", value: d.orders.length },
    { label: "New (to start)", value: newOrders },
    { label: "In progress", value: open },
    { label: "Revenue", value: formatPrice(revenue) },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-3xl bg-white p-5 ring-1 ring-blush/60">
            <p className="text-xs text-plum/60">{c.label}</p>
            <p className="mt-1 text-2xl font-semibold text-lavender-deep">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl bg-white p-5 ring-1 ring-blush/60">
          <h2 className="font-semibold">Recent orders</h2>
          {d.orders.length === 0 ? (
            <p className="mt-3 text-sm text-plum/60">No orders yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {d.orders.slice(0, 6).map((o) => (
                <li key={o.order_code} className="flex items-center justify-between gap-2">
                  <span>
                    <span className="font-semibold">{o.order_code}</span>{" "}
                    <span className="text-plum/60">{o.customers?.full_name}</span>
                    <span className="block text-[11px] text-plum/50">{fmtDate(o.created_at)}</span>
                  </span>
                  <span className="text-right">
                    {formatPrice(o.total)}
                    <span className="block text-[11px] text-lavender-deep">{o.status}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl bg-white p-5 ring-1 ring-blush/60">
            <h2 className="font-semibold">Low stock</h2>
            {low.length === 0 ? (
              <p className="mt-3 text-sm text-plum/60">Everything is well stocked.</p>
            ) : (
              <ul className="mt-3 space-y-1 text-sm">
                {low.map((p) => (
                  <li key={p.name} className="flex justify-between">
                    <span>{p.name}</span>
                    <span className={p.stock_qty === 0 ? "text-red-600" : "text-amber-600"}>
                      {p.stock_qty} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="rounded-3xl bg-white p-5 ring-1 ring-blush/60">
            <h2 className="font-semibold">Reviews waiting for approval</h2>
            <p className="mt-2 text-2xl font-semibold text-lavender-deep">{d.pending}</p>
          </div>
        </div>
      </div>
    </div>
  );
}