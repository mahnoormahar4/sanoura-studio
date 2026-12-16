"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatPrice } from "@/lib/format";
import { inputCls, btnPrimary, btnGhost } from "@/components/admin/ui";

const empty = { code: "", type: "percent", value: "", min_order: "0", expiry_date: "", usage_limit: "" };

export default function Discounts() {
  const [codes, setCodes] = useState([]);
  const [f, setF] = useState(empty);
  const [msg, setMsg] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    supabase
      .from("discount_codes")
      .select("*")
      .order("code")
      .then(({ data }) => setCodes(data || []));
  }, [version]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const add = async () => {
    setMsg("");
    const code = f.code.trim().toUpperCase();
    const value = Number(f.value);
    if (!/^[A-Z0-9_-]{3,20}$/.test(code)) return setMsg("Code: 3 to 20 letters or numbers, no spaces.");
    if (!Number.isInteger(value) || value <= 0) return setMsg("Value must be a positive whole number.");
    if (f.type === "percent" && value > 100) return setMsg("A percentage cannot be above 100.");

    const { error } = await supabase.from("discount_codes").insert({
      code,
      type: f.type,
      value,
      min_order: Number(f.min_order) || 0,
      expiry_date: f.expiry_date || null,
      usage_limit: f.usage_limit ? Number(f.usage_limit) : null,
    });
    if (error) return setMsg(error.message.includes("duplicate") ? "That code already exists." : error.message);
    setF(empty);
    setVersion(version + 1);
  };

  const toggle = async (c) => {
    await supabase.from("discount_codes").update({ is_active: !c.is_active }).eq("code_id", c.code_id);
    setVersion(version + 1);
  };

  const remove = async (c) => {
    await supabase.from("discount_codes").delete().eq("code_id", c.code_id);
    setVersion(version + 1);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white p-5 ring-1 ring-blush/60">
        <h2 className="font-semibold">New discount code</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <input value={f.code} onChange={set("code")} placeholder="Code, e.g. EID15" className={inputCls} />
          <select value={f.type} onChange={set("type")} className={inputCls}>
            <option value="percent">Percent off</option>
            <option value="fixed">Fixed Rs. off</option>
          </select>
          <input type="number" min="1" value={f.value} onChange={set("value")} placeholder="Value" className={inputCls} />
          <input type="number" min="0" value={f.min_order} onChange={set("min_order")} placeholder="Minimum order (Rs.)" className={inputCls} />
          <input type="date" value={f.expiry_date} onChange={set("expiry_date")} className={inputCls} />
          <input type="number" min="1" value={f.usage_limit} onChange={set("usage_limit")} placeholder="Usage limit (optional)" className={inputCls} />
        </div>
        {msg && <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs text-red-700">{msg}</p>}
        <button onClick={add} className={`${btnPrimary} mt-4`}>Add code</button>
      </div>

      <div className="space-y-2">
        {codes.length === 0 && <p className="text-sm text-plum/60">No codes yet.</p>}
        {codes.map((c) => (
          <div key={c.code_id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-blush/60">
            <div>
              <p className="font-semibold">{c.code}</p>
              <p className="text-xs text-plum/60">
                {c.type === "percent" ? `${c.value}% off` : `${formatPrice(c.value)} off`}
                {c.min_order > 0 && ` | min ${formatPrice(c.min_order)}`}
                {c.expiry_date && ` | until ${c.expiry_date}`}
                {` | used ${c.times_used}${c.usage_limit ? ` of ${c.usage_limit}` : ""}`}
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => toggle(c)} className={btnGhost}>{c.is_active ? "Disable" : "Enable"}</button>
              <button onClick={() => remove(c)} className="rounded-full px-4 py-2 text-xs text-red-600 ring-1 ring-red-200">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}