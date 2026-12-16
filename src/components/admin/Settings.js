"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { inputCls, btnPrimary } from "@/components/admin/ui";

export default function Settings() {
  const [fee, setFee] = useState("");
  const [threshold, setThreshold] = useState("");
  const [msg, setMsg] = useState({ text: "", ok: false });

  useEffect(() => {
    supabase
      .from("settings")
      .select("*")
      .then(({ data }) => {
        const m = Object.fromEntries((data || []).map((r) => [r.key, r.value]));
        setFee(m.delivery_fee ?? "250");
        setThreshold(m.free_delivery_threshold ?? "3000");
      });
  }, []);

  const save = async () => {
    const f = Number(fee);
    const t = Number(threshold);
    if (!Number.isInteger(f) || f < 0 || !Number.isInteger(t) || t < 0) {
      return setMsg({ text: "Please enter whole numbers.", ok: false });
    }
    const { error } = await supabase.from("settings").upsert([
      { key: "delivery_fee", value: String(f) },
      { key: "free_delivery_threshold", value: String(t) },
    ]);
    setMsg(error ? { text: error.message, ok: false } : { text: "Saved.", ok: true });
  };

  return (
    <div className="max-w-md rounded-3xl bg-white p-5 ring-1 ring-blush/60">
      <h2 className="font-semibold">Delivery</h2>
      <div className="mt-4 space-y-3">
        <div>
          <label className="mb-1 block text-xs font-medium">Delivery fee (Rs.)</label>
          <input type="number" min="0" value={fee} onChange={(e) => setFee(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Free delivery above (Rs.)</label>
          <input type="number" min="0" value={threshold} onChange={(e) => setThreshold(e.target.value)} className={inputCls} />
        </div>
      </div>
      {msg.text && <p className={`mt-3 text-xs ${msg.ok ? "text-green-700" : "text-red-600"}`}>{msg.text}</p>}
      <button onClick={save} className={`${btnPrimary} mt-4`}>Save settings</button>
    </div>
  );
}