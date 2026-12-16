"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Minus, Plus, ShoppingBag, Check } from "lucide-react";
import { useStore } from "@/components/StoreProvider";

export default function AddToCart({ product, image }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const liked = wishlist.includes(product.product_id);
  const soldOut = product.stock_qty <= 0 && !product.is_customizable;

  if (product.is_customizable) {
    return (
      <Link
        href="/builder"
        className="mt-6 inline-block rounded-full bg-lavender-deep px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-lavender-deep/30 transition hover:-translate-y-0.5"
      >
        Design your own
      </Link>
    );
  }

  const handleAdd = () => {
    addToCart({
      key: product.product_id,
      product_id: product.product_id,
      name: product.name,
      price: product.price,
      image,
      quantity: qty,
      stock: product.stock_qty,
      custom_design: null,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-full bg-white ring-1 ring-blush/60">
        <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-3" aria-label="Decrease">
          <Minus size={16} />
        </button>
        <span className="w-8 text-center text-sm font-semibold">{qty}</span>
        <button
          onClick={() => setQty(Math.min(product.stock_qty, qty + 1))}
          className="p-3"
          aria-label="Increase"
        >
          <Plus size={16} />
        </button>
      </div>

      <button
        onClick={handleAdd}
        disabled={soldOut}
        className="flex items-center gap-2 rounded-full bg-lavender-deep px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-lavender-deep/30 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {added ? <Check size={16} /> : <ShoppingBag size={16} />}
        {soldOut ? "Sold out" : added ? "Added!" : "Add to cart"}
      </button>

      <button
        onClick={() => toggleWishlist(product.product_id)}
        aria-label="Toggle wishlist"
        className="rounded-full bg-white p-3 ring-1 ring-blush/60 transition hover:scale-110"
      >
        <Heart size={18} className={liked ? "fill-blush-deep text-blush-deep" : ""} />
      </button>
    </div>
  );
}