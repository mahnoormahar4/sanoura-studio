"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useStore } from "@/components/StoreProvider";
import ProductCard from "@/components/ProductCard";

export default function WishlistPage() {
  const { wishlist, ready } = useStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ready) return;
    if (wishlist.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }
    supabase
      .from("products")
      .select("*, product_images(image_url, sort_order), reviews(rating)")
      .in("product_id", wishlist)
      .eq("is_active", true)
      .then(({ data }) => {
        setProducts(data || []);
        setLoading(false);
      });
  }, [wishlist, ready]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-center font-script text-5xl font-bold text-lavender-deep">My Wishlist</h1>

      {loading ? (
        <p className="mt-16 text-center text-plum/70">Loading...</p>
      ) : products.length === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-plum/70">Your wishlist is empty. Tap the heart on pieces you love 💜</p>
          <Link
            href="/shop"
            className="mt-5 inline-block rounded-full bg-lavender-deep px-7 py-3 text-sm font-semibold text-white"
          >
            Browse the shop
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.product_id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}