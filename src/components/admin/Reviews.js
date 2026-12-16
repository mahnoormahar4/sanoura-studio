"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { fmtDate, btnPrimary, btnGhost } from "@/components/admin/ui";

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    supabase
      .from("reviews")
      .select("*, products(name)")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setReviews(data || []);
        setLoading(false);
      });
  }, []);

  const setApproved = async (r, value) => {
    setMsg("");
    const { error } = await supabase.from("reviews").update({ is_approved: value }).eq("review_id", r.review_id);
    if (error) return setMsg(error.message);
    setReviews(reviews.map((x) => (x.review_id === r.review_id ? { ...x, is_approved: value } : x)));
  };

  const remove = async (r) => {
    const { error } = await supabase.from("reviews").delete().eq("review_id", r.review_id);
    if (error) return setMsg(error.message);
    setReviews(reviews.filter((x) => x.review_id !== r.review_id));
  };

  if (loading) return <p className="text-sm text-plum/70">Loading...</p>;
  if (reviews.length === 0) return <p className="text-sm text-plum/60">No reviews yet.</p>;

  return (
    <div className="space-y-3">
      {msg && <p className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{msg}</p>}
      {reviews.map((r) => (
        <div key={r.review_id} className="rounded-2xl bg-white p-4 ring-1 ring-blush/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm">
              <span className="font-semibold">{r.reviewer_name}</span>{" "}
              <span className="text-plum/60">on {r.products?.name}</span>
            </p>
            <div className="flex items-center gap-2">
              <span className="flex">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
                ))}
              </span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${r.is_approved ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                {r.is_approved ? "Visible" : "Pending"}
              </span>
            </div>
          </div>
          {r.comment && <p className="mt-2 text-sm text-plum/80">{r.comment}</p>}
          <p className="mt-1 text-[11px] text-plum/50">{fmtDate(r.created_at)}</p>
          <div className="mt-3 flex gap-2">
            {r.is_approved ? (
              <button onClick={() => setApproved(r, false)} className={btnGhost}>Hide</button>
            ) : (
              <button onClick={() => setApproved(r, true)} className={btnPrimary}>Approve</button>
            )}
            <button onClick={() => remove(r)} className="rounded-full px-4 py-2 text-xs text-red-600 ring-1 ring-red-200">
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}