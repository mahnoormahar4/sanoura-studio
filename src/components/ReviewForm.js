"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function ReviewForm({ productId }) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState("idle");

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setStatus("sending");
    const { error } = await supabase.from("reviews").insert({
      product_id: productId,
      reviewer_name: name.trim(),
      rating,
      comment: comment.trim() || null,
      is_approved: false,
    });
    setStatus(error ? "error" : "done");
  };

  if (status === "done") {
    return (
      <p className="mt-6 rounded-2xl bg-lavender/60 p-4 text-sm">
        Thank you! Your review will appear after approval 💜
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-3 rounded-3xl bg-white p-5 ring-1 ring-blush/60">
      <p className="font-semibold">Write a review</p>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name"
        required
        className="w-full rounded-xl bg-cream px-4 py-2 text-sm outline-none ring-1 ring-blush/60 focus:ring-lavender-deep"
      />
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}>
            <Star
              size={24}
              className={n <= rating ? "fill-amber-400 text-amber-400" : "text-plum/30"}
            />
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Tell us what you think (optional)"
        rows={3}
        className="w-full rounded-xl bg-cream px-4 py-2 text-sm outline-none ring-1 ring-blush/60 focus:ring-lavender-deep"
      />
      <button
        disabled={status === "sending"}
        className="rounded-full bg-lavender-deep px-6 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        {status === "sending" ? "Sending..." : "Submit review"}
      </button>
      {status === "error" && <p className="text-xs text-red-600">Could not send. Please try again.</p>}
    </form>
  );
}