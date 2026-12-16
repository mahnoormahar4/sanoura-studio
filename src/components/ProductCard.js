"use client";

import Link from "next/link";
import { Heart, Star, ShoppingBag } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice, averageRating, firstImage } from "@/lib/format";

export default function ProductCard({ product }) {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const image = firstImage(product.product_images);
  const rating = averageRating(product.reviews);
  const liked = wishlist.includes(product.product_id);
  const soldOut = product.stock_qty <= 0 && !product.is_customizable;

  const handleAdd = () =>
    addToCart({
      key: product.product_id,
      product_id: product.product_id,
      name: product.name,
      price: product.price,
      image,
      quantity: 1,
      stock: product.stock_qty,
      custom_design: null,
    });

  return (
    <div className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-blush/60 transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-blush to-lavender">
        <Link href={`/shop/${product.product_id}`}>
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={product.name}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-6xl">💎</div>
          )}
        </Link>

        <button
          onClick={() => toggleWishlist(product.product_id)}
          aria-label="Toggle wishlist"
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 shadow transition hover:scale-110"
        >
          <Heart size={18} className={liked ? "fill-blush-deep text-blush-deep" : "text-plum"} />
        </button>

        {product.is_customizable && (
          <span className="absolute left-3 top-3 rounded-full bg-lavender-deep px-3 py-1 text-xs font-medium text-white">
            Customisable
          </span>
        )}
        {soldOut && (
          <span className="absolute bottom-3 left-3 rounded-full bg-plum px-3 py-1 text-xs font-medium text-white">
            Sold out
          </span>
        )}
      </div>

      <div className="p-4">
        <Link href={`/shop/${product.product_id}`} className="font-semibold hover:text-lavender-deep">
          {product.name}
        </Link>

        <div className="mt-1 flex items-center gap-1 text-xs text-plum/70">
          <Star size={13} className={rating ? "fill-amber-400 text-amber-400" : "text-plum/30"} />
          {rating ? `${rating.toFixed(1)} (${product.reviews.length})` : "No reviews yet"}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="font-semibold text-lavender-deep">{formatPrice(product.price)}</span>
          {product.is_customizable ? (
            <Link
              href="/builder"
              className="rounded-full bg-blush px-4 py-2 text-xs font-semibold transition hover:bg-blush-deep hover:text-white"
            >
              Design it
            </Link>
          ) : (
            <button
              onClick={handleAdd}
              disabled={soldOut}
              className="flex items-center gap-1 rounded-full bg-blush px-4 py-2 text-xs font-semibold transition hover:bg-blush-deep hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ShoppingBag size={14} /> Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
}