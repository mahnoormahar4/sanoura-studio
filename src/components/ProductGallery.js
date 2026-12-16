"use client";

import { useState } from "react";

export default function ProductGallery({ images, name }) {
  const sorted = [...images].sort((a, b) => a.sort_order - b.sort_order);
  const [active, setActive] = useState(0);

  if (sorted.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-3xl bg-gradient-to-br from-blush to-lavender text-8xl">
        💎
      </div>
    );
  }

  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-3xl bg-white ring-1 ring-blush/60">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sorted[active].image_url} alt={name} className="h-full w-full object-cover" />
      </div>
      {sorted.length > 1 && (
        <div className="mt-3 flex gap-2">
          {sorted.map((img, i) => (
            <button
              key={img.image_id || i}
              onClick={() => setActive(i)}
              className={`h-16 w-16 overflow-hidden rounded-xl ring-2 ${
                i === active ? "ring-lavender-deep" : "ring-transparent"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.image_url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}